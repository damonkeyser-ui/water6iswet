# water6iswet account backend

The Express service serves the site and provides authentication, user-profile sync, owner claims, deal publishing, and real analytics.

## Local setup

```powershell
Copy-Item .env.example .env
# Edit .env: set MASTER_EMAILS and a unique MASTER_PASSWORD.
npm install
npm start
```

Visit `http://localhost:8787/`. The service serves `/user/`, `/owner/`, and the public map from the same host as the API. Local app pages use this same-origin API automatically.

Required environment settings:

- `MASTER_EMAILS` — comma-separated master account email addresses
- `MASTER_PASSWORD` — password used when the master account is first seeded
- `ADMIN_KEY` — secret for admin endpoints
- `PORT` — optional; defaults to `8787`
- `DATA_DIR` — optional JSON database directory; defaults to `backend/data`
- `CORS_ORIGIN` — optional comma-separated list of allowed origins; unset allows cross-origin clients

Use long, unique secrets and keep `.env` private. The JSON database is not suitable for high-concurrency production use and must be on persistent storage to retain accounts across restarts. This package does not create or configure paid hosting resources.

## API summary

All authenticated calls use `Authorization: Bearer <token>`.

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Create account and session |
| POST | `/api/auth/login` | Verify credentials and create session |
| GET | `/api/auth/me` | Verify session and return profile |
| POST | `/api/auth/logout` | Revoke session |
| GET / PUT | `/api/user/data` | Read or update saved places, visits, and preferences |
| PATCH | `/api/user/profile` | Update profile name |
| GET | `/api/store/:id/deals` | Read active public offers for a shop card |
| POST | `/api/stores/:id/deals` | Publish a deal for an owned listing |
| DELETE | `/api/stores/:id/deals/:dealId` | Remove a deal from an owned listing |
| POST | `/api/analytics/track` | Record a public listing interaction |
| GET | `/api/analytics/summary` | Read owner/master analytics |
| GET | `/api/health` | Health and account-service status |

The owner dashboard can publish deals only for store IDs assigned to its authenticated account. Owners cannot edit shop-card details through the dashboard.

