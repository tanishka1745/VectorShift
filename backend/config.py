import os
from pathlib import Path
from dotenv import load_dotenv

env_path = Path(__file__).resolve().parent / '.env'
load_dotenv(dotenv_path=env_path)

# HubSpot
HUBSPOT_CLIENT_ID = os.environ.get('HUBSPOT_CLIENT_ID', '')
HUBSPOT_CLIENT_SECRET = os.environ.get('HUBSPOT_CLIENT_SECRET', '')

# Notion
NOTION_CLIENT_ID = os.environ.get('NOTION_CLIENT_ID', '')
NOTION_CLIENT_SECRET = os.environ.get('NOTION_CLIENT_SECRET', '')

# Airtable
AIRTABLE_CLIENT_ID = os.environ.get('AIRTABLE_CLIENT_ID', '')
AIRTABLE_CLIENT_SECRET = os.environ.get('AIRTABLE_CLIENT_SECRET', '')

# Redis
REDIS_HOST = os.environ.get('REDIS_HOST', 'localhost')
