from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models import City, Simulation, User
from app.schemas.simulation import (
    CompareEntry, CompareRequest, CompareResponse, RunResponse, SimulationCreate,
    SimulationDetail, SimulationInput, SimulationSummary, StatsOut,
)
from app.services import simulation_service as svc
from app.simulation import compare, run_all_comparisons, run_scenario_set

router = APIRouter(prefix="/api/simulations", tags=["simulations"])


def _owned_or_404(db: Session, user: User, simulation_id: int) -> Simulation:
    sim = svc.get_owned(db, user.id, simulation_id)
    if sim is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Simulation not found")
    return sim


@router.post("/run", response_model=RunResponse)
def run_only(payload: SimulationInput, _: User = Depends(get_current_user)) -> RunResponse:
    """Compute S0/S1/S2 (+ optional custom) without saving anything."""
    shares = payload.resolved_shares()
    results = run_scenario_set(payload.params, shares, payload.custom_electric_share)
    stored_shares = dict(shares)
    if payload.custom_electric_share is not None:
        stored_shares["custom"] = payload.custom_electric_share
    return RunResponse(
        scenario_shares=stored_shares,
        results=results,
        comparisons=run_all_comparisons(results),
    )


@router.post("", response_model=SimulationDetail, status_code=status.HTTP_201_CREATED)
def create(
    payload: SimulationCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> SimulationDetail:
    if payload.city_id is not None and db.get(City, payload.city_id) is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "City not found")
    sim = svc.create_simulation(db, user.id, payload)
    return svc.to_detail(sim)


@router.get("", response_model=list[SimulationSummary])
def list_mine(
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return [svc.to_summary(s) for s in svc.list_owned(db, user.id, limit, offset)]


# NOTE: static paths (/stats, /compare) are declared before /{simulation_id}.
@router.get("/stats", response_model=StatsOut)
def stats(user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> StatsOut:
    latest = svc.list_owned(db, user.id, limit=1, offset=0)
    return StatsOut(
        total_simulations=svc.count_owned(db, user.id),
        latest=svc.to_summary(latest[0]) if latest else None,
    )


@router.post("/compare", response_model=CompareResponse)
def compare_saved(
    payload: CompareRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> CompareResponse:
    """Compare scenarios across saved simulations. Each item after the first
    is compared against the first item."""
    cache: dict[int, Simulation] = {}
    entries: list[CompareEntry] = []
    for item in payload.items:
        if item.simulation_id not in cache:
            cache[item.simulation_id] = _owned_or_404(db, user, item.simulation_id)
        sim = cache[item.simulation_id]
        results = svc.results_of(sim)
        if item.scenario not in results:
            raise HTTPException(
                status.HTTP_422_UNPROCESSABLE_ENTITY,
                f"Simulation {sim.id} has no scenario '{item.scenario}' (available: {sorted(results)})",
            )
        entries.append(CompareEntry(
            label=f"#{sim.id} {sim.name} · {item.scenario}",
            simulation_id=sim.id,
            simulation_name=sim.name,
            result=results[item.scenario],
        ))

    first = entries[0]
    comparisons = [
        compare(first.result, e.result).model_copy(update={"a": first.label, "b": e.label})
        for e in entries[1:]
    ]
    return CompareResponse(items=entries, comparisons=comparisons)


@router.get("/{simulation_id}", response_model=SimulationDetail)
def get_one(
    simulation_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> SimulationDetail:
    return svc.to_detail(_owned_or_404(db, user, simulation_id))


@router.delete("/{simulation_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete(
    simulation_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Response:
    sim = _owned_or_404(db, user, simulation_id)
    db.delete(sim)  # ORM cascade removes parameters and results
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
