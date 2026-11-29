import pytest

from app.simulation import SimulationParams, run_all_comparisons, run_scenario_set

BASE = SimulationParams(n_buses=100, daily_km_per_bus=200, operating_days_per_year=300)


def test_s1_and_s2_hand_values():
    res = run_scenario_set(BASE)
    assert res["S1"].electric_buses == 30 and res["S1"].diesel_buses == 70
    assert res["S1"].co2_tonnes_per_year == pytest.approx(4502.4 + 1560.0)
    assert res["S2"].electric_buses == 70
    assert res["S2"].co2_tonnes_per_year == pytest.approx(1929.6 + 3640.0)
    assert res["S2"].investment_mad == pytest.approx(266_000_000)
    assert res["S2"].operating_cost_mad_per_year == pytest.approx(23_220_000)
    assert res["S0"].operating_cost_mad_per_year == pytest.approx(39_600_000)


def test_custom_scenario_and_comparisons():
    res = run_scenario_set(BASE, custom_share=0.5)
    assert set(res) == {"S0", "S1", "S2", "custom"}
    assert res["custom"].electric_buses == 50
    assert len(run_all_comparisons(res)) == 4


def test_share_override():
    res = run_scenario_set(BASE, shares={"S0": 0.0, "S1": 0.1, "S2": 0.2})
    assert res["S1"].electric_buses == 10 and res["S2"].electric_buses == 20
