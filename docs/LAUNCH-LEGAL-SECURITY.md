# Launch checklist · South Africa

This checklist is an engineering aid. Obtain advice from a South African legal practitioner before launch. The published PAIA page is a draft until the operator supplies and verifies its details.

## Legal and privacy
- Identify the responsible party and publish its legal name, physical address, email, telephone and Information Officer contact on the PAIA manual and privacy notice. Register the Information Officer with the Information Regulator.
- Complete and maintain the PAIA section 51 manual where applicable, including records, access procedures, prescribed forms and applicable fees. Check whether additional public disclosures are required under ECTA section 43 and consumer law.
- Review the actual processing inventory, lawful bases, retention periods, processor agreements and cross-border transfers under POPIA. Document decisions, rights-request handling and a breach response procedure. Review the privacy notice against the deployed services.
- Review the cannabis listing, advertising, subscription and outbound link model with local counsel. The Cannabis for Private Purposes Act does not generally authorize commercial cannabis sales. Check commencement and current regulations, medicines rules and any relevant jurisdictional restrictions. Do not imply listed businesses are licensed.
- Review terms, subscription price and renewal disclosures, refunds and cancellation with counsel. Display terms before checkout. Preserve statutory consumer rights. Do not claim a disclaimer eliminates liability.
- Registration records acceptance of terms version 2026-12-18-v1 and an 18+ self-declaration. Review how to obtain updated acceptance from existing users when material terms change.
- Monitor Management → Privacy requests. Verify identity before releasing information. Formal PAIA requests may require prescribed forms and separate handling.

## Infrastructure
- Configure a managed PostgreSQL database, test durable writes and backups, configure the email sender and complete the Stitch recurring-payment integration when ready. Test registration, verification, login, checkout, renewal, cancellation, deletion and recovery end to end.
- IMPORTANT: the static map and data files are publicly downloadable. The client access screen does not protect paid data. Move private data to an authenticated, entitlement-checked API and remove public copies and cached artifacts before selling access. Git history may retain earlier copies.
- Set NODE_ENV=production and explicitly configure CORS_ORIGINS for any additional trusted frontend origins. Store secrets in the hosting environment, never in Git or browser storage. Rotate any GitHub token previously entered into the map.
- A legacy public GitHub visit backup was removed from the current branch. Assess exposure, review repository history, forks and caches, and arrange sensitive-data removal with GitHub as appropriate. Check whether notification duties apply.
- Cloudflare Pages applies _headers to static responses. Pages Functions need their own headers. Configure a custom domain in your Cloudflare zone to use zone WAF and rate-limiting rules, enable available managed protections and review security events. The pages.dev hostname does not give the operator control of a zone WAF.
- Backend rate limits are in memory per instance. Use shared rate limiting and edge protection for multiple instances. Review proxy configuration, dependency updates, server logs, monitoring, access controls and least-privilege credentials.
- Test headers and origin handling on the real deployed domains. Review the large inline map and third-party scripts for XSS, then plan a stricter nonce/hash CSP. Current CSP only restricts objects, base URLs and framing.
- Maintain an incident contact, access review, patch schedule, tested restores and breach response. Notify the Regulator and affected data subjects as required under POPIA section 22.

## Official references
- POPIA https://www.justice.gov.za/legislation/acts/2013-004.pdf
- Information Regulator https://inforegulator.org.za/popia/ and https://inforegulator.org.za/paia/
- ECTA https://www.gov.za/sites/default/files/gcis_document/201409/a25-02.pdf
- Cannabis policy context https://www.gov.za/news/media-statements/justice-and-constitutional-development-draft-regulations-under-cannabis
- Cloudflare headers https://developers.cloudflare.com/pages/configuration/headers/
- Cloudflare WAF https://developers.cloudflare.com/waf/get-started/

## Map and profile follow-up · 2026-12-22
- [x] Publish Visited and Near me map filters and clearer event diamonds on Cloudflare Pages.
- [x] Confirm the live HTML contains the updated controls and marker styling.
- [ ] Test marking a visit and saving favourites using a signed-in test account on mobile and desktop.
- [ ] Back up the current Render file store securely before any backend redeploy. Live health reports file storage.
- [ ] Configure PostgreSQL and migrate existing account data. Test persistence across a restart and a second device.
- [ ] Review the private-note changes in PR #52 and deploy them after durable storage is ready.
- [ ] Stitch payments remain on hold until the owner is ready.

## Private reporting · 2026-12-22
- [x] Created private repository `damonkeyser-ui/water6iswet-private-reports` with a daily report workflow.
- [x] Prepared the read-only report endpoint for aggregate analytics and redacted support reports. It requires PostgreSQL and a dedicated report token.
- [ ] Configure durable PostgreSQL and securely migrate existing Render data before deploying the backend.
- [ ] Set the same strong random `W6_REPORT_TOKEN` in Render and the private repository's Actions secrets. Keep it out of Git and chat.
- [ ] Deploy the backend, run the workflow manually and confirm the private report appears. The workflow is scheduled for 09:00 SAST daily and archives redacted support reports privately. Use the manual lookback input for backfills.
- [x] Prepared private server-side support email delivery and removed the GitHub issue form from the site source. Reports are stored privately in PostgreSQL and exported to the private repository. Redaction is best effort, so warn users to exclude secrets.
- [x] The support recipient is set privately in Render.
- [x] Prepared Bird transactional email integration for account confirmation, password resets and private support reports.
- [ ] Set `BIRD_API_KEY` and a Bird-verified `AUTH_EMAIL_FROM` privately in Render. The key must match the Bird workspace region. No recipient address belongs in public source.
- [ ] Deploy the backend after durable storage is ready, then test delivery from both signed-out and signed-in forms.
- [ ] Configure durable rate limiting and Turnstile for public support submissions before high traffic.

## Bird email setup
1. In the Bird platform, verify a sending domain and create an API key with email sending permission.
2. Set `BIRD_API_KEY` and `AUTH_EMAIL_FROM` in Render's secret environment settings. The sender must be on the verified domain. Never commit or paste the key into chat.
3. Back up and migrate the current file store to PostgreSQL before deploying the backend. Keep `SUPPORT_EMAIL_TO` private in Render.
4. Test confirmation, password reset and support delivery with a controlled account. Bird acceptance is asynchronous, so check its delivery status.

## PostgreSQL migration safety
The backend refuses to initialize an empty PostgreSQL state unless explicitly opted in. Export the current running file store to a private, encrypted location first. Keep the backup outside GitHub and verify it can be read. The current live service does not expose a full-state export endpoint.

With the private backup available and `DATABASE_URL` securely set in a trusted environment, run `node migrate-file-to-postgres.mjs /private/path/db.json` from `owner-backend`. The script only inserts into an empty target and checks the stored JSON before committing. Verify counts and account sign-in before retiring the backup. Never deploy or restart the file-backed service before obtaining its current data.
