"""Transparent calculation engine.

Formulas (n = n_buses, s = electric_share, d = daily_km, D = days/year):

    n_ev        = round(n * s)                       n_diesel = n - n_ev
    annual_km_x = n_x * d * D                        (x in {ev, diesel})
    fuel_L      = annual_km_diesel * diesel_l_per_100km / 100
    elec_kWh    = annual_km_ev * ev_kwh_per_km / charging_efficiency
    energy_kWh  = fuel_L * 9.96 + elec_kWh
    energy_cost = fuel_L * diesel_price + elec_kWh * elec_price
    maintenance = annual_km_diesel * m_diesel + annual_km_ev * m_ev
    opex        = energy_cost + maintenance                    [MAD/year]
    chargers    = ceil(n_ev / buses_per_charger)
    investment  = n_ev * ev_bus_price + chargers * charger_cost [MAD, one-time]
    CO2         = (fuel_L * diesel_factor + elec_kWh * grid_factor) / 1000 [t/year]
    total_cost  = investment + opex * period_years

Limitations: no discounting, battery replacement, bus resale value,
fleet renewal, fuel/electricity price evolution or grid decarbonisation.
"""
import math

from .params import (
    DIESEL_KWH_PER_LITRE,
    ComparisonResult,
    SimulationParams,
    SimulationResult,
)


def run_simulation(params: SimulationParams, scenario: str = "custom") -> SimulationResult:
    p = params
    n_ev = round(p.n_buses * p.electric_share)
    n_diesel = p.n_buses - n_ev

    km_per_bus_year = p.daily_km_per_bus * p.operating_days_per_year
    km_ev = n_ev * km_per_bus_year
    km_diesel = n_diesel * km_per_bus_year

    fuel_l = km_diesel * p.diesel_l_per_100km / 100.0
    fuel_kwh = fuel_l * DIESEL_KWH_PER_LITRE
    elec_kwh = km_ev * p.ev_kwh_per_km / p.charging_efficiency

    energy_cost = fuel_l * p.diesel_price_mad_per_litre + elec_kwh * p.electricity_price_mad_per_kwh
    maintenance = km_diesel * p.diesel_maintenance_mad_per_km + km_ev * p.ev_maintenance_mad_per_km
    opex = energy_cost + maintenance

    chargers = math.ceil(n_ev / p.buses_per_charger) if n_ev > 0 else 0
    investment = n_ev * p.ev_bus_price_mad + chargers * p.charger_cost_mad

    co2_t = (fuel_l * p.diesel_co2_kg_per_litre + elec_kwh * p.grid_co2_kg_per_kwh) / 1000.0

    return SimulationResult(
        scenario=scenario,
        electric_buses=n_ev,
        diesel_buses=n_diesel,
        charging_points=chargers,
        annual_km=km_ev + km_diesel,
        fuel_litres_per_year=fuel_l,
        fuel_energy_kwh_per_year=fuel_kwh,
        electricity_kwh_per_year=elec_kwh,
        total_energy_kwh_per_year=fuel_kwh + elec_kwh,
        energy_cost_mad_per_year=energy_cost,
        maintenance_cost_mad_per_year=maintenance,
        operating_cost_mad_per_year=opex,
        investment_mad=investment,
        co2_tonnes_per_year=co2_t,
        total_cost_mad_over_period=investment + opex * p.period_years,
        total_co2_tonnes_over_period=co2_t * p.period_years,
        period_years=p.period_years,
    )


def _pct(delta: float, base: float) -> float:
    return 0.0 if base == 0 else delta / base * 100.0


def compare(a: SimulationResult, b: SimulationResult) -> ComparisonResult:
    opex_saving = a.operating_cost_mad_per_year - b.operating_cost_mad_per_year
    extra_invest = b.investment_mad - a.investment_mad
    payback = extra_invest / opex_saving if opex_saving > 0 and extra_invest > 0 else None
    co2_delta = b.co2_tonnes_per_year - a.co2_tonnes_per_year
    return ComparisonResult(
        a=a.scenario,
        b=b.scenario,
        energy_diff_kwh_per_year=b.total_energy_kwh_per_year - a.total_energy_kwh_per_year,
        energy_diff_pct=_pct(b.total_energy_kwh_per_year - a.total_energy_kwh_per_year, a.total_energy_kwh_per_year),
        operating_cost_diff_mad_per_year=b.operating_cost_mad_per_year - a.operating_cost_mad_per_year,
        total_cost_diff_mad_over_period=b.total_cost_mad_over_period - a.total_cost_mad_over_period,
        investment_diff_mad=extra_invest,
        co2_diff_tonnes_per_year=co2_delta,
        co2_reduction_pct=-_pct(co2_delta, a.co2_tonnes_per_year),
        payback_years=payback,
    )
