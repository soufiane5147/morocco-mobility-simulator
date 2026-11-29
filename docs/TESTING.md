# Testing

## Automated
```powershell
cd backend ; .\.venv\Scripts\Activate.ps1 ; pytest -v
cd ..\frontend ; npm run build
```

Reference values used in `test_simulation.py` / `test_scenario_set.py` (100 buses, 200 km/day, 300 days/year, default parameters):

| | S0 | S1 (30 %) | S2 (70 %) |
|---|---|---|---|
| Electric / diesel buses | 0 / 100 | 30 / 70 | 70 / 30 |
| CO2 (t/year) | 6,432.0 | 6,062.4 | 5,569.6 |
| Investment (MAD) | 0 | 114,000,000 | 266,000,000 |
| Operating cost (MAD/year) | 39,600,000 | not asserted in tests | 23,220,000 |

## Manual end-to-end checklist
Run against `docker compose up --build` (http://localhost:8080). Tick each line.

**Startup**
- [ ] `docker compose ps` shows db, backend (healthy) and frontend running
- [ ] http://localhost:8000/docs loads; `/api/health` returns ok

**Auth**
- [ ] Register a new user, land on the dashboard
- [ ] Reload the page, still logged in
- [ ] Log out, then open `/dashboard`: redirected to `/login`
- [ ] Wrong password shows "Invalid email or password"
- [ ] Registering the same email again shows an error
- [ ] Change name and password in Profile; log in with the new password

**Map**
- [ ] Six markers display over Morocco, with OpenStreetMap attribution
- [ ] Clicking a marker shows population, fleet and coordinates with Estimate / Demo badges
- [ ] Region filter reframes the map; a region without a pilot city shows the empty state
- [ ] "Simulate this city" opens the form prefilled (Casablanca: 1000 buses, 190 km/day) with the demo note

**Simulation**
- [ ] Calculate with defaults shows table, 5 charts, comparison table, interpretation
- [ ] Values match the reference table above when using 100 buses / 200 km / 300 days
- [ ] Invalid input (0 buses; S1 80 % and S2 50 %) shows a readable error, no request sent
- [ ] Custom scenario adds a fourth column and chart series
- [ ] Changing a field after calculating shows the "Inputs changed" notice
- [ ] Save, land on the detail page; "Assumptions used in this run" shows the saved values

**History and comparison**
- [ ] Saved simulations are listed, newest first
- [ ] Select two and compare; comparison shows differences versus the first
- [ ] "Compare scenarios" on a detail page opens S0 versus S2
- [ ] Delete from the history and from the detail page, each with confirmation

**Isolation and persistence**
- [ ] A second user sees an empty history; the first user's `/simulations/<id>` shows "not found"
- [ ] `docker compose restart` keeps users and simulations; `docker compose down -v` wipes them

**Interpretation sanity** (defaults)
- [ ] S2 vs S0: CO2 falls by roughly 13 %, investment is higher, and the payback text says it is longer than 10 years
