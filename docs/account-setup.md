# Paid member setup

Entry requires a verified account and active subscription. Registration requires a persistent database and email configuration. Stitch checkout is on hold. Until configured, new members cannot complete paid entry.

1. Provision PostgreSQL and set DATABASE_URL on the Render web service. Back up the current data before migration.
2. Configure a Resend account with a verified sending domain. Set RESEND_API_KEY and AUTH_EMAIL_FROM to a sender on that domain.
3. When ready, enable the appropriate Stitch recurring product and implement verified payment, renewal and cancellation handling before enabling checkout. The Member price is R200 per month.
4. Set PUBLIC_SITE_URL to https://water6iswet.pages.dev. Test email confirmation, password reset, checkout, renewal, cancellation and account deletion in the provider test environment with a test database first.
5. Members must verify email and have an active subscription to open the map. Master accounts retain access after sign-in. Existing members without verified email must request confirmation.

Account deletion requires the current password. Linked subscriptions must be canceled with the payment provider before the local account, sessions and saved activity can be removed.

Passwords and API keys belong in the Render environment. Never commit them to GitHub.

## Project readiness checklist

- [x] GitHub main connected to Cloudflare Pages production.
- [x] Render backend deployed.
- [x] Member account, verification, recovery and deletion code prepared.
- [ ] Provision PostgreSQL and configure DATABASE_URL.
- [ ] Verify email sender and configure RESEND_API_KEY and AUTH_EMAIL_FROM.
- [ ] Connect and test Stitch recurring billing when ready.
- [ ] Set PUBLIC_SITE_URL to the Cloudflare Pages URL.
- [ ] Test registration, email, checkout, renewal, cancellation and deletion in test mode.
- [ ] Protect paid map data on the server. Static files remain publicly downloadable.
- [ ] Protect the static map data and complete end-to-end testing.
- [ ] Verify master session on each device after a normal sign-in. Never grant master access based on device identity alone.
