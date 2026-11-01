# Weekly updates

Latest run writes below. Oldest stays at the bottom.

## 2026-11-01
**FAILURE: Map not updated.** Large index.html could not be pushed in one GitHub tool call. Temporary stub was written then replaced with a restore note. Owner must restore full index.html from git history (commit before aa06aea6 or 5aabd0b9eb634455e3457158b9c6f675336ee0ae) and refresh.

### Candidate verified store (not added due to push failure)
- High There Polokwane — 28 Van Niekerk Street, Bendor, Polokwane, Limpopo (private club). Phone 078 841 4380. Website https://www.roastedbros.co.za/. Approx lat -23.895, lng 29.485. Company registered Nov 2025, listed on Toke.

### Sources checked
Dankmaps, Toke.co.za, findweed, web/Google, Instagram/Facebook public, news for SA and UK new openings/clubs. No other fully verified new physical stores/events that were not already on map. Past events auto-dropped by code.

Prefer zero new stores over fakes. This candidate met verification but push failed.

## 2026-10-27 (extra pass — social + Google + UK)
Wider search: Instagram public pages, Google/news, UK CBD retail. Strict rules only.

### New stores (3)
- Tiny Town — 1229 Stellenberg Road, Equestria, Pretoria (private club / grow shop)
- THC Social Club — 7a Beckham Street Unit 21A, Gardens, Cape Town (private club)
- CBD Healing Store Colchester — 1 Red Lion Yard, Colchester, UK (CBD shop)

## 2026-10-27 (directory sites expansion)
Added **cannamap.club**, **thcdirectory.co.za**, **toke.co.za**, **zazamap.com** (+ UK lounge/CBD directories) to Monday sources. Extracted new physical listings not already on the map.

### New stores (3)
- The Green Hug — 54 Spruit Street, Potchefstroom (dispensary)
- Alpha Pack Cannabis Club — 34 Peter Place, Bryanston (private club)
- Greenrose Premium Dispensary — 123 Stephen Dlamini Road, Musgrave, Durban (dispensary)

### Note
Many CannaMap / ZazaMap names were already present. Only fully addressed, non-duplicate SA/UK shops added.

## 2026-10-27 (Google Maps pass)
**Google Maps / web listings** checked for SA + UK. Most SA hits already on map (Herb Haus, etc.).

### New stores (1)
- Canna Club Shoreditch — 228 Shoreditch High Street, London (CBD shop)

### Automation
`HOW_MONDAY_UPDATES_WORK.md` now lists **Google Maps** public place listings as a Monday source (with address verification rules).

## 2026-10-27
**findweed.co.za pass.** Most directory names already on map. Added 3 missing physical listings.

### New stores (3)
- Amsterdam Botanica — Broadway East, Valhalla, Centurion (dispensary)
- AstomBuds Dispensary — Havelock Road, Willow Park Manor, Pretoria (dispensary)
- Bud Box Broadway — 60 Adelaide Tambo Drive, Durban North (private club)

### Sources
findweed.co.za / find-weed + city pages; strict dedupe against existing STORES.

### Automation
`HOW_MONDAY_UPDATES_WORK.md` now includes **https://findweed.co.za** in Monday sources.

## 2026-10-26
**Map updated locally (+ GitHub docs).** Full `index.html` may need owner upload if GitHub push of large file fails.

### New stores (6)
- Seknd Nature Kenilworth — 274 Main Road, Kenilworth, Cape Town (private club)
- The Green Side Farmacy Greenside — 27 Gleneagles Road, Greenside, Johannesburg (dispensary)
- The Green Side Farmacy Wendywood — 36 Bowling Avenue, Wendywood, Sandton (dispensary)
- BGF 420 Clubhouse Richards Bay — 99 Krewelkring, Meerensee, Richards Bay (private club)
- Tree House Club Carletonville — 65 Van Zyl Smit Street, Carletonville (private club)
- Grams Lounge — Unit 4, Wharfside Leisure Complex, 9 Lifford Lane, Stirchley, Birmingham, UK (private / medical wellness lounge)

### New events (0)
None verified this week.

### Repo hygiene
- `visited-backup.json` cleared (empty arrays) at owner request
- `HOW_MONDAY_UPDATES_WORK.md` updated: wider search (Google, Facebook, Instagram, dankmaps, daggaspot, web) + strict rules + UK

Sources checked: dankmaps.co.za/map, Google, Instagram, Facebook/public pages, daggaspot-style lists, news, UK CBD/club searches.

## 2026-10-05
**Map updated: 5 new stores, 0 new events.** Commit: https://github.com/damonkeyser-ui/water6iswet/commit/f26502acb5903e1b8bc0dc03921314fb38905a68

### New stores (5)
- Seknd Nature Newlands — 13 Glenhoff Road, Newlands, Cape Town (private club)
- Seknd Nature Kalk Bay — 124 Main Road, Kalk Bay (private club)
- Seknd Nature Somerset West — G03 House of Levi, 12A De Beers Avenue, Paardevlei (private club)
- Highest Point Club Jeffreys Bay — The Beach Centre, 119 Da Gama Road, Ferreira Town, Jeffreys Bay (private club)
- HempWell Harrogate — 2 Garrick Buildings, Oxford Street, Harrogate HG1 1QE, UK (CBD shop)

### New events (0)
None verified this week.

NEW_STORE_IDS = [1465, 1466, 1467, 1468, 1469]

## 2026-09-21
**Real push** — earlier log claimed 6 stores but `index.html` was not updated. This commit adds verified physical listings only.

### New stores (6)
- The Jazzfarm — 33 Border Road, Lanseria (private club)
- Seknd Nature Linksfield — 110 Linksfield Road, Johannesburg
- Seknd Nature Plattekloof — 1 Keurboom Crescent, Cape Town
- Teesside Cannabis Club — 44 Norton Road, Stockton-on-Tees, UK
- Favourite Strains — 92 Leith Walk, Edinburgh (grow/seed shop)
- Birmingham Seeds Bank — 896 Bristol Road South, Northfield, Birmingham

### New events (1)
- Cape Town Cannabis & Culture Festival — 14 Nov 2026, Green Point Park (verify programme)

NEW_STORE_IDS = [1457, 1458, 1459, 1460, 1461, 1462]

## 2026-09-16
Repo notes setup. No stores in that commit.
