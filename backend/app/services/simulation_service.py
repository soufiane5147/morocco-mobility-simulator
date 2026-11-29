from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload, selectinload

from app.models import Simulation, SimulationParameter, SimulationResultRecord
from app.schemas.simulation import (
    CityRef, ScenarioKpi, SimulationCreate, SimulationDetail, SimulationSummary,
)
from app.simulation import (
    SimulationParams, SimulationResult, run_all_comparisons, run_scenario_set,
)


def _load_options():
    return (
        joinedload(Simulation.city),
        joinedload(Simulation.parameters),
        selectinload(Simulation.results),
    )


def get_owned(db: Session, user_id: int, simulation_id: int) -> Simulation | None:
    """Only returns the simulation if it belongs to user_id."""
    return db.scalar(
        select(Simulation)
        .options(*_load_options())
        .where(Simulation.id == simulation_id, Simulation.user_id == user_id)
    )


def list_owned(db: Session, user_id: int, limit: int, offset: int) -> list[Simulation]:
    return list(db.scalars(
        select(Simulation)
        .options(*_load_options())
        .where(Simulation.user_id == user_id)
        .order_by(Simulation.created_at.desc(), Simulation.id.desc())
        .limit(limit)
        .offset(offset)
    ).all())


def count_owned(db: Session, user_id: int) -> int:
    return db.scalar(select(func.count()).select_from(Simulation).where(Simulation.user_id == user_id)) or 0


def create_simulation(db: Session, user_id: int, payload: SimulationCreate) -> Simulation:
    shares = payload.resolved_shares()
    results = run_scenario_set(payload.params, shares, payload.custom_electric_share)

    stored_shares = dict(shares)
    if payload.custom_electric_share is not None:
        stored_shares["custom"] = payload.custom_electric_share

    sim = Simulation(
        user_id=user_id,
        city_id=payload.city_id,
        name=payload.name.strip(),
        description=payload.description.strip(),
    )
    sim.parameters = SimulationParameter(
        params=payload.params.model_dump(), scenario_shares=stored_shares
    )
    sim.results = [
        SimulationResultRecord(
            scenario=name,
            total_energy_kwh_per_year=r.total_energy_kwh_per_year,
            operating_cost_mad_per_year=r.operating_cost_mad_per_year,
            investment_mad=r.investment_mad,
            co2_tonnes_per_year=r.co2_tonnes_per_year,
            data=r.model_dump(),
        )
        for name, r in results.items()
    ]
    db.add(sim)
    db.commit()
    return get_owned(db, user_id, sim.id)  # reload with eager relationships


def results_of(sim: Simulation) -> dict[str, SimulationResult]:
    return {r.scenario: SimulationResult.model_validate(r.data) for r in sim.results}


def to_summary(sim: Simulation) -> SimulationSummary:
    kpis = []
    for r in sim.results:
        n_ev = r.data["electric_buses"]
        total = n_ev + r.data["diesel_buses"]
        kpis.append(ScenarioKpi(
            scenario=r.scenario,
            electric_buses=n_ev,
            total_buses=total,
            electrification_rate=(n_ev / total) if total else 0.0,
            total_energy_kwh_per_year=r.total_energy_kwh_per_year,
            operating_cost_mad_per_year=r.operating_cost_mad_per_year,
            investment_mad=r.investment_mad,
            co2_tonnes_per_year=r.co2_tonnes_per_year,
        ))
    return SimulationSummary(
        id=sim.id,
        name=sim.name,
        description=sim.description,
        city=CityRef.model_validate(sim.city) if sim.city else None,
        created_at=sim.created_at,
        scenarios=kpis,
    )


def to_detail(sim: Simulation) -> SimulationDetail:
    results = results_of(sim)
    return SimulationDetail(
        **to_summary(sim).model_dump(),
        params=SimulationParams.model_validate(sim.parameters.params),
        scenario_shares=sim.parameters.scenario_shares,
        results=results,
        comparisons=run_all_comparisons(results),
    )
