# EGX Terminal

Independent Egyptian Exchange market-monitoring terminal.

## Current foundation
- Arabic-first responsive terminal shell with market overview, stock directory, watchlist, instrument detail, charts, scanners, tools, portfolio journal and alerts.
- Working local calculators: average cost, break-even/net result, position sizing and initial P/E fair-value estimate.
- Dark/light theme and responsive navigation.
- EGX Live is the selected primary market-data provider. The site does not label the feed connected until a timestamped quote passes the freshness probe.
- Server-side proxy endpoints keep RapidAPI credentials out of browser code:
  - `GET /api/market/status`
  - `GET /api/market/provider-check`
  - `GET /api/market/quote?symbol=COMI`
  - `GET /api/market/depth?symbol=COMI`
  - `GET /api/market/summary`
  - `GET /api/market/movers?limit=10`
  - `GET /api/market/symbols`

## EGX Live setup
In Vercel Project Settings → Environment Variables, add:
- `EGX_LIVE_RAPIDAPI_KEY`: your RapidAPI application key after subscribing to EGX Live.
- `EGX_LIVE_RAPIDAPI_HOST`: the exact API host shown in the EGX Live RapidAPI app documentation (must end in `.p.rapidapi.com`).

Apply the variables to Production (and Preview/Development if needed), then redeploy. Do not put credentials in frontend files, Git commits, or chat.

The provider adapter uses the documented endpoints:
- `/api/price/{symbol}` for real-time quotes.
- `/api/depth_40/{symbol}` for Level 2 depth.
- `/api/summary`, `/api/movers`, and `/api/symbols` for market overview data.

The provider probe requests COMI and requires a source timestamp no more than 120 seconds old before the application reports the feed as connected. This is a technical freshness gate, not proof of official exchange provenance or redistribution rights. Confirm RapidAPI/provider terms permit display in this independent website before public launch.

## Data integrity policy
Never label delayed, cached, sample or stale values as live. Preserve provider source timestamps. A freshness watchdog must mark the feed stale when updates stop. REST quote polling is not a WebSocket stream; WebSocket remains disabled until a documented and tested streaming interface is available.

## Deploy
The project deploys from GitHub `main` to Vercel. After adding environment variables, redeploy Production to make them available to serverless functions.
