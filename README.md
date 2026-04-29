# VectorShift Integrations Technical Assessment

A full-stack integration platform that connects to third-party services (HubSpot, Notion, Airtable) via OAuth2 and loads CRM data from their APIs into a unified view.

## Tech Stack

- **Frontend**: React, Material UI, Axios
- **Backend**: Python, FastAPI
- **Storage**: Redis (temporary credential/state storage)

## Project Structure

```
├── backend/
│   ├── main.py                        # FastAPI app with all routes
│   ├── config.py                      # Environment variable configuration
│   ├── .env.example                   # Template for environment variables
│   ├── redis_client.py                # Async Redis helper functions
│   └── integrations/
│       ├── integration_item.py        # IntegrationItem data model
│       ├── hubspot.py                 # HubSpot OAuth + CRM data loading
│       ├── notion.py                  # Notion OAuth + data loading
│       └── airtable.py               # Airtable OAuth + data loading
├── frontend/
│   └── src/
│       ├── App.js                     # Theme setup and root component
│       ├── integration-form.js        # Integration selector and connect UI
│       ├── data-form.js               # Data loading and table display
│       └── integrations/
│           ├── hubspot.js             # HubSpot OAuth connect component
│           ├── notion.js              # Notion OAuth connect component
│           └── airtable.js            # Airtable OAuth connect component
```

## Setup & Installation

### Prerequisites

- Node.js and npm
- Python 3.9+
- Redis

### 1. Start Redis

```bash
redis-server
```

### 2. Configure Environment Variables

```bash
cd backend
cp .env.example .env
```

Edit `.env` and fill in your OAuth credentials for HubSpot, Notion, and Airtable.

### 3. Start Backend

```bash
cd backend
pip install -r requirements.txt
python3 -m uvicorn main:app --reload
```

Backend runs at http://localhost:8000

### 4. Start Frontend

```bash
cd frontend
npm install
npm run start
```

Frontend runs at http://localhost:3000

## HubSpot Integration

### OAuth Flow

1. User clicks "Connect to HubSpot" in the UI
2. `authorize_hubspot` generates a state token, stores it in Redis, and returns the HubSpot OAuth authorization URL
3. User authorizes in a popup window
4. HubSpot redirects to `oauth2callback_hubspot` with an authorization code
5. Backend validates the state, exchanges the code for an access token, and stores credentials in Redis
6. Popup closes, frontend retrieves credentials via `get_hubspot_credentials`

### Data Loading

`get_items_hubspot` fetches data from three HubSpot CRM endpoints:

- **Contacts** (`/crm/v3/objects/contacts`) - extracts firstname, lastname, email
- **Companies** (`/crm/v3/objects/companies`) - extracts company name
- **Deals** (`/crm/v3/objects/deals`) - extracts deal name

Each result is mapped to an `IntegrationItem` object with id, type, name, and timestamps.

### Configuration

To use the HubSpot integration, you need a HubSpot developer app:

1. Create an app at https://developers.hubspot.com
2. Set redirect URL to `http://localhost:8000/integrations/hubspot/oauth2callback`
3. Add scopes: `oauth`, `crm.objects.contacts.read`, `crm.objects.companies.read`, `crm.objects.deals.read`
4. Update `CLIENT_ID` and `CLIENT_SECRET` in `backend/integrations/hubspot.py`

## How It Works

- **Redis** stores OAuth state and credentials temporarily (600s TTL)
- **State validation** prevents CSRF attacks during the OAuth flow
- The frontend opens OAuth in a **popup window**, polls until it closes, then fetches stored credentials
- Loaded data is displayed in a table with name, type, and ID columns
