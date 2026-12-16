# Subscriptions

The Member plan is R79/month and Owner is R299/month. Master accounts retain access.

Configure the Render service with a durable PostgreSQL DATABASE_URL and these Stripe environment variables:

- STRIPE_SECRET_KEY
- STRIPE_WEBHOOK_SECRET
- STRIPE_PRICE_MEMBER — active recurring monthly ZAR price of 7900 cents
- STRIPE_PRICE_OWNER — active recurring monthly ZAR price of 29900 cents
- PUBLIC_SITE_URL — optional, defaults to the GitHub Pages project URL

Create a Stripe webhook endpoint at https://water6-owner.onrender.com/api/billing/webhook for customer.subscription.created, customer.subscription.updated and customer.subscription.deleted. Configure the Stripe billing portal for cancellation and plan management. Keep all secrets in Render.

Checkout and access enforcement activate when the database and all Stripe settings are present. Until then the map remains accessible and checkout is unavailable. Existing subscriptions require webhook delivery to activate access. Use Stripe test mode and verify checkout, cancellation and webhook delivery before switching to live keys.

GitHub Pages currently serves the complete map data publicly. The browser membership screen is a user interface gate. Secure paid access to the data requires moving the data to an authenticated backend and removing public copies, including repository history where feasible. The owner publishing APIs enforce the Owner plan when billing is configured.
