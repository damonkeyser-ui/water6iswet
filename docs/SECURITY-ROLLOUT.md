# Security rollout checklist

## Prepared on this branch
- Limit account email requests per normalized address across registration, resend and password reset.
- Limit login attempts per IP/address pair in addition to existing IP limits.
- Reject analytics for listing IDs absent from the server listing cache.
- Run `node --test account-abuse-guard.test.mjs` from `owner-backend`.

## Before production
- Review and deploy the branch through the normal release process. Test login, registration, reset and analytics in staging.
- Rate limits are in-memory and reset on restart. Use a shared store for multiple instances and configure trusted proxy hops to match the actual deployment.
- Configure Cloudflare custom domain, WAF rules and Turnstile. Enforce Turnstile verification server-side where enabled. Cloudflare protection for the Pages hostname does not automatically protect the public Render API.
- Protect the API directly with rate limits and a controlled ingress design. CORS alone is not access control.
- Add MFA for master accounts, review and retire any legacy admin-key bypass when a secure replacement is ready, and test recovery.
- Review browser token storage and session lifetime. Consider secure HttpOnly cookies with CSRF protection for a future coordinated frontend/backend migration.
- Configure production PostgreSQL, backups and restore tests. Current state storage is a single JSON document; review concurrency and migrate to transactional records before horizontal scaling.
- Configure signed payment webhooks and verify entitlement enforcement on the server. Publicly served map data remains accessible to anyone who can fetch the static files.
- Configure the email provider, verified sending domain and secrets in Render. Never commit keys. Bird integration is still pending.
- Set up alerting, incident response, retention rules and POPIA review. Test recovery and authorization boundaries before launch.
