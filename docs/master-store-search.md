# Master store search
The New stores panel exposes Find new stores to a signed-in master account. Search results are leads. Review the official source, enter the physical address and coordinates, and explicitly confirm before publishing. Publication writes the full map to GitHub main with a SHA check. Cloudflare deployment follows the repository integration.

Configure EXA_API_KEY or TAVILY_API_KEY and W6_GITHUB_WRITE_TOKEN in the Render service environment. Use a fine-grained GitHub token restricted to damonkeyser-ui/water6iswet with Contents read/write. Never put keys in the browser or repository. Search can consume provider credits. The token needs permission to update main under repository rules.

Before deploying the backend, verify durable account storage and take a tested backup. This feature does not automatically publish unreviewed search results. Search and publication require an authenticated master session. Provider errors, duplicate listings and GitHub conflicts are reported in the dialog.
