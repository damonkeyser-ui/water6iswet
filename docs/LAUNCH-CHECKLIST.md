# Water6iswet launch checklist

Last reviewed 2026-12-22. This checklist tracks Water6iswet only. Keep credentials and user records out of GitHub.

## Follow-up review · 2026-12-23

- [ ] Bird email: configure the verified sender as `AUTH_EMAIL_FROM`. Render lists `BIRD_API_KEY` and `SUPPORT_EMAIL_TO`; actual delivery remains untested.
- [ ] Durable storage: configure `DATABASE_URL` after recovering and verifying existing data. Render's service-level variable list does not include it.
- [ ] Turnstile: finish the draft integration after backup, configure keys privately, and test server-side verification.
- [ ] Cloudflare firewall: verify protections on the intended domain and identify coverage gaps for the separate Render API.
- [ ] Verify secure session expiry, revocation, authorization and login rate limits.
- [ ] Enable and verify dependency scanning, security alerts and secret rotation procedures.
- [ ] Review master MFA when ready. Provider MFA remains an optional account-owner action.
- [ ] Verify encrypted backups and restoration before any Render restart or deployment.

Render auto-deploys commits to main. Keep production changes on hold until the live file-store recovery is verified. Never store credentials or account records in GitHub.

## Critical before accepting members

- [ ] Recover a consistent private copy of the live Render file store. The running service reports file storage and the free instance has no shell access. Ask Render support about recovery without a restart. No full live backup has been verified yet.
- [ ] Choose durable production storage and migrate the verified snapshot. Render Free Postgres expires after 30 days and has no managed backups. Do not restart or redeploy the current service before securing the data.
- [ ] Verify an encrypted backup and a private restore test. The draft PR includes a tested encryption tool and recovery instructions. Store copies and passphrase separately.
- [ ] Set `DATABASE_URL` privately in Render only after the database is seeded and validated. Keep the empty-database initialization guard enabled by default.
- [ ] Verify a sender domain in Bird, then configure `AUTH_EMAIL_FROM` privately. Bird currently lists no domains. Check the existing Bird key and rotate it if it was exposed.
- [ ] Test real confirmation, password reset and support delivery to controlled test accounts after database and sender setup.

## Security and access

- [x] Cloudflare account authenticator enrolled.
- [ ] GitHub, Render and Bird account authenticator enrollment remains optional and pending. Save recovery codes privately.
- [ ] Review and implement master MFA inside the Water6iswet application if required. Provider MFA does not protect the app's master login.
- [x] Created the managed Cloudflare Turnstile widget for `water6iswet.pages.dev`.
- [x] Draft integration and offline verification tests prepared in PR 53.
- [ ] After data recovery, review and deploy the integration. Set `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` and `TURNSTILE_HOSTNAMES` privately in Render. Enable `TURNSTILE_REQUIRED=1` only after integration is live. Test valid and invalid challenges.
- [ ] Review account access controls, session expiry/revocation and recovery on real devices. Review rate limits for multiple instances before scaling.
- [ ] Review Cloudflare protections for the actual custom domain when available. Pages and Render are separate origins; configure protection at each relevant boundary.
- [ ] Review exposed credentials and rotate any compromised ones. GitHub remains public by choice. Browser-delivered source and map data are public.

## Membership and site

- [ ] Decide when to resume Stitch. Billing is on hold and checkout is unavailable. Test subscription purchase, renewal, cancellation, failed payments and webhook verification before enabling paid access.
- [ ] Protect paid map data server-side if membership is intended to restrict access. The static build currently publishes map assets and stores.json.
- [ ] Test signup, confirmation, login, logout, session persistence, password reset, favourites, visits and account deletion using a dedicated test account.
- [ ] Test mobile and desktop dashboard navigation and profile sync with a real account.
- [ ] Confirm master-only controls and analytics remain restricted to authorized sessions.
- [ ] Verify monitoring, support reports, alert delivery and recovery procedures with controlled tests.

## Privacy and operations

- [ ] Confirm applicable POPIA and PAIA obligations with qualified South African advice, including the Information Officer registration and PAIA manual as applicable.
- [ ] Review privacy notice, retention/deletion schedules, processor arrangements, cross-border transfers and incident response.
- [ ] Review legal terms, age gate and cannabis-directory content before launch.
- [ ] Configure and verify a custom domain, DNS and email authentication when ready.
- [ ] Set a backup schedule and rehearse restoration after durable storage is established.

## Verified so far

- Render is running the older file-storage build. No live database URL, sender address or Turnstile variables were listed at the last check.
- Draft PR 53 passed 23 offline tests and the credential guard. Live end-to-end account and email delivery tests remain outstanding.
- GitHub Pages publishing and credential checks passed on the latest main commit at the last check.
- No paid resources were purchased. No live backup or backend migration has been completed.

Update this checklist after each verified change. Never mark an item complete based on configuration alone when an end-to-end test is required.
