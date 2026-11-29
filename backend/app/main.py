from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import app.models  # noqa: F401  (registers tables on Base.metadata)
from app.api import auth, geo, simulations, users
from app.core.config import get_settings
from app.core.database import Base, SessionLocal, engine
from app.services.seed import seed


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(engine)
    if get_settings().seed_on_startup:
        with SessionLocal() as db:
            seed(db)
            db.commit()
    yield


app = FastAPI(
    title="Morocco Mobility Simulator API",
    version="0.2.0",
    description=(
        "Exploratory simulation of public-transport electrification in Morocco. "
        "Not a validated national digital twin. Transport values for pilot cities are DEMO data."
    ),
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_settings().cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(geo.router)
app.include_router(simulations.router)


@app.get("/api/health", tags=["meta"])
def health() -> dict[str, str]:
    return {"status": "ok"}
