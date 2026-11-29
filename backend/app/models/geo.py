from sqlalchemy import Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Region(Base):
    __tablename__ = "regions"

    id: Mapped[int] = mapped_column(primary_key=True)
    code: Mapped[str] = mapped_column(String(10), unique=True)
    name: Mapped[str] = mapped_column(String(120))

    cities = relationship("City", back_populates="region")


class City(Base):
    """A city with explicit data-quality labels.

    data_status values: 'official' | 'estimate' | 'demo' | 'user'.
    Every group of values carries its own status and source so the UI can
    show where each number comes from.
    """

    __tablename__ = "cities"

    id: Mapped[int] = mapped_column(primary_key=True)
    region_id: Mapped[int] = mapped_column(ForeignKey("regions.id"), index=True)
    slug: Mapped[str] = mapped_column(String(60), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(120))

    latitude: Mapped[float] = mapped_column(Float)
    longitude: Mapped[float] = mapped_column(Float)
    coordinates_status: Mapped[str] = mapped_column(String(20), default="estimate")

    population: Mapped[int | None] = mapped_column(Integer, nullable=True)  # persons
    population_status: Mapped[str] = mapped_column(String(20), default="estimate")

    baseline_buses: Mapped[int | None] = mapped_column(Integer, nullable=True)  # buses
    baseline_daily_km_per_bus: Mapped[float | None] = mapped_column(Float, nullable=True)  # km/day
    transport_status: Mapped[str] = mapped_column(String(20), default="demo")

    source: Mapped[str] = mapped_column(String(255), default="")
    notes: Mapped[str] = mapped_column(Text, default="")

    region = relationship("Region", back_populates="cities")
