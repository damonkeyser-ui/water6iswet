# Places review tool

Requires Node.js 20 or newer. Run commands from this directory.

## Google searches

Enable Places API (New) and billing in your Google Cloud project. Restrict the key to Places API and, where available, your server IP. Set it in your shell without committing it or sharing it in chat.

PowerShell:

    $env:GOOGLE_PLACES_API_KEY = Read-Host 'Google Places API key'
    node places.mjs scan sa-queries.json --live --limit=5
    Remove-Item Env:GOOGLE_PLACES_API_KEY

The command makes up to the specified number of billable requests, one page per query. Edit the query file to search other towns. Results are temporary terminal output. A quota error stops the run. Server errors get at most two retries within the request budget. Set daily quotas in Google Cloud to limit spending. Billing alerts alone do not stop requests.

Google Maps results and status can be incomplete or outdated. Check a business's own website or contact it before treating a location as open. Google Places content has restrictions on storage and use with non-Google maps. Do not copy API results into the Leaflet map or save them as a directory. Place IDs can be stored under Google's terms. The tool does not save API responses or publish them. See https://developers.google.com/maps/documentation/places/web-service/policies

## Update the local map from independent sources

Create a JSON array using information independently obtained from the business or another source that permits reuse. Each entry needs a current review, an independent HTTPS source, independently sourced coordinates, and an operational status. Example structure:

    [{
      "reviewed": true,
      "independentSource": true,
      "status": "OPERATIONAL",
      "sourceUrls": ["https://example.org/contact"],
      "store": {
        "name": "Example shop",
        "type": "Grow Shop",
        "country": "South Africa",
        "province": "Western Cape",
        "city": "Cape Town",
        "address": "1 Example Street",
        "lat": -33.9,
        "lng": 18.4
      }
    }]

These are illustrative values. Add an `id` alongside `store` to update an existing record. Closed or unverified entries are rejected; the tool never deletes listings. Review any closures separately. The flags are reviewer attestations and the tool cannot verify their truth.

    node places.mjs apply reviewed.json ../../index.html
    node places.mjs apply reviewed.json ../../index.html --write

The first command previews IDs only. The second writes the local file after creating a timestamped backup. Review the diff before committing and pushing to GitHub. No deployment or schedule is created by this tool.

## Tests

    npm test

Tests use mocked API responses and require no key or billing.
