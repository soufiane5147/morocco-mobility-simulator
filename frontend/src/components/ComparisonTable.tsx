import type { ComparisonResult } from "../types";
import { formatEnergy, formatMad, formatNumber, formatSignedPercent, formatTonnes } from "../utils/format";

const signed = (v: number, fmt: (x: number) => string): string => (v > 0 ? `+${fmt(v)}` : fmt(v));

export default function ComparisonTable({ comparisons }: { comparisons: ComparisonResult[] }) {
  if (comparisons.length === 0) return null;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[860px] text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-left text-slate-500">
            <th className="py-2 pr-4 font-medium">Comparison (second vs first)</th>
            <th className="px-3 py-2 text-right font-medium">Energy Δ / year</th>
            <th className="px-3 py-2 text-right font-medium">Operating cost Δ / year</th>
            <th className="px-3 py-2 text-right font-medium">Investment Δ</th>
            <th className="px-3 py-2 text-right font-medium">Total cost Δ (period)</th>
            <th className="px-3 py-2 text-right font-medium">CO₂ Δ / year</th>
            <th className="px-3 py-2 text-right font-medium">CO₂ reduction</th>
            <th className="px-3 py-2 text-right font-medium">Payback</th>
          </tr>
        </thead>
        <tbody>
          {comparisons.map((c) => (
            <tr key={`${c.a}|${c.b}`} className="border-b border-slate-100">
              <td className="py-2 pr-4 font-medium text-navy-900">
                {c.b} <span className="font-normal text-slate-400">vs</span> {c.a}
              </td>
              <td className="px-3 py-2 text-right">
                {signed(c.energy_diff_kwh_per_year, formatEnergy)}
                <div className="text-xs text-slate-500">{formatSignedPercent(c.energy_diff_pct)}</div>
              </td>
              <td className="px-3 py-2 text-right">{signed(c.operating_cost_diff_mad_per_year, formatMad)}</td>
              <td className="px-3 py-2 text-right">{signed(c.investment_diff_mad, formatMad)}</td>
              <td className="px-3 py-2 text-right">{signed(c.total_cost_diff_mad_over_period, formatMad)}</td>
              <td className="px-3 py-2 text-right">{signed(c.co2_diff_tonnes_per_year, formatTonnes)}</td>
              <td
                className={`px-3 py-2 text-right font-medium ${
                  c.co2_reduction_pct > 0 ? "text-emerald-700" : c.co2_reduction_pct < 0 ? "text-red-700" : ""
                }`}
              >
                {formatSignedPercent(c.co2_reduction_pct)}
              </td>
              <td className="px-3 py-2 text-right">
                {c.payback_years !== null ? `${formatNumber(c.payback_years, 1)} years` : "n/a"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-slate-500">
        Δ = second minus first. A negative CO₂ Δ and a positive CO₂ reduction both mean lower emissions.
        Payback is simple and undiscounted; n/a means the second option is not cheaper to operate or needs no
        extra investment.
      </p>
    </div>
  );
}
