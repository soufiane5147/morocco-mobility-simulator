from pydantic import BaseModel, ConfigDict


class RegionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    name: str


class CityOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    name: str
    region: RegionOut
    latitude: float
    longitude: float
    coordinates_status: str
    population: int | None
    population_status: str
    baseline_buses: int | None
    baseline_daily_km_per_bus: float | None
    transport_status: str
    source: str
    notes: str
