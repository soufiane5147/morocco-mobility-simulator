export type DataStatus = "official" | "estimate" | "demo" | "user";

// ---------- Auth ----------
export interface User {
  id: number;
  email: string;
  full_name: string;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

// ---------- Geo ----------
export interface Region {
  id: number;
  code: string;
  name: string;
}

export interface City {
  id: number;
  slug: string;
  name: string;
  region: Region;
  latitude: number;
  longitude: number;
  coordinates_status: DataStatus;
  population: number | null;
  population_status: DataStatus;
  baseline_buses: number | null;
  baseline_daily_km_per_bus: number | null;
  transport_status: DataStatus;
  source: string;
  notes: string;
}

// ---------- Simulation ----------
export interface SimulationParams {
  n_buses: number;
  electric_share: number;
  daily_km_per_bus: number;
  operating_days_per_year: number;
  diesel_l_per_100km: number;
  ev_kwh_per_km: number;
  charging_efficiency: number;
  electricity_price_mad_per_kwh: number;
  diesel_price_mad_per_litre: number;
  ev_bus_price_mad: number;
  charger_cost_mad: number;
  buses_per_charger: number;
  diesel_maintenance_mad_per_km: number;
  ev_maintenance_mad_per_km: number;
  diesel_co2_kg_per_litre: number;
  grid_co2_kg_per_kwh: number;
  period_years: number;
}

export interface SimulationResult {
  scenario: string;
  electric_buses: number;
  diesel_buses: number;
  charging_points: number;
  annual_km: number;
  fuel_litres_per_year: number;
  fuel_energy_kwh_per_year: number;
  electricity_kwh_per_year: number;
  total_energy_kwh_per_year: number;
  energy_cost_mad_per_year: number;
  maintenance_cost_mad_per_year: number;
  operating_cost_mad_per_year: number;
  investment_mad: number;
  co2_tonnes_per_year: number;
  total_cost_mad_over_period: number;
  total_co2_tonnes_over_period: number;
  period_years: number;
}

export interface ComparisonResult {
  a: string;
  b: string;
  energy_diff_kwh_per_year: number;
  energy_diff_pct: number;
  operating_cost_diff_mad_per_year: number;
  total_cost_diff_mad_over_period: number;
  investment_diff_mad: number;
  co2_diff_tonnes_per_year: number;
  co2_reduction_pct: number;
  payback_years: number | null;
}

export interface SimulationInput {
  params: SimulationParams;
  scenario_shares?: Record<string, number> | null;
  custom_electric_share?: number | null;
}

export interface SimulationCreate extends SimulationInput {
  name: string;
  description?: string;
  city_id?: number | null;
}

export interface CityRef {
  id: number;
  slug: string;
  name: string;
}

export interface ScenarioKpi {
  scenario: string;
  electric_buses: number;
  total_buses: number;
  electrification_rate: number;
  total_energy_kwh_per_year: number;
  operating_cost_mad_per_year: number;
  investment_mad: number;
  co2_tonnes_per_year: number;
}

export interface SimulationSummary {
  id: number;
  name: string;
  description: string;
  city: CityRef | null;
  created_at: string;
  scenarios: ScenarioKpi[];
}

export interface SimulationDetail extends SimulationSummary {
  params: SimulationParams;
  scenario_shares: Record<string, number>;
  results: Record<string, SimulationResult>;
  comparisons: ComparisonResult[];
}

export interface RunResponse {
  scenario_shares: Record<string, number>;
  results: Record<string, SimulationResult>;
  comparisons: ComparisonResult[];
}

export interface StatsOut {
  total_simulations: number;
  latest: SimulationSummary | null;
}

export interface CompareItem {
  simulation_id: number;
  scenario: string;
}

export interface CompareEntry {
  label: string;
  simulation_id: number;
  simulation_name: string;
  result: SimulationResult;
}

export interface CompareResponse {
  items: CompareEntry[];
  comparisons: ComparisonResult[];
}
