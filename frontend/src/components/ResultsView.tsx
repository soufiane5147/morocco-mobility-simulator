import type { ComparisonResult, SimulationResult } from "../types";
import { formatNumber } from "../utils/format";
import ComparisonTable from "./ComparisonTable";
import InterpretationPanel from "./InterpretationPanel";
import ResultCharts from "./ResultCharts";
import ResultsTable, { type ResultColumn } from "./ResultsTable";

const ORDER = ["S0", "S1", "S2", "custom"];
const DESCRIPTION: Record<string, string> = {
  S0: "Baseline",
  S1: "Moderate",
  S2: "Ambitious",
  custom: "Custom",
};

interface Props {
  results: Record<string, SimulationResult>;
  comparisons: ComparisonResult[];
  shares?: Record<string, number>;
}

export default function ResultsView({ results, comparisons, shares }: Props) {
  const columns: ResultColumn[] = ORDER.filter((k) => k in results).map((k) => ({
    key: k,
    label: k,
    sub: shares && k in shares ? `${DESCRIPTION[k]}, ${formatNumber(shares[k] * 100)} % electric` : DESCRIPTION[k],
    result: results[k],
  }));

  if (columns.length === 0) return null;
  const periodYears = columns[0].result.period_years;

  return (
    <div className="space-y-6">
      <section className="card">
        <h2 className="mb-3 text-base font-semibold text-navy-900">Summary by scenario</h2>
        <ResultsTable columns={columns} />
      </section>

      <ResultCharts columns={columns} />

      <section className="card">
        <h2 className="mb-3 text-base font-semibold text-navy-900">Scenario comparisons</h2>
        <ComparisonTable comparisons={comparisons} />
      </section>

      <InterpretationPanel comparisons={comparisons} periodYears={periodYears} />

      <details className="card text-sm text-slate-700">
        <summary className="cursor-pointer font-semibold text-navy-900">
          How these numbers are calculated, and their limits
        </summary>
        <ul className="mt-3 list-disc space-y-1 pl-5">
          <li>Electric buses = round(buses × electric share); the rest stay diesel.</li>
          <li>Annual distance = buses × daily km × operating days, computed separately for each bus type.</li>
          <li>Diesel (L/year) = diesel-bus km × L/100 km ÷ 100. Fuel energy = litres × 9.96 kWh/L.</li>
          <li>Grid electricity (kWh/year) = electric-bus km × kWh/km ÷ charging efficiency.</li>
          <li>Total energy = fuel energy content + grid electricity.</li>
          <li>Energy cost = litres × diesel price + kWh × electricity price.</li>
          <li>Operating cost (per year) = energy cost + maintenance (MAD/km × km, per bus type).</li>
          <li>
            Investment (one-time) = electric buses × bus price + ceil(electric buses ÷ buses per charger) ×
            charger cost. Incremental versus keeping every bus diesel.
          </li>
          <li>CO₂ (t/year) = (litres × diesel factor + grid kWh × grid factor) ÷ 1000.</li>
          <li>Total cost over the period = investment + operating cost × years.</li>
        </ul>
        <p className="mt-3 text-slate-600">
          <strong>Limits:</strong> no discounting, battery replacement, bus resale value, fleet renewal, price
          evolution or grid decarbonisation. Payback is simple and undiscounted. Defaults are demo values, so
          treat results as exploratory, not as forecasts.
        </p>
      </details>
    </div>
  );
}
