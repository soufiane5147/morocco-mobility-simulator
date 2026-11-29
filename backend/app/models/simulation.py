from datetime import datetime, timezone

from sqlalchemy import JSON, DateTime, Float, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


def _now() -> datetime:
    return datetime.now(timezone.utc)


class Simulation(Base):
    __tablename__ = "simulations"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    city_id: Mapped[int | None] = mapped_column(ForeignKey("cities.id"), nullable=True, index=True)
    name: Mapped[str] = mapped_column(String(160))
    description: Mapped[str] = mapped_column(Text, default="")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_now)

    user = relationship("User", back_populates="simulations")
    city = relationship("City")
    parameters = relationship(
        "SimulationParameter", back_populates="simulation", uselist=False,
        cascade="all, delete-orphan",
    )
    results = relationship(
        "SimulationResultRecord", back_populates="simulation",
        cascade="all, delete-orphan", order_by="SimulationResultRecord.scenario",
    )


class SimulationParameter(Base):
    """The exact input set, stored as JSON so a run is fully reproducible."""

    __tablename__ = "simulation_parameters"

    id: Mapped[int] = mapped_column(primary_key=True)
    simulation_id: Mapped[int] = mapped_column(
        ForeignKey("simulations.id", ondelete="CASCADE"), unique=True
    )
    params: Mapped[dict] = mapped_column(JSON)
    # Share of electric buses per preset scenario used for this run, e.g. {"S0":0,"S1":0.3,"S2":0.7}
    scenario_shares: Mapped[dict] = mapped_column(JSON)

    simulation = relationship("Simulation", back_populates="parameters")


class SimulationResultRecord(Base):
    """One row per scenario (S0, S1, S2 or 'custom').

    Key indicators are real columns (sortable/filterable); the full result
    object is kept in `data` as JSON.
    """

    __tablename__ = "simulation_results"
    __table_args__ = (UniqueConstraint("simulation_id", "scenario"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    simulation_id: Mapped[int] = mapped_column(
        ForeignKey("simulations.id", ondelete="CASCADE"), index=True
    )
    scenario: Mapped[str] = mapped_column(String(20))
    total_energy_kwh_per_year: Mapped[float] = mapped_column(Float)
    operating_cost_mad_per_year: Mapped[float] = mapped_column(Float)
    investment_mad: Mapped[float] = mapped_column(Float)
    co2_tonnes_per_year: Mapped[float] = mapped_column(Float)
    data: Mapped[dict] = mapped_column(JSON)

    simulation = relationship("Simulation", back_populates="results")
