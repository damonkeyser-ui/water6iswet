# Free security review

## Implemented in code
- Security response headers, origin restrictions and per-process API throttling.
- Password hashing with scrypt, random session tokens and session expiry.
- Bird transactional email integration, private support reporting and mail limits.
- Opt-in Turnstile integration with server-side hostname and action checks.
- Credential guard and offline backend tests in GitHub Actions.

## Verification and configuration outstanding
- [ ] Recover the current live file store privately before restarting Render. Verify encrypted backup and restoration.
- [ ] Migrate to durable PostgreSQL after recovery. Managed backups may incur cost.
- [ ] Verify Bird sender domain, set AUTH_EMAIL_FROM privately and test confirmation, reset and support delivery with controlled accounts.
- [ ] Configure Turnstile keys privately after recovery; enable and test valid and invalid challenges.
- [ ] Verify Cloudflare firewall coverage for the actual hostname and separately assess Render API exposure.
- [ ] Verify account isolation, session revocation and login throttling in the deployed environment.
- [ ] Verify GitHub Dependabot alerts and review dependency findings.
- [ ] Review master MFA enrollment and recovery. Provider MFA requires account-owner interaction.
- [ ] Verify alerts and plan secret rotation.
- [ ] Test mobile and desktop account flows.
- [ ] Review POPIA, PAIA and legal obligations with qualified South African advice.
- [ ] Configure domain/DNS and email authentication when a domain is available.
- [ ] Keep Stitch on hold until payment testing is authorized and configured.
- [ ] Verify paid map data is served only to entitled users if paid access is launched.

## Safety
Render auto-deploys main. Do not merge backend changes until the live data has a verified recovery path. No paid resources were purchased in this review. Tests are offline and cannot establish live service health.
