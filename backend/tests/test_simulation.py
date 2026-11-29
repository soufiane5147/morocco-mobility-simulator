import pytest
from pydantic import ValidationError

from app.simulation import (
    SimulationParams, compare, run_all_comparisons, run_all_scenarios, run_simulation,
)

BASE = SimulationParams(n_buses=100, daily_km_per_bus=200, operating_days_per_year=300)


def test_s0_all_diesel():
    r = run_simulation(BASE, "S0")
    assert r.electric_buses == 0 and r.charging_points == 0
    assert r.fuel_litres_per_year == pytest.approx(2_400_000)        # 6e6 km * 40/100
    assert r.electricity_kwh_per_year == 0
    assert r.co2_tonnes_per_year == pytest.approx(6432.0)            # 2.4e6 * 2.68 / 1000
    assert r.energy_cost_mad_per_year == pytest.approx(28_800_000)   # 2.4e6 * 12
    assert r.investment_mad == 0


def test_half_electric_hand_calculation():
    r = run_simulation(BASE.model_copy(update={"electric_share": 0.5}), "S1")
    assert r.electric_buses == 50 and r.diesel_buses == 50
    assert r.fuel_litres_per_year == pytest.approx(1_200_000)
    assert r.electricity_kwh_per_year == pytest.approx(4_000_000)    # 3e6 km * 1.2 / 0.9
    assert r.co2_tonnes_per_year == pytest.approx(3216 + 2600)       # 3216 diesel + 4e6*0.65/1000
    assert r.charging_points == 25
    assert r.investment_mad == pytest.approx(50 * 3_500_000 + 25 * 600_000)


def test_scenario_ordering():
    res = run_all_scenarios(BASE)
    assert res["S0"].co2_tonnes_per_year > res["S1"].co2_tonnes_per_year > res["S2"].co2_tonnes_per_year
    assert res["S0"].investment_mad < res["S1"].investment_mad < res["S2"].investment_mad
    # EVs are more energy-efficient end to end
    assert res["S2"].total_energy_kwh_per_year < res["S0"].total_energy_kwh_per_year


def test_comparison_signs_and_payback():
    res = run_all_scenarios(BASE)
    c = compare(res["S0"], res["S2"])
    assert c.co2_reduction_pct > 0
    assert c.investment_diff_mad > 0
    assert c.operating_cost_diff_mad_per_year < 0
    assert c.payback_years is not None and c.payback_years > 0
    assert len(run_all_comparisons(res)) == 3


def test_same_scenario_comparison_is_zero():
    r = run_simulation(BASE, "S0")
    c = compare(r, r)
    assert c.co2_reduction_pct == 0 and c.payback_years is None


def test_validation_rejects_bad_input():
    with pytest.raises(ValidationError):
        SimulationParams(electric_share=1.5)
    with pytest.raises(ValidationError):
        SimulationParams(n_buses=0)
