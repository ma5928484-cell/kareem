# EGX Terminal

Independent Egyptian Exchange market-monitoring terminal.

## Current foundation
- Arabic-first responsive terminal shell.
- Market overview, stock directory, watchlist, instrument detail, charts, scanners, tools, portfolio journal and alerts sections.
- Working local calculators: average cost, break-even/net result, position sizing and initial P/E fair-value estimate.
- Dark/light theme and responsive navigation.
- No fabricated quotes. Until a verified provider is configured, market values remain unavailable and the UI explicitly reports the feed as disconnected.
- Server-side market-feed status endpoint at `GET /api/market/status`; the browser never receives provider credentials.
- Server-side EGXAPI paper-account credential probe at `GET /api/market/provider-check`; it reports account connectivity only, not live-market authorization or data-feed validity.

## Server environment
The status endpoint recognizes these Vercel environment variables:
- `EGX_PROVIDER`: provider identifier.
- `EGX_API_BASE_URL`: provider API base URL (HTTPS required).
- `EGX_API_KEY`: secret key, server-side only.

For EGXAPI, set `EGX_PROVIDER=egxapi`, `EGX_API_BASE_URL=https://api.egxapi.com`, and `EGX_API_KEY` to a paper key in Vercel Project Settings → Environment Variables. The provider probe calls `GET /v2/account` with `Authorization: Bearer …` and `X-EGX-Env: paper`. It never returns account payloads or credentials to the browser. A successful probe validates only the paper-account key and API reachability; it does not prove access to market data, Level 2, production data or redistribution rights. Do not add secrets to frontend files or commit them to Git.

## Data integrity policy
The application must not label delayed, cached, sample or stale values as live. Every quote/order-book update must include provider identity and source timestamp. A freshness watchdog must mark the feed stale when updates stop. Level 2 data must be sourced from an authorized feed that explicitly permits redistribution/display in this independent website.

## Provider investigation
- EGXAPI currently advertises free real-time quotes, trades, bars, order book and WebSocket streaming: https://www.egxapi.com/pricing/ and https://www.egxapi.com/docs/. Its documentation describes developer preview and its legal center requires further review. Do not enable production streaming until account access, real EGX feed provenance, Level 2 availability, redistribution rights and terms are independently confirmed.
- EGID describes itself as the EGX's fully owned subsidiary and sole authorized EGX data provider, and offers a live market-data feed: https://www.egidegypt.com/. Request written confirmation of permitted website display/redistribution and pricing.
- EGX.news advertises live Level 2 streaming but publishes paid prices, so it does not meet the zero-cost requirement as currently presented.
- The official EGX app listing states third-party display is delayed by default (typically 15 minutes); that is not suitable for this project's live-data requirement.

## Next integration gate
Before enabling live mode, obtain and validate:
1. A working provider account/API key and actual API/WebSocket protocol.
2. Written permission to display and redistribute real-time quotes and Level 2 data on this website.
3. Evidence of full-session coverage and all required listed instruments.
4. A live test comparing last trade, timestamps, best bid/ask and depth against an authorized reference.
5. Reconnection, stale-data, sequence-gap and server-side key-security tests.

Never put provider secrets in browser code. Use server-side environment variables and a backend streaming relay. Vercel static frontend alone is not the WebSocket data engine.

## Deploy
This project is deployed on Vercel from the GitHub `main` branch. Live data is intentionally disabled until the integration gate above is passed.
