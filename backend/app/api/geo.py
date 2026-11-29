from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.models import City, Region
from app.schemas.geo import CityOut, RegionOut

router = APIRouter(prefix="/api", tags=["geo"])


@router.get("/regions", response_model=list[RegionOut])
def list_regions(db: Session = Depends(get_db)):
    return db.scalars(select(Region).order_by(Region.name)).all()


@router.get("/cities", response_model=list[CityOut])
def list_cities(region_id: int | None = Query(None), db: Session = Depends(get_db)):
    stmt = select(City).options(joinedload(City.region)).order_by(City.name)
    if region_id is not None:
        stmt = stmt.where(City.region_id == region_id)
    return db.scalars(stmt).all()


@router.get("/cities/{slug}", response_model=CityOut)
def get_city(slug: str, db: Session = Depends(get_db)):
    city = db.scalar(select(City).options(joinedload(City.region)).where(City.slug == slug))
    if city is None:
        raise HTTPException(404, "City not found")
    return city
