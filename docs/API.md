# API reference

Base path `/api`. JSON in and out. Interactive docs: `http://localhost:8000/docs`.
Authenticated endpoints need the header `Authorization: Bearer <access_token>`.
Validation errors return 422 with FastAPI's standard `detail` list.

## Auth
| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| POST | `/auth/register` | `{email, full_name, password (8-72 chars)}` | 201 `{access_token, token_type, user}` | 409 email exists, 422 |
| POST | `/auth/login` | `{email, password}` | 200 same shape | 401 invalid credentials |

## Users (auth required)
| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| GET | `/users/me` | | 200 user | 401 |
| PATCH | `/users/me` | `{full_name}` | 200 user | 401, 422 |
| POST | `/users/me/password` | `{current_password, new_password}` | 204 | 400 wrong current password |

## Geography (public)
| Method | Path | Notes |
|---|---|---|
| GET | `/regions` | 12 administrative regions |
| GET | `/cities?region_id=` | pilot cities, each value carries a status label and a source |
| GET | `/cities/{slug}` | 404 if unknown |

## Simulations (auth required; every query is scoped to the caller)
| Method | Path | Purpose | Success | Errors |
|---|---|---|---|---|
| POST | `/simulations/run` | Compute without saving | 200 `{scenario_shares, results, comparisons}` | 422 |
| POST | `/simulations` | Compute and save | 201 detail | 404 unknown city, 422 |
| GET | `/simulations?limit=&offset=` | History, newest first | 200 list of summaries | |
| GET | `/simulations/stats` | `{total_simulations, latest}` | 200 | |
| POST | `/simulations/compare` | Compare 2-6 `{simulation_id, scenario}` items against the first | 200 | 404 not yours / missing, 422 unknown scenario |
| GET | `/simulations/{id}` | Full detail with params, results, comparisons | 200 | 404 |
| DELETE | `/simulations/{id}` | Delete with parameters and results | 204 | 404 |

Another user's simulation returns 404, not 403, so its existence is not revealed.

### Simulation input
```json
{
  "name": "Casablanca moderate",          // required when saving
  "description": "",
  "city_id": 1,                            // optional
  "params": { "n_buses": 100, "daily_km_per_bus": 200, "operating_days_per_year": 300 },
  "scenario_shares": { "S1": 0.3, "S2": 0.7 },   // optional, must satisfy S0 <= S1 <= S2
  "custom_electric_share": 0.5                    // optional, adds a "custom" scenario
}
```
All other `params` fields have documented defaults (see `backend/app/simulation/params.py`);
`params.electric_share` is ignored because each scenario sets its own share.

### Result units
`*_kwh_per_year` kWh/year | `*_mad_per_year` MAD/year | `investment_mad` MAD, one-time |
`co2_tonnes_per_year` tCO2/year | `*_over_period` cumulative over `period_years`.

## Other
`GET /health` returns `{"status": "ok"}`.
