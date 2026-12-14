# water6iswet — Owner backend

Zero-dependency Node server (Node 18+) so store owners can:

- Register / log in  
- Claim a store (you approve)  
- See pin / list / directions / website / phone stats  
- Edit hours, phone, website, address, description  

## Run

```bash
cd owner-backend
cp .env.example .env   # set ADMIN_KEY
node src/server.js
# or: npm start
```

| URL | Purpose |
|-----|---------|
| http://localhost:8787/owner/ | Owner portal |
| http://localhost:8787/owner/admin.html | Approve claims |
| http://localhost:8787/api/health | Health |

## Map integration

Add before `</body>` on the public map:

```html
<script>
  window.W6_OWNER_API = 'https://YOUR-BACKEND-URL';
</script>
<script src="https://YOUR-BACKEND-URL/map-hooks.js" defer></script>
```

## Admin

1. Open `/owner/admin.html` and enter `ADMIN_KEY`  
2. Approve/reject claims or assign a store id to an owner email  

## Deploy

Any host that runs Node:

```bash
export ADMIN_KEY='long-random-secret'
export PORT=8787
node src/server.js
```

Docker:

```bash
docker build -t w6-owner .
docker run -p 8787:8787 -e ADMIN_KEY=secret -v w6data:/app/data w6-owner
```

Keep `data/owner.json` persisted.

## API

| Method | Path | Auth |
|--------|------|------|
| POST | `/api/auth/register` | — |
| POST | `/api/auth/login` | — |
| GET | `/api/stores/mine` | Bearer |
| POST | `/api/stores/claim` | Bearer |
| PATCH | `/api/stores/:id` | Bearer |
| GET | `/api/stores/overrides` | — |
| POST | `/api/analytics/track` | — |
| GET | `/api/analytics/store/:id` | Bearer |
| GET | `/api/stores/claims/pending` | x-admin-key |
| POST | `/api/stores/claims/:id/approve` | x-admin-key |
| POST | `/api/stores/claims/:id/reject` | x-admin-key |
| POST | `/api/stores/assign` | x-admin-key |
