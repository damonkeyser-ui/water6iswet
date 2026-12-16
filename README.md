# water6iswet

The map runs on GitHub Pages. The account API and a copy of the site run on Render.

- [Map](https://damonkeyser-ui.github.io/water6iswet/)
- [User account](https://damonkeyser-ui.github.io/water6iswet/user/)
- [Owner portal](https://damonkeyser-ui.github.io/water6iswet/owner/)
- [API health](https://water6-owner.onrender.com/api/health)

## Account access

Users can save places and record visits. Owners sign in through the owner portal, request access from a listing card or the Listing page, and wait for master approval. Approved owners can publish deals and dated events for their listings. The map displays upcoming published events. Master accounts review requests in the owner studio's Admin claims page.

## Local setup

Open a terminal in `owner-backend`, install dependencies with `npm install`, and set `MASTER_EMAILS` and `MASTER_PASSWORD` in the environment. Run `npm start` and open `http://localhost:8787/`. Set `PORT` to change the port. `ADMIN_KEY` is optional and permits administrative API calls through the `x-admin-key` header.

## Render storage

Set `DATABASE_URL` to a PostgreSQL connection string for durable storage. The service creates a `water6_state` table and loads its saved state at startup. Keep the service at one instance because this version stores a single state snapshot. Without `DATABASE_URL`, data is written to `DATA_DIR/db.json` or the backend's local data directory. Render's default filesystem is ephemeral, so accounts, claims, deals and visits can disappear after a restart or deploy.

Keep credentials and database backups out of the repository. Back up the database before changing storage. `MASTER_EMAILS` is a comma-separated list and `MASTER_PASSWORD` sets the password for those master accounts at startup.

Payments are not processed by this app. Plan labels are informational until a payment provider is integrated.
