import type { ComparisonResult } from "../types";
import { formatEnergy, formatMad, formatNumber, formatPercent, formatTonnes } from "./format";

export interface Interpretation {
  title: string;
  points: string[];
}

/** Plain-language reading of one comparison (b relative to a). Reports increases as well as reductions. */
export function interpret(c: ComparisonResult, periodYears: number): Interpretation {
  const points: string[] = [];

  // CO2
  const co2Abs = formatTonnes(Math.abs(c.co2_diff_tonnes_per_year));
  if (c.co2_reduction_pct > 0.05) {
    points.push(
      `Emissions fall by ${formatPercent(c.co2_reduction_pct)} (${co2Abs} per year), based on the emission factors you set.`,
    );
  } else if (c.co2_reduction_pct < -0.05) {
    points.push(
      `Emissions rise by ${formatPercent(-c.co2_reduction_pct)} (${co2Abs} per year) with these emission factors.`,
    );
  } else {
    points.push("Emissions are essentially unchanged.");
  }

  // Energy
  const energyAbs = formatEnergy(Math.abs(c.energy_diff_kwh_per_year));
  if (Math.abs(c.energy_diff_pct) < 0.05) {
    points.push("Total energy use (fuel plus grid electricity) is essentially unchanged.");
  } else {
    points.push(
      `Total energy use (fuel plus grid electricity) is ${formatPercent(Math.abs(c.energy_diff_pct))} ${
        c.energy_diff_kwh_per_year < 0 ? "lower" : "higher"
      } (${energyAbs} per year).`,
    );
  }

  // Costs
  const opexAbs = formatMad(Math.abs(c.operating_cost_diff_mad_per_year));
  points.push(
    c.operating_cost_diff_mad_per_year < 0
      ? `Operating cost is ${opexAbs} lower per year.`
      : c.operating_cost_diff_mad_per_year > 0
        ? `Operating cost is ${opexAbs} higher per year.`
        : "Operating cost is unchanged.",
  );

  if (c.investment_diff_mad !== 0) {
    points.push(
      `Initial investment is ${formatMad(Math.abs(c.investment_diff_mad))} ${
        c.investment_diff_mad > 0 ? "higher" : "lower"
      } (one-time).`,
    );
  }

  const totalAbs = formatMad(Math.abs(c.total_cost_diff_mad_over_period));
  points.push(
    c.total_cost_diff_mad_over_period < 0
      ? `Over ${periodYears} years the total cost (investment plus operating) is ${totalAbs} lower.`
      : c.total_cost_diff_mad_over_period > 0
        ? `Over ${periodYears} years the total cost (investment plus operating) is ${totalAbs} higher.`
        : `Over ${periodYears} years the total cost is the same.`,
  );

  // Payback
  if (c.payback_years !== null) {
    points.push(
      `Simple payback of the extra investment: ${formatNumber(c.payback_years, 1)} years (undiscounted)${
        c.payback_years > periodYears
          ? `, which is longer than the ${periodYears}-year period.`
          : `, within the ${periodYears}-year period.`
      }`,
    );
  } else if (c.investment_diff_mad > 0) {
    points.push("The extra investment is not recovered through lower operating costs under these inputs.");
  }

  return { title: `${c.b} compared with ${c.a}`, points };
}
