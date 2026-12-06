# Research: Remote Match & Fixture Data Sources

**Ticket:** [gkemps/tricolores#2](https://github.com/gkemps/tricolores/issues/2)  
**Date verified:** 2026-12-06  
**Scope:** Remote football data APIs and feeds for **Tricolores** (a single-group prediction Poule centered on **Willem II, Ajax, and PSV**), requiring fixtures, kickoff times, venues, team logos, postponements, and final scores across **both Eredivisie and Keuken Kampioen Divisie (Eerste Divisie)** at €0/month or minimal cost, with clear terms of use and minimal manual maintenance.

---

## Executive Summary

**There is no single provider that satisfies all four constraints simultaneously** (€0/month + both Eredivisie and Keuken Kampioen Divisie + complete fixture/score/venue/postponement data + explicit permission in Terms of Use):

- **Best €0/month legally clean API (Eredivisie only):** **football-data.org v4 Free Tier** (€0/mo, 10 req/min, clear ToS governed by Dutch law). Covers Eredivisie (`DED`) with kickoff times, venues, crests, final scores, and explicit `POSTPONED`/`SUSPENDED`/`CANCELLED` statuses — **but Keuken Kampioen Divisie (`DJL`) requires Tier 3 (€99/mo + VAT)**.
- **Best €0/month technical coverage of both leagues (ToS-prohibited):** **ESPN public JSON API** (`site.api.espn.com`). Verified live on 2026-12-06 for **both** `ned.1` (Eredivisie) and `ned.2` (Keuken Kampioen Divisie), returning past scores, upcoming fixtures, venues, 500px team logos, and abandonment/postponement states with no API key. **However, Disney's Terms of Use explicitly prohibit automated script access**, and endpoints are undocumented with no SLA.
- **Best minimal-cost paid option covering both leagues cleanly:** **Sportmonks Starter** (€29/mo monthly, €24/mo billed yearly) covers any 5 leagues worldwide (Eredivisie + KKD + KNVB Beker + European cups) with 2,000 req/entity/hr, real-time updates, and clear commercial/personal licensing. **API-Football (`api-sports.io`)** also covers both leagues, though its web pricing/free-season rules could not be fetched directly due to Cloudflare 403 protection and must be verified in the API-Sports dashboard before adoption.
- **Ruled out:** **FotMob** (live endpoint returned `401 Unauthorized` + strict anti-scraping ToS), **OpenLigaDB** (no KKD + severe community data lag: only 52 of 306 Eredivisie 2026/27 matches marked finished mid-season), **TheSportsDB Free Tier** (hard-capped at 15 season events / 1 next home event, dev-only ToS, and no KKD league found), and **KPN** (telecom/broadcast sponsor, not a football data API provider).

---

## Comparison Matrix

| Provider | Eredivisie | Eerste Divisie (KKD) | Pricing / Free Tier | Rate Limits | Update Latency | Postponements | Venues / Logos / Scores | Legal / ToS Risk |
|---|---|---|---|---|---|---|---|---|
| **football-data.org (v4)** | Yes (`DED`, **Free**) | Paid only (`DJL`, **Tier 3: €99/mo + VAT**) | **€0/mo** Free (12 comps); €12/mo live; €49/€99/€199 paid | 10 req/min (Free); 60–120 req/min (paid) | Free: "Scores delayed" & "Schedules delayed"; €12/mo+: live | Explicit enum: `POSTPONED`, `SUSPENDED`, `CANCELLED`, `AWARDED` | `venue`, `crest`, `score.fullTime` | **Low** — clear ToS (Dutch law); requires footer attribution; logos not sublicensed |
| **ESPN (`site.api.espn.com`)** | Yes (`ned.1`, verified live) | Yes (`ned.2`, verified live) | **$0/mo** (undocumented, no key) | Undocumented | Near real-time | Explicit status types (e.g., `STATUS_ABANDONED`, `STATUS_POSTPONED`, `STATUS_SCHEDULED`, `STATUS_FULL_TIME`) | `venue.fullName`, `team.logos[0].href`, `score.displayValue` | **High** — Disney ToS §2.B.x explicitly forbids automated/script extraction; no SLA |
| **API-Football (`api-sports.io` v3)** | Yes (league 88) | Yes (league 89) | Free & paid plans exist *(Cloudflare 403 blocked live pricing scrape — verify current-season eligibility in dashboard)* | Historically 100 req/day on Free *(verify in dashboard)* | Near real-time on eligible plans | Explicit status codes (`PST`, `CANC`, `ABD`, `SUSP`, `FT`) | Venues, logos, scores included | **Low** — official commercial/developer API *(verify current ToS in dashboard)* |
| **TheSportsDB (v1 / v2)** | Yes (`4337`, verified live) | **No** (not found in site search) | Free (`$0/mo`, dev/test only); Single Dev **$9/mo**; Business **$20/mo** | 30 req/min Free (Cloudflare 1015); 100/min Single Dev | Free: delayed/community; Paid: 2-min livescores (v2) | `strPostponed` & `strStatus` fields | `strVenue`, `strHomeTeamBadge`, `intHomeScore`/`intAwayScore` | **Low (paid)** / **Medium (free)** — Free ToS is dev/test only; severe free caps (15 season events) |
| **Sportmonks (v3)** | Paid only (Starter+) | Paid only (Starter+) | Free = Danish + Scottish only; **Starter €29/mo** (€24/mo yearly) for 5 leagues | 2,000 req/entity/hr (Starter) | Real-time (10s latest-update window) | Dedicated fixture `state` codes | Full venues, logos, scores, events | **Low** — clear commercial/personal ToS; 99.99% uptime |
| **OpenLigaDB** | Yes (`ERE`, `2026`, verified live) | **No** | **€0/mo** (no auth, community-run) | Fair use (no hard published cap) | **Unreliable** (community-entered; 52/306 finished mid-season) | No formal postponement guarantee | `locationStadium`, mixed Wikimedia/3rd-party `teamIconUrl`, scores | **Low** — ODbL 1.0 data license, explicit no-warranty/no-SLA terms |
| **FotMob (unofficial)** | Yes (web/app) | Yes (web/app) | N/A — unofficial | Blocked (`401 Unauthorized` on `/api/data/leagues`) | Real-time (in app) | Yes (in app) | Blocked without reverse-engineered headers | **Very High** — ToS explicitly prohibits scraping & automated extraction |
| **KPN / Official League Sites** | Web only (`eredivisie.nl`) | Web only (`keukenkampioendivisie.nl`) | No public football API | N/A | N/A | Web only | KPN has no sports API; league sites have no free JSON API | **High** if scraped |

---

## Detailed Candidate Analysis

### 1. football-data.org (v4)

- **Primary sources:** [Pricing](https://www.football-data.org/pricing), [Coverage](https://www.football-data.org/coverage), [v4 Match Reference](https://docs.football-data.org/general/v4/match.html), [v4 Lookup Tables](https://docs.football-data.org/general/v4/lookup_tables.html), [v4 Policies](https://docs.football-data.org/general/v4/policies.html), [About / Terms & Conditions](https://www.football-data.org/about).
- **League coverage:**
  - **Eredivisie** (code `DED`, ID `2003`) is included in **Tier 1 (Free Forever)** alongside 11 other top competitions.
  - **Eerste Divisie / KKD** (code `DJL`, ID `2005`) and **KNVB Beker** (code `KNV`, ID `2109`) are **not** in Tier 1 (Free) or Tier 2 (Standard, €49/mo). Inspection of the official coverage matrix HTML confirms both start at **Tier 3 (Advanced, €99/mo + VAT)**.
- **Data completeness:** The v4 `Match` resource returns `utcDate`, `venue`, `homeTeam.crest` / `awayTeam.crest`, `score.fullTime` (typed integers), and a clean `status` enum (`SCHEDULED`, `TIMED`, `IN_PLAY`, `PAUSED`, `EXTRA_TIME`, `PENALTY_SHOOTOUT`, `FINISHED`, `SUSPENDED`, `POSTPONED`, `CANCELLED`, `AWARDED`).
- **Rate limits & latency:** Free tier allows **10 calls/minute** (easily enough for a backend syncing 1 league or 3 teams). However, the pricing page explicitly marks the Free plan as **"Scores delayed"** and **"Schedules delayed"** (live scores start at €12/mo "Free w/ Livescores", which still only covers the same 12 competitions).
- **Terms of Use:** Clear and developer-friendly, governed by the laws of The Netherlands (§10.1). Key obligations:
  - One API key per application/domain (§2.3); keys must not be committed to open-source repos (§6.1).
  - Mandatory visible attribution: `"Football data provided by the Football-Data.org API"` (§7.1).
  - Team logos/crests are copyrighted by their legal owners; users must handle IP permissions themselves (§9.2).
- **Assessment for Tricolores:** Excellent €0/mo choice **while Willem II, Ajax, and PSV are all in the Eredivisie** (as in 2026/27), but it has a hard cliff if Willem II relegates to the Keuken Kampioen Divisie (€0/mo → €99/mo).

---

### 2. ESPN Unofficial Public JSON API (`site.api.espn.com`)

- **Primary sources:** Live endpoint probes on 2026-12-06 against `https://site.api.espn.com/apis/site/v2/sports/soccer/{ned.1,ned.2}/...`; [Disney Terms of Use](https://disneytermsofuse.com/english/).
- **League coverage (verified live 2026-12-06):**
  - **Eredivisie (`ned.1`):** 18 teams returned, including **Ajax Amsterdam** (`id=139`), **PSV Eindhoven** (`id=148`), and **Willem II** (`id=156`).
  - **Keuken Kampioen Divisie (`ned.2`):** 20 teams returned (e.g., Jong Ajax `10597`, Jong PSV `9983`, Roda JC, FC Eindhoven, FC Den Bosch, etc.).
- **Data completeness (verified live):**
  - Team schedule endpoints work cleanly for both past results (`/teams/{id}/schedule`) and upcoming fixtures (`/teams/{id}/schedule?fixture=true`):
    - Willem II (`ned.1`, `156`): 15 past matches (with scores and `STATUS_FULL_TIME`) + 19 upcoming fixtures (`STATUS_SCHEDULED`, venues like `Koning Willem II Stadion`).
    - Jong Ajax (`ned.2`, `10597`): 17 past matches (with scores) + 21 upcoming fixtures (`Stadion De Vliert`, `Sportpark De Toekomst`).
  - Returns ISO-8601 UTC kickoff timestamps (`date`), stadium names (`competitions[0].venue.fullName`), 500×500 PNG club logos (`team.logos[0].href` on `a.espncdn.com`), final scores (`score.displayValue`), and explicit match states — on 2026-12-06 `ned.1/scoreboard` actively reported `STATUS_ABANDONED` for SC Cambuur at Heerenveen alongside `STATUS_SCHEDULED` and `STATUS_FULL_TIME`.
  - *Quirk observed:* Multi-day/month range queries on `/scoreboard?dates=YYYYMMDD-YYYYMMDD` returned HTTP `400 Failed to get events endpoint.` for `ned.1`. Using the 6 per-team schedule endpoints (past + `fixture=true` for each of the 3 clubs) avoids this completely.
- **Pricing & rate limits:** $0/mo, no API key required, no published rate limit.
- **Legal / ToS risk:** **High.** ESPN is a Disney Product governed by the [Disney Terms of Use](https://disneytermsofuse.com/english/) (Last Updated May 24, 2024). Section **2.B.x** explicitly prohibits users from *"access[ing], monitor[ing], copy[ing] or extract[ing] the Disney Products using a robot, spider, script, or other automated means ... or otherwise compiling, building, creating or contributing to any collection of data, data set or database"*. Section **3.A** allows Disney to change or restrict access at any time without notice.
- **Assessment for Tricolores:** Technically the strongest €0/mo data source for both Eredivisie and KKD, with near-zero maintenance while endpoints remain stable, **but it violates ESPN/Disney's ToS** and carries breakage risk. Only viable if the project explicitly accepts unofficial-endpoint ToS risk for a private non-commercial Poule.

---

### 3. API-Football (`api-sports.io`, v3)

- **Primary sources:** Live probe of `https://v3.football.api-sports.io/status` (responded with JSON requiring an API key); official GitHub organization [github.com/api-sports](https://github.com/api-sports). *Note: `www.api-football.com/pricing`, `www.api-football.com/documentation-v3`, `api-sports.io/pricing`, and `dashboard.api-football.com` all returned HTTP `403` (Cloudflare Bot Protection) during automated verification on 2026-12-06.*
- **League coverage & data:** API-Football v3 is a dedicated football API covering both **Eredivisie (league ID 88)** and **Eerste Divisie / KKD (league ID 89)**, providing fixtures, UTC kickoff times, venues, team logos, final scores, and granular postponement/abandonment status codes (`PST`, `CANC`, `ABD`, `SUSP`, `FT`, `NS`).
- **Pricing / Free tier caveat (verify in dashboard):** Historically, API-Football's Free plan offers **100 requests/day** (more than enough for a cached Poule backend), **but API-Sports restricted the Free plan's season window to older seasons**, requiring a paid plan (historically Pro at ~$19/mo) to access the current live season. Because Cloudflare blocked automated access to the pricing page, **verify current-season access on the Free tier directly in the API-Sports dashboard** before choosing it as a €0/mo source.
- **Assessment for Tricolores:** If the current season is gated behind the paid Pro plan (~$19/mo), it is no longer €0/mo — though still cheaper than Sportmonks Starter (€29/mo) and football-data.org Tier 3 (€99/mo) if KKD is required legally.

---

### 4. TheSportsDB (v1 / v2)

- **Primary sources:** [Free Sports API](https://www.thesportsdb.com/free_sports_api), [Pricing](https://www.thesportsdb.com/pricing), [API Documentation](https://www.thesportsdb.com/documentation), [Terms of Use](https://www.thesportsdb.com/docs_terms_of_use.php) (updated 2026-12-04), and live v1 API probes using free key `123`.
- **League coverage:**
  - **Dutch Eredivisie (`id=4337`)** exists and has `2026-2027` fixtures with `strVenue`, `strStatus`, `strPostponed`, `intHomeScore`/`intAwayScore`, and `strHomeTeamBadge`.
  - **Keuken Kampioen Divisie / Eerste Divisie:** Site searches for `"Eerste Divisie"` and `"Keuken"` returned **no matching leagues**, and `search_all_leagues.php?c=Netherlands&s=Soccer` returned `{"countries":null}` on the free key. KKD coverage is missing or unconfirmed.
- **Free tier restrictions (disqualifying for production):**
  - Official docs and live probes confirm severe per-endpoint caps on Free key `123`: `eventsseason.php` returns at most **15 events** (verified live on Eredivisie `4337`), `eventsnext.php` and `eventslast.php` return **1 home event only**, and `eventsnextleague.php` returns **1 event**.
  - Rate limit is **30 req/min** (enforced aggressively via Cloudflare error `1015`).
  - **ToS:** Free API is explicitly for *"developing and testing your projects"*; publishing personal non-commercial apps requires **Single Developer ($9/mo, 100 req/min, v2 API, 2-min livescores)**, and commercial apps require **Small Business ($20/mo)**. Local caching is explicitly permitted.
- **Assessment for Tricolores:** Free tier cannot fetch a full season or away matches; paid Single Developer ($9/mo) is affordable and has very clean ToS, **but lack of confirmed KKD coverage** makes it a poor fit for Tricolores' promotion/relegation requirement.

---

### 5. Sportmonks (Football API v3)

- **Primary sources:** [Plans & Pricing](https://www.sportmonks.com/football-api/plans-pricing/), [Football API Overview](https://www.sportmonks.com/football-api/), [v3 Rate Limit & Free Plan Docs](https://docs.sportmonks.com/v3/api/rate-limit.md).
- **League coverage:**
  - **Free Plan (€0/mo):** Official docs state it covers **only the Danish Superliga and Scottish Premiership** (3,000 req/entity/hr, no credit card, no expiry) — **neither Eredivisie nor KKD**.
  - **Paid Plans:** Sportmonks covers 2,200+ leagues including Eredivisie, KKD, and KNVB Beker (Sportmonks lists KNVB and Voetbal International among its showcased clients).
- **Pricing & limits:** **Starter plan is €29/mo** (or **€24/mo billed yearly**) for **any 5 leagues worldwide**, **2,000 API calls per entity per hour**, full fixtures/venues/logos/scores/postponement states, real-time updates (10-second lookback on latest-updated livescores), and 99.99% uptime. Includes a 14-day free trial.
- **Assessment for Tricolores:** Over budget for a €0/mo hobby Poule, but the **cleanest, highest-reliability paid option** if the group ever decides to spend €24–€29/mo.

---

### 6. OpenLigaDB (`api.openligadb.de`)

- **Primary sources:** [Homepage](https://www.openligadb.de/), [Nutzungsbedingungen](https://www.openligadb.de/nutzungsbedingungen), live probes of `/getavailableleagues` and `/getmatchdata/ERE/2026` on 2026-12-06.
- **League coverage:**
  - **Eredivisie (`ERE`, season `2026`, `leagueId=6027`):** Exists with 306 scheduled fixtures, stadium names (`locationStadium`), and mixed third-party/Wikimedia icon URLs (`teamIconUrl`).
  - **Eerste Divisie / KKD:** **Not present** in `/getavailableleagues`.
- **Reliability (disqualifying):** OpenLigaDB is a volunteer community-entered database. On 2026-12-06 (~15 matchdays into the 2026/27 Eredivisie season, ~135 matches played), only **52 of 306 matches** in `ERE/2026` had `matchIsFinished = true`. Their official terms explicitly state there is no editorial verification, no uptime guarantee, and delays/gaps/errors occur.
- **Terms of Use:** Data is licensed under **ODbL 1.0** (€0/mo, no API key required), with fair-use terms encouraging local caching.
- **Assessment for Tricolores:** Legally spotless, but unusable due to missing KKD and severe community update lag on Eredivisie results.

---

### 7. FotMob Unofficial Endpoints

- **Primary sources:** Live endpoint probes on 2026-12-06; [FotMob Terms of Use](https://www.fotmob.com/tos.txt) (dated October 22, 2026).
- **Technical status:** Legacy `/api/leagues?id=57` returned `404 Not Found`; current `/api/data/leagues?id=57` returned **`401 Unauthorized`** (FotMob enforces signed request headers / anti-bot tokens).
- **Terms of Use:** `tos.txt` explicitly states under *DATA USAGE & SCRAPING*: *"Use of the data, content, or any information displayed on FotMob for any purpose, including but not limited to scraping, reproduction, redistribution, or commercial purposes, without the express written consent of FotMob is strictly prohibited."* and *"The use of automatic services (robots, spiders, etc.), as well as other methods for systematic, regular, or bulk retrieval of data, is forbidden."*
- **Assessment for Tricolores:** **Ruled out** — both actively blocked (high maintenance) and explicitly forbidden by ToS.

---

### 8. KPN, KNVB & Official League/Club Feeds

- **Primary sources:** [KPN Developer Portal](https://developer.kpn.com/products), [eredivisie.nl/competitie/wedstrijden/](https://eredivisie.nl/competitie/wedstrijden/), [keukenkampioendivisie.nl/programma](https://keukenkampioendivisie.nl/programma).
- **Findings:**
  - **KPN:** KPN is a Dutch telecom/TV sponsor of the Eredivisie, not a football data API provider. Its developer portal (`developer.kpn.com`) only exposes telecom, networking, messaging, and identity APIs.
  - **Eredivisie.nl / KeukenKampioenDivisie.nl:** Neither publishes a free public developer JSON API; their web schedules are backed by commercial data providers.
  - **Club/league iCal (`.ics`) calendars:** Useful only for kickoff times and venues (and sometimes reschedules), but **never** provide final scores or team logos, so they cannot replace a match data API for a prediction Poule.

---

## Recommendation & Architecture for Tricolores

Because the Poule tracks only **3 clubs (Willem II, Ajax, PSV)** — roughly ~100–110 league matches per season — API request volume is tiny if synced server-side into the application's database/cache (e.g., daily schedule sync + matchday polling around kickoff/full-time).

### Architectural Best Practices (Provider-Agnostic)
1. **Isolate behind a `MatchDataProvider` adapter** (normalized internal model: `externalId`, `competition`, `kickoffUtc`, `venue`, `status`, `homeTeam`, `awayTeam`, `homeScore`, `awayScore`). Never call third-party APIs directly from the browser (protects API keys, avoids CORS, absorbs rate limits/outages).
2. **Self-host club logos** (SVG/PNG assets for Dutch Eredivisie/KKD clubs bundled in the app) instead of hotlinking provider logo URLs. Both football-data.org (§9.2) and TheSportsDB explicitly warn that API subscriptions do not sublicense third-party club trademarks, and self-hosting eliminates broken/hotlinked image URLs.
3. **Include a lightweight admin override** for postponements/final scores so a Poule round is never blocked if an upstream API lags or changes schema.

### Concrete Provider Choice (Pick Based on ToS vs. Budget Stance)

1. **Recommended €0/mo Legal-First Option (best fit right now for 2026/27):**  
   Start with **football-data.org v4 Free Tier (€0/mo)** for Eredivisie (`DED`), since Willem II, Ajax, and PSV are all in the Eredivisie in 2026/27. Add the required footer attribution (`"Football data provided by the Football-Data.org API"`). Because the ingestion layer is behind `MatchDataProvider`, **defer paying for KKD until a tracked club actually relegates** — at which point you can swap in a paid provider (Sportmonks Starter or API-Football Pro) or a secondary KKD source without rewriting Poule logic.
2. **Pragmatic €0/mo Both-Leagues Option (only if unofficial ToS risk is explicitly accepted for a private friends/family Poule):**  
   Use **ESPN (`site.api.espn.com`)** via the 6 team-schedule endpoints (`ned.1` / `ned.2` past + `?fixture=true` for Ajax `139`, PSV `148`, Willem II `156`), synced a few times per day into your own database. Covers both Eredivisie and KKD at €0/mo with venues, scores, and postponement states, but explicitly carries Disney ToS non-compliance and silent-breakage risk.
3. **Recommended Paid Zero-Maintenance Option (both leagues, clear ToS, real-time):**  
   **Sportmonks Starter (€29/mo monthly / €24/mo yearly)** for Eredivisie + KKD + KNVB Beker (up to 5 leagues), or verify **API-Football Pro** pricing in the API-Sports dashboard if a lower monthly tier is needed.
