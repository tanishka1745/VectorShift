# hubspot.py

import json
import secrets
import asyncio
import base64
from urllib.parse import urlencode

import httpx
import requests
from fastapi import Request, HTTPException
from fastapi.responses import HTMLResponse

from integrations.integration_item import IntegrationItem
from redis_client import add_key_value_redis, get_value_redis, delete_key_redis
from config import HUBSPOT_CLIENT_ID, HUBSPOT_CLIENT_SECRET

CLIENT_ID = HUBSPOT_CLIENT_ID
CLIENT_SECRET = HUBSPOT_CLIENT_SECRET
REDIRECT_URI = 'http://localhost:8000/integrations/hubspot/oauth2callback'

SCOPES = 'oauth crm.objects.contacts.read crm.objects.companies.read crm.objects.deals.read'

AUTHORIZATION_URL = 'https://app.hubspot.com/oauth/authorize'
TOKEN_URL = 'https://api.hubapi.com/oauth/v1/token'


async def authorize_hubspot(user_id, org_id):
    state_data = {
        'state': secrets.token_urlsafe(32),
        'user_id': user_id,
        'org_id': org_id,
    }
    encoded_state = base64.urlsafe_b64encode(json.dumps(state_data).encode('utf-8')).decode('utf-8')

    params = {
        'client_id': CLIENT_ID,
        'redirect_uri': REDIRECT_URI,
        'scope': SCOPES,
        'state': encoded_state,
    }
    auth_url = f'{AUTHORIZATION_URL}?{urlencode(params)}'

    await add_key_value_redis(
        f'hubspot_state:{org_id}:{user_id}',
        json.dumps(state_data),
        expire=600,
    )
    return auth_url


async def oauth2callback_hubspot(request: Request):
    if request.query_params.get('error'):
        raise HTTPException(status_code=400, detail=request.query_params.get('error_description'))

    code = request.query_params.get('code')
    encoded_state = request.query_params.get('state')
    if not code or not encoded_state:
        raise HTTPException(status_code=400, detail='Missing code or state.')

    state_data = json.loads(base64.urlsafe_b64decode(encoded_state).decode('utf-8'))
    original_state = state_data.get('state')
    user_id = state_data.get('user_id')
    org_id = state_data.get('org_id')

    saved_state = await get_value_redis(f'hubspot_state:{org_id}:{user_id}')
    if not saved_state or original_state != json.loads(saved_state).get('state'):
        raise HTTPException(status_code=400, detail='State does not match.')

    async with httpx.AsyncClient() as client:
        response, _ = await asyncio.gather(
            client.post(
                TOKEN_URL,
                data={
                    'grant_type': 'authorization_code',
                    'client_id': CLIENT_ID,
                    'client_secret': CLIENT_SECRET,
                    'redirect_uri': REDIRECT_URI,
                    'code': code,
                },
                headers={'Content-Type': 'application/x-www-form-urlencoded'},
            ),
            delete_key_redis(f'hubspot_state:{org_id}:{user_id}'),
        )

    if response.status_code != 200:
        raise HTTPException(status_code=400, detail=f'Failed to fetch token: {response.text}')

    await add_key_value_redis(
        f'hubspot_credentials:{org_id}:{user_id}',
        json.dumps(response.json()),
        expire=600,
    )

    close_window_script = """
    <html>
        <script>
            window.close();
        </script>
    </html>
    """
    return HTMLResponse(content=close_window_script)


async def get_hubspot_credentials(user_id, org_id):
    credentials = await get_value_redis(f'hubspot_credentials:{org_id}:{user_id}')
    if not credentials:
        raise HTTPException(status_code=400, detail='No credentials found.')
    credentials = json.loads(credentials)
    await delete_key_redis(f'hubspot_credentials:{org_id}:{user_id}')
    return credentials


def create_integration_item_metadata_object(response_json, item_type: str) -> IntegrationItem:
    """Creates an IntegrationItem from a HubSpot CRM object response."""
    properties = response_json.get('properties', {}) or {}

    if item_type == 'Contact':
        first = properties.get('firstname') or ''
        last = properties.get('lastname') or ''
        name = (f'{first} {last}').strip() or properties.get('email') or 'Unnamed Contact'
    elif item_type == 'Company':
        name = properties.get('name') or 'Unnamed Company'
    elif item_type == 'Deal':
        name = properties.get('dealname') or 'Unnamed Deal'
    else:
        name = response_json.get('id', 'Unknown')

    return IntegrationItem(
        id=f"{response_json.get('id')}_{item_type}",
        type=item_type,
        name=name,
        creation_time=response_json.get('createdAt'),
        last_modified_time=response_json.get('updatedAt'),
        parent_id=None,
    )


async def get_items_hubspot(credentials) -> list[IntegrationItem]:
    """Fetches contacts, companies, and deals from HubSpot CRM."""
    credentials = json.loads(credentials) if isinstance(credentials, str) else credentials
    access_token = credentials.get('access_token')
    headers = {'Authorization': f'Bearer {access_token}'}

    endpoints = [
        ('https://api.hubapi.com/crm/v3/objects/contacts', 'Contact'),
        ('https://api.hubapi.com/crm/v3/objects/companies', 'Company'),
        ('https://api.hubapi.com/crm/v3/objects/deals', 'Deal'),
    ]

    items: list[IntegrationItem] = []
    for url, item_type in endpoints:
        response = requests.get(url, headers=headers, params={'limit': 100})
        if response.status_code != 200:
            continue
        for result in response.json().get('results', []):
            items.append(create_integration_item_metadata_object(result, item_type))

    print(f'list_of_integration_item_metadata: {items}')
    return items
