"""Idempotent seed of regions and pilot cities.

To add a city later: append one dict to CITIES (or load from a file).
No schema or API change is needed.
"""
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import City, Region

REGIONS = [
    {"code": "TTA", "name": "Tanger-Tétouan-Al Hoceïma"},
    {"code": "ORI", "name": "L'Oriental"},
    {"code": "FMK", "name": "Fès-Meknès"},
    {"code": "RSK", "name": "Rabat-Salé-Kénitra"},
    {"code": "BMK", "name": "Béni Mellal-Khénifra"},
    {"code": "CAS", "name": "Casablanca-Settat"},
    {"code": "MAS", "name": "Marrakech-Safi"},
    {"code": "DRT", "name": "Drâa-Tafilalet"},
    {"code": "SMS", "name": "Souss-Massa"},
    {"code": "GON", "name": "Guelmim-Oued Noun"},
    {"code": "LSH", "name": "Laâyoune-Sakia El Hamra"},
    {"code": "DOD", "name": "Dakhla-Oued Ed-Dahab"},
]

_SRC = (
    "Coordinates: approximate city centre. Population: rounded estimate, verify against HCP (RGPH). "
    "Fleet and daily km: DEMO placeholders, not official statistics."
)
_NOTE = "Pilot city. Replace demo transport values with operator data (e.g. the local bus operator) when available."

CITIES = [
    {"slug": "casablanca", "name": "Casablanca", "region_code": "CAS", "latitude": 33.5731, "longitude": -7.5898,
     "population": 3_400_000, "baseline_buses": 1000, "baseline_daily_km_per_bus": 190.0},
    {"slug": "rabat", "name": "Rabat", "region_code": "RSK", "latitude": 34.0209, "longitude": -6.8416,
     "population": 580_000, "baseline_buses": 300, "baseline_daily_km_per_bus": 180.0},
    {"slug": "marrakech", "name": "Marrakech", "region_code": "MAS", "latitude": 31.6295, "longitude": -7.9811,
     "population": 930_000, "baseline_buses": 250, "baseline_daily_km_per_bus": 185.0},
    {"slug": "tangier", "name": "Tangier", "region_code": "TTA", "latitude": 35.7595, "longitude": -5.8340,
     "population": 1_000_000, "baseline_buses": 250, "baseline_daily_km_per_bus": 175.0},
    {"slug": "fes", "name": "Fès", "region_code": "FMK", "latitude": 34.0181, "longitude": -5.0078,
     "population": 1_200_000, "baseline_buses": 250, "baseline_daily_km_per_bus": 170.0},
    {"slug": "agadir", "name": "Agadir", "region_code": "SMS", "latitude": 30.4278, "longitude": -9.5981,
     "population": 500_000, "baseline_buses": 120, "baseline_daily_km_per_bus": 170.0},
]


def seed(db: Session) -> None:
    for r in REGIONS:
        if db.scalar(select(Region).where(Region.code == r["code"])) is None:
            db.add(Region(**r))
    db.flush()

    region_ids = {r.code: r.id for r in db.scalars(select(Region)).all()}
    for c in CITIES:
        if db.scalar(select(City).where(City.slug == c["slug"])) is not None:
            continue
        data = dict(c)
        data["region_id"] = region_ids[data.pop("region_code")]
        db.add(City(
            **data,
            coordinates_status="estimate",
            population_status="estimate",
            transport_status="demo",
            source=_SRC,
            notes=_NOTE,
        ))
    db.flush()
