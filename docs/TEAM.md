# Team organisation (5 members, 48 hours)

| # | Module | Owns | Branch |
|---|---|---|---|
| 1 | Architecture, integration, GitHub, docs, deployment | root files, `docker-compose.yml`, Dockerfiles, `docs/`, README | `feat/infra` |
| 2 | Geo data, regions, cities, maps | `data/`, `backend/app/{api/geo.py,models/geo.py,schemas/geo.py,services/seed.py}`, `frontend/src/{pages/MapPage.tsx,components/MoroccoMap.tsx}` | `feat/geo` |
| 3 | Simulation engine, formulas, validation | `backend/app/simulation/`, `backend/tests/test_simulation.py`, `test_scenario_set.py`, `frontend/src/utils/{paramFields,interpret}.ts` | `feat/simulation` |
| 4 | Backend, auth, API, database | `backend/app/{core,models,schemas,api,services}` (except the geo files above), `backend/tests/` (other tests) | `feat/backend` |
| 5 | Frontend, dashboard, forms, charts, UX | `frontend/` except the map files and the two utils above | `feat/frontend` |

## Contracts between members
- **3 ↔ 4 ↔ 5:** the Pydantic models in `simulation/params.py` and `schemas/*.py`, mirrored in `frontend/src/types/index.ts`.
  Changing a field means changing all three in the same pull request.
- **Frontend parameter defaults** (`utils/paramFields.ts`) must equal the backend defaults in `params.py`.
- **2 ↔ 5:** `GET /api/cities` shape and the status labels.

## Git workflow
- `main` is always runnable. `develop` is the integration branch. Everyone branches from `develop`.
- Small commits, pull request per module into `develop`, at least one other member reviews.
- Merge order for the first integration: 3, then 4, then 2, then 5, then 1. After each merge run `pytest`, and after 5 run `npm run build`.
- Never commit `.env`. Commit `package-lock.json`.

## Suggested 48-hour plan
| Hours | Goal |
|---|---|
| 0-4 | Everyone clones, creates branches, runs the project from this repo; member 1 sets up GitHub and Docker |
| 4-16 | Members 3 and 4: engine, DB, auth green on tests. Member 2: replace demo data with verified populations. Member 5: auth pages and layout |
| 16-30 | Member 5: map, form, results, comparison. Member 4: history API. Member 2: source real fleet data |
| 30-40 | Integration, bug fixing, full manual checklist from `docs/TESTING.md` |
| 40-46 | Docker run on a clean machine, README check, demo rehearsal |
| 46-48 | Freeze, tag release, backup |
