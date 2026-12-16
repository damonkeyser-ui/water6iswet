# Paid member setup

The new flow is disabled until the required services are configured. Existing map access remains unchanged while W6_PAID_ACCESS_ENABLED is unset. New registration stays paused during setup.

1. Provision PostgreSQL and set DATABASE_URL on the Render web service. Back up the current data before migration.
2. Configure a Resend account with a verified sending domain. Set RESEND_API_KEY and AUTH_EMAIL_FROM to a sender on that domain.
3. Configure a recurring monthly Stripe price in ZAR for R149 and set STRIPE_SECRET_KEY and STRIPE_PRICE_MEMBER_V2. Set STRIPE_WEBHOOK_SECRET to the signing secret for the Render /api/billing/webhook endpoint. Subscribe it to customer.subscription.created, customer.subscription.updated and customer.subscription.deleted.
4. Set PUBLIC_SITE_URL to https://water6iswet.pages.dev. Test email confirmation, password reset, checkout, renewal, cancellation and account deletion in Stripe test mode with a test database first.
5. Once verified, set W6_PAID_ACCESS_ENABLED=true. Members must verify email and have an active subscription to open the map. Master accounts retain access. Existing members without verified email must request confirmation.

Account deletion requires the current password and cancels any linked Stripe subscription before removing the local account, sessions and saved activity. Stripe may retain billing records under its retention rules.

Passwords and API keys belong in the Render environment. Never commit them to GitHub.
