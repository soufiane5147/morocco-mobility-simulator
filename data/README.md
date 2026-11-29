# Data

## Status labels used everywhere in the app
| Label | Meaning |
|---|---|
| official | Published by an official body, with citation |
| estimate | Approximation or rounded value, needs verification |
| demo | Placeholder for demonstration, NOT real |
| user | Entered by the user |

## Pilot dataset (backend/app/services/seed.py)
- 12 administrative regions (names only).
- 6 pilot cities: approximate centre coordinates (estimate), rounded population (estimate, verify against HCP/RGPH), bus fleet and daily km (demo).

## To do before any public presentation
1. Verify populations against HCP.
2. Request real fleet data from the urban transport operators or authorities.
3. Optional: add region boundary GeoJSON (Natural Earth admin-1 or OSM-derived) under `data/raw/` with its license and source recorded here.
