# water6iswet

This folder contains the map, user profile, owner studio, shared authentication client, and account API.

## Routes

- `/` — map and future events
- `/user/` — API-backed user sign-in and registration
- `/user/dashboard.html` — profile, saved places, and visit history
- `/owner/` — owner sign-in and registration
- `/owner/dashboard.html` — owner analytics and deal publishing
- `/owner/admin.html` — master account claim management

The owner and user pages share the same account API. The map hides listing-management tools from owner/member accounts; master tools require a master session. Shop details are read only for owners and users. Approved owners can publish deals from their dashboard, and signed-in visitors can save a place or mark it visited from its shop card.

## Run the full app locally

The backend serves the complete site and API from one origin. In a terminal:

```powershell
cd backend
Copy-Item .env.example .env
# Set MASTER_EMAILS and MASTER_PASSWORD in .env before starting.
npm install
npm start
```

Open `http://localhost:8787/`. The local pages use the local API automatically. The GitHub Pages map uses the Render API by default; set `window.W6_OWNER_API` before loading `owner-config.js` to point it at a different backend.

## Account data

The API authenticates login and registration, stores user preferences, saved places, visits, owner deals, claims, and analytics. The current backend stores records in `backend/data/db.json`; that file must live on durable storage for accounts to survive restarts and deployments. Do not place a real `.env` file or database backup in the public site folder or Git repository.

The service does not process payments. Plan labels in the interface are informational until a payment provider is configured.

