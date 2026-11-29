from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from app.simulation import PRESET_SHARES, ComparisonResult, SimulationParams, SimulationResult


class SimulationInput(BaseModel):
    """Everything needed to run (but not necessarily save) a simulation."""

    params: SimulationParams = Field(default_factory=SimulationParams)
    # Optional overrides of the preset electric shares, e.g. {"S1": 0.25, "S2": 0.6}
    scenario_shares: dict[str, float] | None = None
    # If set, a fourth scenario named "custom" is computed with this share
    custom_electric_share: float | None = Field(None, ge=0.0, le=1.0)

    @field_validator("scenario_shares")
    @classmethod
    def _check_shares(cls, v: dict[str, float] | None):
        if v is None:
            return v
        unknown = set(v) - set(PRESET_SHARES)
        if unknown:
            raise ValueError(f"Unknown scenario(s) {sorted(unknown)}; allowed: S0, S1, S2")
        for name, share in v.items():
            if not 0.0 <= share <= 1.0:
                raise ValueError(f"Share for {name} must be between 0 and 1")
        return v

    @model_validator(mode="after")
    def _check_order(self):
        s = self.resolved_shares()
        if not (s["S0"] <= s["S1"] <= s["S2"]):
            raise ValueError("Electric shares must satisfy S0 <= S1 <= S2")
        return self

    def resolved_shares(self) -> dict[str, float]:
        return {**PRESET_SHARES, **(self.scenario_shares or {})}


class SimulationCreate(SimulationInput):
    name: str = Field(min_length=1, max_length=160)
    description: str = Field("", max_length=2000)
    city_id: int | None = None


class CityRef(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    name: str


class ScenarioKpi(BaseModel):
    scenario: str
    electric_buses: int
    total_buses: int
    electrification_rate: float          # electric buses / total buses, 0-1
    total_energy_kwh_per_year: float
    operating_cost_mad_per_year: float
    investment_mad: float
    co2_tonnes_per_year: float


class SimulationSummary(BaseModel):
    id: int
    name: str
    description: str
    city: CityRef | None
    created_at: datetime
    scenarios: list[ScenarioKpi]


class SimulationDetail(SimulationSummary):
    params: SimulationParams
    scenario_shares: dict[str, float]
    results: dict[str, SimulationResult]
    comparisons: list[ComparisonResult]


class RunResponse(BaseModel):
    scenario_shares: dict[str, float]
    results: dict[str, SimulationResult]
    comparisons: list[ComparisonResult]


class StatsOut(BaseModel):
    total_simulations: int
    latest: SimulationSummary | None


class CompareItem(BaseModel):
    simulation_id: int
    scenario: str = Field(min_length=1, max_length=20)


class CompareRequest(BaseModel):
    items: list[CompareItem] = Field(min_length=2, max_length=6)


class CompareEntry(BaseModel):
    label: str
    simulation_id: int
    simulation_name: str
    result: SimulationResult


class CompareResponse(BaseModel):
    items: list[CompareEntry]
    # Each later item compared against the first item (b - a)
    comparisons: list[ComparisonResult]
