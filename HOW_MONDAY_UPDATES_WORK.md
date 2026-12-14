# Monday map updates

**Live map:** Netlify only (GitHub is storage/backups — not the map).

## When
Every Monday **09:00 SAST**. Automation: water6iswet Monday map update.

## Sources
Search all of these for **new** physical shops (and events) in **South Africa and the UK**:

**Directories / maps**
- https://dankmaps.co.za/map  
- https://findweed.co.za (and /find-weed)  
- https://cannamap.club  
- https://thcdirectory.co.za  
- https://toke.co.za  
- https://www.zazamap.com (SA/UK only)  
- daggaspot and similar SA lists  

**Search & social**
- Google Maps (place listings with full address)  
- Google web (“dispensary”, “cannabis club”, “CBD shop”, “opening soon” + city)  
- Instagram & Facebook public business pages / openings  

**UK extras**
- cannabias.io/lounges, cbd-maps.com, cannabishealthnews.co.uk/directory  

**Grow facilities (cultivation only)**
- https://www.sahpra.org.za/cannabis-cultivation-licences/  
- CIPC / company registry addresses for SAHPRA-listed cultivators  
- Official facility sites that publish a farm / site address  

If a **new directory site** appears that week, use it and add it to this list next run.

## Add a store only if
- Physical storefront in **SA or UK**
- Real street address that geocodes to SA/UK lat/lng  
- Not online-only, USA, or a non-weed restaurant/bar/nightclub  
- Not a duplicate of existing `name` + `city`  
- Prefer phone / website / Instagram / hours when public  

**Types:** Dispensary · Private Club · CBD Shop · Grow Shop · Headshop · **Grow Facility**

### Grow Facility (extra rules)
- **Cannabis cultivation only** (SAHPRA / licensed medicinal grow, export facility, farm)  
- **Not** retail Grow Shops (lights, nutrients, seeds)  
- **Not** shops that only use “farm” in the brand name  
- Must have a **public farm/site address** (CIPC, SAHPRA-linked, or official site)  
- Prefer zero over “address on request” or HQ-only city name  
- Type string: `Grow Facility` · tag: `Grow Facility` · map colour: sky (`#0284c7`) — do not reuse green/blue/amber/purple/red  

New shops: next integer `id`, `isNew: true`, existing STORES schema.

## Events
Upcoming only. Drop the morning after the date (`liveEvents()`).

## Do not change
Map UI (except data + allowed type colours above), coverage, visited, hide, Near. Do not wipe the live Netlify deploy of unrelated UI.  
Visited data stays on the owner’s device unless they export it.

## Commit / deploy
Log what was added in `WEEKLY_UPDATE.md`. Deploy the live map to **Netlify**. GitHub holds backups and this rules file only.
