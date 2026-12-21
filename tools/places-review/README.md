# Store and event discovery

Requires Node.js 20+. Search results are leads. Check the business's own website or organiser's page before updating the map. Confirm physical address, current operation, independent coordinates and permission to reuse the facts. Never copy Google Maps content into the map.

## Search

Create a key with [Tavily](https://www.tavily.com/pricing) or [Brave Search](https://brave.com/search/api/) or [Exa](https://dashboard.exa.ai/). Basic Tavily searches currently use one credit each. Check your provider's current allowance, pricing and terms. Brave storage rights may require a separate plan. Keep results temporary and use independently sourced facts for updates.

PowerShell examples

    $env:TAVILY_API_KEY = Read-Host 'Tavily API key'
    node places.mjs scan event-queries.json --live --limit=10
    node places.mjs scan sa-queries.json --live --limit=10
    Remove-Item Env:TAVILY_API_KEY

For Brave, set BRAVE_SEARCH_API_KEY and add --provider=brave. For Exa, set EXA_API_KEY and add --provider=exa. Run each provider separately to compare leads without automatically spending credits across all three. Each run makes at most --limit requests, default 5, maximum 50. Quota errors stop the run. Edit the query lists to rotate cities and event sources. The {year} placeholder resolves to the current South African year. Search results print to the terminal and are never published automatically.

## Review and update

Create a JSON array of independently reviewed stores. Example values are fictional.

    [{
      "reviewed": true, "independentSource": true, "status": "OPERATIONAL",
      "sourceUrls": ["https://example.org/contact"],
      "store": {"name":"Example shop","type":"Grow Shop","country":"South Africa",
        "province":"Western Cape","city":"Cape Town","address":"1 Example Street",
        "lat":-33.9,"lng":18.4}
    }]

An optional id updates an existing store. Closed, duplicate and unreviewed records are rejected. The review flags are attestations, and the tool cannot verify their truth. Approximate street pins should be clearly described as such. Review closures separately.

    node places.mjs apply reviewed.json ../../index.html
    node places.mjs apply reviewed.json ../../index.html --write

For events use apply-events with a reviewed JSON array. Dates must be future or today, and the event must have a published venue and date. Example values are fictional.

    [{
      "reviewed":true, "status":"SCHEDULED",
      "sourceUrls":["https://example.org/event"],
      "event":{"title":"Example conference","day":"23","month":"Apr","year":2027,
        "city":"Cape Town","country":"South Africa","loc":"Example venue",
        "lat":-33.9,"lng":18.4,"type":"Conference","time":"TBA"}
    }]

    node places.mjs apply-events reviewed-events.json ../../index.html --write

Write mode creates a timestamped backup. Review the full map diff and verify the published map after pushing. This tool does not deploy or schedule itself. Use an appropriate scheduler and configure API keys as secrets. Respect each source's terms and OpenStreetMap attribution and ODbL where applicable. Public Nominatim is unsuitable for automated bulk geocoding.

## Tests

    npm test
