# Memberships

Member access is R200 per month. Master accounts retain access.

## Stitch setup

Recurring billing is on hold. Checkout, billing management and cancellation endpoints remain unavailable until a Stitch recurring product is enabled and integrated.

Before enabling payments, configure consent, verified payment notifications, renewals, failures and cancellation. Grant access only after server-side payment verification. Store secrets in Render environment variables and test the full lifecycle in the provider test environment.

Existing verified access remains valid through its recorded end date. Cancel linked subscriptions with the provider before deleting an account.

The map dataset remains public in the repository. Secure paid data access requires moving it to an authenticated backend and removing public copies.
