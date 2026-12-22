# Water6iswet security and launch runbook

## Status

The backend includes security headers, origin checks, per-process API limits,
password hashing and authenticated master-only operations. The new mail limiter
also caps confirmation/reset sends per recipient and globally. These changes
require a future backend deploy. They do not provide a distributed firewall.

The Bird key is saved in Render. Sender-domain verification and database setup
are still pending. Never put API keys, passwords, database URLs, account exports
or report tokens in GitHub, chat, screenshots or frontend code.

## Before any backend restart

Render free service files are ephemeral. A restart, spin-down or redeploy can
lose local state. The live service has no full-state export endpoint. Determine
a supported way to obtain the running service's current state privately before
any restart. If that is unavailable, stop the migration and contact Render
support about recovery options. Do not assume an old local copy is current.

1. Obtain the current complete state privately, including users, sessions,
   favorites, visits, claims and other application data. Restrict access and
   encrypt the backup at rest. Keep a separate protected copy.
2. Run `node owner-backend/validate-state.mjs <private-snapshot-path>` in a
   trusted environment. It prints counts and a SHA-256 checksum only. Compare
   counts with the running system where possible. This check cannot prove
   freshness or completeness.
3. Provision the approved PostgreSQL instance in the backend region. Set
   `DATABASE_URL` only in a trusted environment for the import. Install the
   backend dependencies there and run
   `node owner-backend/migrate-file-to-postgres.mjs <private-snapshot-path>`.
   The script refuses a populated target and verifies JSON equality in a
   transaction. Keep the private snapshot until restore has been tested.
4. Coordinate a write freeze and final snapshot/import so changes made during
   migration are not lost. The current service has no built-in write freeze;
   arrange a maintenance window and a supported snapshot method first.
5. Verify the target, set Render's private `DATABASE_URL`, then deploy the
   reviewed commit. Do not set `W6_ALLOW_EMPTY_DATABASE_INIT` for a migration.
   Test sign-in, saved places and visits. Keep a rollback plan and a verified
   restore copy before opening access.
6. Configure managed backups and perform a restore rehearsal. Free Render
   Postgres does not include managed backups. See
   https://render.com/docs/postgresql-backups .

## Cloudflare and Bird when the domain is available

1. Add the owned domain to Cloudflare. Preserve existing DNS records and verify
   nameservers before changing them. In Workers & Pages, select water6iswet,
   then Custom domains and associate the desired hostname. Follow Cloudflare's
   DNS prompt. See https://developers.cloudflare.com/pages/configuration/custom-domains/ .
2. Add the sending domain in Bird. Copy the exact DNS records Bird provides
   into Cloudflare. Keep email-related records DNS-only. Check for existing SPF
   records before adding one, and configure DKIM and DMARC as instructed.
3. Once Bird verifies the sender, set `AUTH_EMAIL_FROM` privately in Render
   to the approved address. Confirm `BIRD_API_KEY` is present. Verify
   `PUBLIC_SITE_URL` matches the intended HTTPS site.
4. After the safe backend deployment, test confirmation, reset and support
   delivery using a controlled account. Check Bird delivery status.
5. Review Cloudflare security settings for the custom hostname. Start with
   narrowly scoped rules and test legitimate traffic. Zone WAF rules do not
   protect direct requests to the separate onrender.com hostname. The
   pages.dev hostname also has Cloudflare-managed settings.
6. Consider Turnstile for public authentication forms. It needs a site key,
   server-side secret verification and a tested frontend integration before
   enforcement. It is not enabled by this runbook.

## Monitoring and access

- Use MFA on GitHub, Cloudflare, Render and Bird accounts. Application-level
  master MFA remains a separate implementation task.
- Review API error rate, latency, CPU and memory in Render and the master
  dashboard. Empty metrics mean no observations were returned.
- Sessions use bearer tokens. Review token storage, expiry, revocation and
  cross-site scripting exposure before launch. New email verification
  sessions are aligned to the 30-day login expiry.
- The in-process rate limits reset on restart and do not coordinate across
  replicas. Add a shared limiter or edge protection before scaling out.
- Private report export requires durable PostgreSQL and `W6_REPORT_TOKEN`.
  Configure matching secrets in the private reporting workflow and Render
  without exposing them, then test delivery. Check the workflow destination
  and permissions before enabling it.
- Public static map data can be downloaded from the site. Paid access to
  private data requires moving that data behind authenticated server endpoints.
- Stitch payments remain on hold until configured and tested.

## Static Pages deployment

Cloudflare Pages should build with `node tools/build-pages.mjs` and publish
`dist`. The build copies approved browser assets only and rejects recognizable
credentials. Verify the deployed map and profile, and confirm backend source
URLs return 404. Historical deployment URLs and public Git history require
separate review. Changing repository visibility can affect GitHub Pages.

GitHub Pages also uses `.github/workflows/publish-static-pages.yml` to publish
only `dist`. The repository remains public by owner choice. Anyone can still
read the repository and browser-delivered code. Verify the Pages deployment
and source URLs after changing its publishing source.
