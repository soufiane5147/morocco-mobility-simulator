"""Input and output models for the simulation engine.

All defaults are DEMO values: plausible orders of magnitude for an
exploratory model, NOT official Moroccan statistics. Users are expected
to override them. Units are given in every field name or description.
"""
from typing import Literal

from pydantic import BaseModel, Field

DataStatus = Literal["official", "estimate", "demo", "user"]

# Lower heating value of diesel, kWh per litre (standard engineering value).
DIESEL_KWH_PER_LITRE = 9.96


class SimulationParams(BaseModel):
    # Fleet
    n_buses: int = Field(100, ge=1, le=100_000, description="Total buses in fleet")
    electric_share: float = Field(0.0, ge=0.0, le=1.0, description="Share of fleet that is electric (0-1)")
    daily_km_per_bus: float = Field(200.0, gt=0, le=1000, description="km per bus per operating day")
    operating_days_per_year: int = Field(330, ge=1, le=366)

    # Energy efficiency
    diesel_l_per_100km: float = Field(40.0, gt=0, description="Diesel bus consumption, L/100 km")
    ev_kwh_per_km: float = Field(1.2, gt=0, description="Electric bus consumption at the wheel, kWh/km")
    charging_efficiency: float = Field(0.90, gt=0, le=1.0, description="Grid-to-battery efficiency (0-1)")

    # Prices
    electricity_price_mad_per_kwh: float = Field(1.2, ge=0)
    diesel_price_mad_per_litre: float = Field(12.0, ge=0)

    # Investment (one-time)
    ev_bus_price_mad: float = Field(3_500_000.0, ge=0)
    charger_cost_mad: float = Field(600_000.0, ge=0, description="Cost per charging point")
    buses_per_charger: float = Field(2.0, gt=0, description="Electric buses served by one charging point")

    # Maintenance (annual, per km)
    diesel_maintenance_mad_per_km: float = Field(1.8, ge=0)
    ev_maintenance_mad_per_km: float = Field(1.1, ge=0)

    # Emissions
    diesel_co2_kg_per_litre: float = Field(2.68, ge=0, description="Combustion factor")
    grid_co2_kg_per_kwh: float = Field(0.65, ge=0, description="Grid average factor; demo value, adjust")

    # Horizon
    period_years: int = Field(10, ge=1, le=40)


class SimulationResult(BaseModel):
    scenario: str
    electric_buses: int
    diesel_buses: int
    charging_points: int
    annual_km: float                       # km/year
    fuel_litres_per_year: float            # L/year
    fuel_energy_kwh_per_year: float        # kWh/year (diesel LHV)
    electricity_kwh_per_year: float        # kWh/year drawn from grid
    total_energy_kwh_per_year: float       # kWh/year (fuel + grid)
    energy_cost_mad_per_year: float        # MAD/year
    maintenance_cost_mad_per_year: float   # MAD/year
    operating_cost_mad_per_year: float     # energy + maintenance
    investment_mad: float                  # one-time, incremental vs all-diesel
    co2_tonnes_per_year: float             # tCO2/year
    total_cost_mad_over_period: float      # investment + opex * years
    total_co2_tonnes_over_period: float
    period_years: int


class ComparisonResult(BaseModel):
    """Difference of `b` relative to `a` (b - a). Percent values are relative to a."""
    a: str
    b: str
    energy_diff_kwh_per_year: float
    energy_diff_pct: float
    operating_cost_diff_mad_per_year: float
    total_cost_diff_mad_over_period: float
    investment_diff_mad: float
    co2_diff_tonnes_per_year: float
    co2_reduction_pct: float               # positive = b emits less than a
    payback_years: float | None            # None if b is not cheaper to operate
