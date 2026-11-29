import type { SimulationParams } from "../types";

export const DEFAULT_PARAMS: SimulationParams = {
  n_buses: 100,
  electric_share: 0,
  daily_km_per_bus: 200,
  operating_days_per_year: 330,
  diesel_l_per_100km: 40,
  ev_kwh_per_km: 1.2,
  charging_efficiency: 0.9,
  electricity_price_mad_per_kwh: 1.2,
  diesel_price_mad_per_litre: 12,
  ev_bus_price_mad: 3_500_000,
  charger_cost_mad: 600_000,
  buses_per_charger: 2,
  diesel_maintenance_mad_per_km: 1.8,
  ev_maintenance_mad_per_km: 1.1,
  diesel_co2_kg_per_litre: 2.68,
  grid_co2_kg_per_kwh: 0.65,
  period_years: 10,
};

/** electric_share is set per scenario, so it is not an editable field. */
export type NumericParamKey = Exclude<keyof SimulationParams, "electric_share">;

export interface FieldDef {
  key: NumericParamKey;
  label: string;
  unit: string;
  min: number;
  minExclusive?: boolean;
  max?: number;
  integer?: boolean;
  hint?: string;
}

export interface FieldGroup {
  title: string;
  description: string;
  fields: FieldDef[];
}

export const FIELD_GROUPS: FieldGroup[] = [
  {
    title: "Fleet",
    description: "Size and activity of the bus fleet.",
    fields: [
      { key: "n_buses", label: "Number of buses", unit: "buses", min: 1, max: 100000, integer: true },
      { key: "daily_km_per_bus", label: "Average daily distance per bus", unit: "km/day", min: 0, minExclusive: true, max: 1000 },
      { key: "operating_days_per_year", label: "Operating days per year", unit: "days", min: 1, max: 366, integer: true },
    ],
  },
  {
    title: "Energy efficiency",
    description: "How much energy a bus uses per kilometre.",
    fields: [
      { key: "diesel_l_per_100km", label: "Diesel bus consumption", unit: "L/100 km", min: 0, minExclusive: true },
      {
        key: "ev_kwh_per_km",
        label: "Electric bus consumption",
        unit: "kWh/km",
        min: 0,
        minExclusive: true,
        hint: "Energy into the battery per km. Charging losses are added through the efficiency below.",
      },
      {
        key: "charging_efficiency",
        label: "Charging efficiency",
        unit: "0 to 1",
        min: 0,
        minExclusive: true,
        max: 1,
        hint: "Share of grid energy that reaches the battery.",
      },
    ],
  },
  {
    title: "Energy prices",
    description: "Used for the annual energy cost.",
    fields: [
      { key: "electricity_price_mad_per_kwh", label: "Electricity price", unit: "MAD/kWh", min: 0 },
      { key: "diesel_price_mad_per_litre", label: "Diesel price", unit: "MAD/L", min: 0 },
    ],
  },
  {
    title: "Investment (one-time)",
    description: "Incremental cost versus keeping every bus diesel. Diesel buses add no investment.",
    fields: [
      { key: "ev_bus_price_mad", label: "Electric bus purchase price", unit: "MAD/bus", min: 0 },
      { key: "charger_cost_mad", label: "Charging infrastructure cost", unit: "MAD/charging point", min: 0 },
      { key: "buses_per_charger", label: "Electric buses per charging point", unit: "buses", min: 0, minExclusive: true },
    ],
  },
  {
    title: "Maintenance (annual)",
    description: "Maintenance cost per kilometre driven.",
    fields: [
      { key: "diesel_maintenance_mad_per_km", label: "Diesel bus maintenance", unit: "MAD/km", min: 0 },
      { key: "ev_maintenance_mad_per_km", label: "Electric bus maintenance", unit: "MAD/km", min: 0 },
    ],
  },
  {
    title: "CO₂ emission factors",
    description: "Simplified: diesel combustion plus grid average for electricity.",
    fields: [
      { key: "diesel_co2_kg_per_litre", label: "Diesel emission factor", unit: "kg CO₂/L", min: 0 },
      {
        key: "grid_co2_kg_per_kwh",
        label: "Grid emission factor",
        unit: "kg CO₂/kWh",
        min: 0,
        hint: "The most sensitive and uncertain CO₂ input. Demo value: replace it with a sourced figure.",
      },
    ],
  },
  {
    title: "Horizon",
    description: "Length of the period used for total cost and total emissions.",
    fields: [{ key: "period_years", label: "Simulation period", unit: "years", min: 1, max: 40, integer: true }],
  },
];

/** Mirrors the backend validation so users get immediate, readable errors. */
export function validateParams(p: SimulationParams): string[] {
  const errors: string[] = [];
  for (const group of FIELD_GROUPS) {
    for (const f of group.fields) {
      const v = p[f.key];
      if (!Number.isFinite(v)) {
        errors.push(`${f.label}: enter a number.`);
        continue;
      }
      if (f.integer && !Number.isInteger(v)) errors.push(`${f.label}: must be a whole number.`);
      if (v < f.min || (f.minExclusive && v === f.min)) {
        errors.push(`${f.label}: must be ${f.minExclusive ? "greater than" : "at least"} ${f.min}.`);
      }
      if (f.max !== undefined && v > f.max) errors.push(`${f.label}: must be at most ${f.max}.`);
    }
  }
  return errors;
}
