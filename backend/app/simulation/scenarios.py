"""Preset and custom scenarios. Only the electric share differs between
scenarios; every other parameter comes from the user's base parameters so
S0/S1/S2/custom stay comparable."""
from .engine import compare, run_simulation
from .params import ComparisonResult, SimulationParams, SimulationResult

PRESET_SHARES = {"S0": 0.0, "S1": 0.30, "S2": 0.70}  # demo assumptions


def run_all_scenarios(
    base: SimulationParams, shares: dict[str, float] | None = None
) -> dict[str, SimulationResult]:
    shares = shares or PRESET_SHARES
    return {
        name: run_simulation(base.model_copy(update={"electric_share": share}), scenario=name)
        for name, share in shares.items()
    }


def run_scenario_set(
    base: SimulationParams,
    shares: dict[str, float] | None = None,
    custom_share: float | None = None,
) -> dict[str, SimulationResult]:
    """S0, S1, S2 plus an optional 'custom' scenario."""
    results = run_all_scenarios(base, shares)
    if custom_share is not None:
        results["custom"] = run_simulation(
            base.model_copy(update={"electric_share": custom_share}), scenario="custom"
        )
    return results


def run_all_comparisons(results: dict[str, SimulationResult]) -> list[ComparisonResult]:
    pairs = [("S0", "S1"), ("S0", "S2"), ("S1", "S2"), ("S0", "custom")]
    return [compare(results[a], results[b]) for a, b in pairs if a in results and b in results]
