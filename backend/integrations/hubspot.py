# hubspot.py

import json
import secrets
import base64
from urllib.parse import urlencode

from fastapi import Request, HTTPException
from fastapi.responses import HTMLResponse

from integrations.integration_item import IntegrationItem
from redis_client import add_key_value_redis, get_value_redis, delete_key_redis

CLIENT_ID = '316a0d02-a241-4059-92b9-781ea775ed71'
CLIENT_SECRET = '6eb76151-1572-4c04-9cde-d89e09b19575'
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
    # TODO
    pass


async def get_hubspot_credentials(user_id, org_id):
    # TODO
    pass


def create_integration_item_metadata_object(response_json, item_type: str) -> IntegrationItem:
    # TODO
    pass


async def get_items_hubspot(credentials) -> list[IntegrationItem]:
    # TODO
    pass
