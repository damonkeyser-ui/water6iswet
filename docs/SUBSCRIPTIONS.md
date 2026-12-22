# Memberships

Member access is R200 per month. Master accounts retain access.

## Stitch setup

Stitch is the intended payment provider. Recurring checkout is currently unavailable until a Stitch recurring integration is configured and tested. A once-off payment request does not establish a monthly mandate.

Confirm which recurring product is enabled on the Stitch merchant account, such as recurring cards or DebiCheck. Configure the corresponding consent flow, server-side payment verification and signed webhooks. Grant access only after a successful verified payment and record the paid-through date. Handle renewals, failures and cancellation before enabling checkout.

Keep merchant credentials and webhook secrets in Render environment variables. Never commit them to the repository. Test the entire lifecycle in the provider's test environment before enabling live payments.

The existing Stripe implementation is retained for legacy installations and is disabled by default. Do not set W6_BILLING_PROVIDER to legacy-stripe for a Stitch deployment.

The map dataset remains public in the repository. Secure paid data access requires moving it to an authenticated backend and removing public copies.
