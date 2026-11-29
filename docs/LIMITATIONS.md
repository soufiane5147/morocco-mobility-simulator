# Known limitations and future improvements

## Data
- Fleet size and daily distance for the six pilot cities are **demo placeholders**, not official statistics.
- Populations are rounded estimates and must be verified against HCP (RGPH) before presentation.
- Prices, efficiency, cost and emission factors are demo defaults. The grid emission factor is the most sensitive CO2 input.
- No region boundary polygons; the "area" selection is a region filter over pilot cities. Only 6 cities are covered.

## Model
- No discounting (NPV), battery replacement, bus resale value, fleet renewal, charging-time or depot constraints.
- Prices and the grid factor are constant over the period (no inflation, no grid decarbonisation).
- Investment is incremental versus an all-diesel fleet; the existing fleet's value is ignored.
- CO2 is a simplified well-to-wheel estimate (diesel combustion factor plus grid average).
- Payback is simple and undiscounted. No uncertainty ranges or sensitivity analysis yet.
- This is not a validated model and must not be used as a forecast.

## Technical
- No database migrations: tables are created with `create_all`. Add Alembic before changing models in production.
- Tokens are stored in `localStorage` (readable by XSS) and cannot be revoked server-side before expiry.
- No login rate limiting, e-mail verification or password reset.
- The backend runs a single uvicorn worker; seeding at startup assumes one instance.
- No HTTPS in the provided compose file: put a TLS reverse proxy in front for any public deployment.
- Map tiles need internet access to OpenStreetMap.
- Test coverage: backend engine and API only; no automated frontend tests.

## Roadmap
1. Verified data: HCP populations, operator fleet data, sourced grid factor (ONEE), cited in `data/README.md`.
2. Sensitivity analysis (tornado chart) and uncertainty ranges.
3. NPV / discount rate, battery replacement, price trajectories.
4. Region GeoJSON overlay and PostGIS; more cities.
5. Alembic migrations, httpOnly-cookie auth, rate limiting, CI pipeline (pytest + build).
6. PDF/CSV export of results.
