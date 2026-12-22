# Memberships

New Member subscriptions cost R200/month and Owner subscriptions cost R499/month. Master accounts retain access. Existing subscriptions keep their agreed price.

Configure DATABASE_URL, STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, STRIPE_PRICE_MEMBER_V3 and STRIPE_PRICE_OWNER_V2 on Render. The two new Stripe prices must be active monthly ZAR prices of 20000 and 49900 cents. Keep STRIPE_PRICE_MEMBER_V2, STRIPE_PRICE_MEMBER and STRIPE_PRICE_OWNER set for any legacy subscriptions. PUBLIC_SITE_URL is optional.

Configure the Stripe webhook at https://water6-owner.onrender.com/api/billing/webhook for customer.subscription.created, customer.subscription.updated and customer.subscription.deleted. Enable the Stripe billing portal for cancellation and plan management.

Checkout and enforcement activate once durable storage and Stripe settings are present. Test in Stripe test mode before using live keys. The map dataset is currently public on GitHub Pages. Secure paid data access requires moving it to an authenticated backend and removing public copies.
