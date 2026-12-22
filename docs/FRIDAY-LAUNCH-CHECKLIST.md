# Water6iswet launch checklist

## Prepared
- [x] Bird transactional email adapter for confirmation, password reset and private support reports.
- [x] Email-scoped Bird API key created and its variable name confirmed in Render.
- [x] Offline tests for regional Bird routing, failure handling, private support recipients and rate limiting.
- [x] Guarded PostgreSQL import script and startup protection against accidentally initializing an empty database.
- [x] Private report repository and scheduled workflow prepared.

## Friday — database and domain
- [ ] Approve and provision a paid PostgreSQL instance in the same Render region as the backend. Free instances expire after 30 days and lack backups.
- [ ] Obtain a private, current snapshot of the running file-backed service. The live service has no full-state export endpoint. Do not restart it before securing the snapshot.
- [ ] Verify the snapshot and import it into an empty PostgreSQL database with the guarded migration script.
- [ ] Set `DATABASE_URL` privately in Render and deploy only after verifying the import.
- [ ] Register or select a domain you control, add it to Bird and verify the DNS records in Cloudflare.
- [ ] Set `AUTH_EMAIL_FROM` to an address on the verified domain.
- [ ] Test confirmation, password reset and support emails with a controlled account and check Bird delivery status.
- [ ] Set `W6_REPORT_TOKEN` in Render and the private repository's Actions secrets. Run the private report workflow manually to verify it.

## Security preparation
- [x] Added offline tests for security headers, origin checks, rate limits and snapshot validation.
- [ ] Deploy tested security changes after securing the live state.
- [ ] Enable provider account MFA and plan application-level master MFA.
- [ ] Configure Cloudflare rules and evaluate Turnstile after domain setup.
- [ ] Test dashboard metrics and private reporting after durable storage is ready.

See [Security and launch runbook](SECURITY-LAUNCH-RUNBOOK.md) for the migration and DNS steps.

## Other launch items
- [ ] Confirm backups and test a restore before opening paid access.
- [ ] Configure Stitch payments when the owner is ready.
