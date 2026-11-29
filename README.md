# Morocco Mobility Simulator

Web platform to explore and simulate the electrification of public bus transport in Morocco:
pick a pilot city, compare scenarios S0 (baseline), S1 (moderate) and S2 (ambitious) plus a custom one,
and keep a private history of simulations.

> **This is an exploratory simulator, not a validated national digital twin.** Fleet data for the
> pilot cities, prices and emission factors are **demo or user-defined values**. Every value in the UI is
> labelled `official`, `estimate`, `demo` or `user`. See `docs/LIMITATIONS.md`.

## Stack
React + Vite + TypeScript + Tailwind + Recharts + Leaflet | FastAPI + SQLAlchemy + Pydantic + JWT (PyJWT, bcrypt) | PostgreSQL | Docker Compose

## Structure
```
backend/app/{api,core,models,schemas,services,simulation}   backend/tests
frontend/src/{components,pages,layouts,services,hooks,types,utils}
data/    docs/    docker-compose.yml    .env.example
```

## Quick start with Docker (Windows PowerShell)

Requirements: Docker Desktop.

```powershell
Copy-Item .env.example .env
python -c "import secrets; print(secrets.token_urlsafe(48))"   # paste the output as SECRET_KEY in .env
# also set POSTGRES_PASSWORD in .env (letters and digits only)

docker compose up --build -d
docker compose ps          # all three services should be running / healthy
docker compose logs -f backend
```

- App: http://localhost:8080
- API docs (Swagger): http://localhost:8000/docs

Stop: `docker compose down`. Stop and **delete the database**: `docker compose down -v`.

## Local development without Docker

Backend (needs PostgreSQL, or use SQLite for a quick try):

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
# edit .env: set SECRET_KEY (32+ chars). For SQLite: DATABASE_URL=sqlite:///./dev.db
uvicorn app.main:app --reload
```

Frontend (second terminal):

```powershell
cd frontend
npm install
npm run dev        # http://localhost:5173, /api is proxied to localhost:8000
```

## Tests

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
pytest -v                      # engine, scenarios, auth, geo and simulation API (in-memory SQLite)

cd ..\frontend
npm run build                  # type-check + production build
```

Manual end-to-end checklist: `docs/TESTING.md`.

## Documentation
- API reference: `docs/API.md` (live version at `/docs`)
- Formulas and assumptions: top of `backend/app/simulation/engine.py` and the "How these numbers are calculated" block on every results page
- Data sources and status labels: `data/README.md`
- Team split and Git workflow: `docs/TEAM.md`
- Limitations and roadmap: `docs/LIMITATIONS.md`

## Adding a city
Append one entry to `CITIES` in `backend/app/services/seed.py` and restart the backend. No schema, API or
frontend change is needed. (The seed is idempotent and only inserts cities that do not exist yet.)
