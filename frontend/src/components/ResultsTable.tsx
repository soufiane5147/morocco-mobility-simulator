import type { SimulationResult } from "../types";
import { formatEnergy, formatMad, formatNumber, formatTonnes } from "../utils/format";

export interface ResultColumn {
  key: string;
  label: string;
  sub?: string;
  result: SimulationResult;
}

interface RowDef {
  label: string;
  get: (r: SimulationResult) => string;
  strong?: boolean;
}

const ROWS: RowDef[] = [
  { label: "Electric / total buses", get: (r) => `${formatNumber(r.electric_buses)} / ${formatNumber(r.electric_buses + r.diesel_buses)}` },
  { label: "Charging points", get: (r) => formatNumber(r.charging_points) },
  { label: "Annual distance", get: (r) => `${formatNumber(r.annual_km)} km` },
  { label: "Electricity from the grid (per year)", get: (r) => formatEnergy(r.electricity_kwh_per_year) },
  { label: "Diesel consumed (per year)", get: (r) => `${formatNumber(r.fuel_litres_per_year)} L` },
  { label: "Fuel energy content (per year)", get: (r) => formatEnergy(r.fuel_energy_kwh_per_year) },
  { label: "Total energy (per year)", get: (r) => formatEnergy(r.total_energy_kwh_per_year), strong: true },
  { label: "Energy cost (per year)", get: (r) => formatMad(r.energy_cost_mad_per_year) },
  { label: "Maintenance cost (per year)", get: (r) => formatMad(r.maintenance_cost_mad_per_year) },
  { label: "Operating cost (per year)", get: (r) => formatMad(r.operating_cost_mad_per_year), strong: true },
  { label: "Initial investment (one-time)", get: (r) => formatMad(r.investment_mad), strong: true },
  { label: "CO₂ emissions (per year)", get: (r) => formatTonnes(r.co2_tonnes_per_year), strong: true },
  { label: "Simulation period", get: (r) => `${r.period_years} years` },
  { label: "Total cost over the period", get: (r) => formatMad(r.total_cost_mad_over_period) },
  { label: "Total CO₂ over the period", get: (r) => formatTonnes(r.total_co2_tonnes_over_period) },
];

export default function ResultsTable({ columns }: { columns: ResultColumn[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[480px] text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-left">
            <th className="py-2 pr-4 font-medium text-slate-500">Indicator</th>
            {columns.map((c) => (
              <th key={c.key} className="px-3 py-2 text-right align-bottom">
                <div className="font-semibold text-navy-900">{c.label}</div>
                {c.sub && <div className="text-xs font-normal text-slate-500">{c.sub}</div>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => (
            <tr key={row.label} className="border-b border-slate-100">
              <td className={`py-2 pr-4 ${row.strong ? "font-medium text-slate-800" : "text-slate-600"}`}>
                {row.label}
              </td>
              {columns.map((c) => (
                <td key={c.key} className={`px-3 py-2 text-right ${row.strong ? "font-semibold text-navy-900" : ""}`}>
                  {row.get(c.result)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
