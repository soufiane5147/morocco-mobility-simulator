import type { ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatNumber } from "../utils/format";
import type { ResultColumn } from "./ResultsTable";

export const COLORS = ["#64748b", "#0f766e", "#0b1f3a", "#d97706", "#7c3aed", "#db2777"];

function ChartCard({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <section className="card">
      <h3 className="text-base font-semibold text-navy-900">{title}</h3>
      <p className="mb-3 text-xs text-slate-500">{subtitle}</p>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          {children as React.ReactElement}
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export default function ResultCharts({ columns }: { columns: ResultColumn[] }) {
  const bars = columns.map((c, i) => ({
    name: c.label,
    color: COLORS[i % COLORS.length],
    co2: c.result.co2_tonnes_per_year,
    electricity: c.result.electricity_kwh_per_year / 1e6,
    fuel: c.result.fuel_energy_kwh_per_year / 1e6,
    energyCost: c.result.energy_cost_mad_per_year / 1e6,
    maintenance: c.result.maintenance_cost_mad_per_year / 1e6,
    investment: c.result.investment_mad / 1e6,
  }));

  const maxYears = Math.max(...columns.map((c) => c.result.period_years));
  const cumulative = Array.from({ length: maxYears + 1 }, (_, year) => {
    const row: Record<string, number | undefined> = { year };
    for (const c of columns) {
      row[c.key] =
        year <= c.result.period_years
          ? (c.result.investment_mad + c.result.operating_cost_mad_per_year * year) / 1e6
          : undefined;
    }
    return row;
  });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <ChartCard title="CO₂ emissions" subtitle="Tonnes CO₂ per year">
        <BarChart data={bars}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip formatter={(v) => `${formatNumber(Number(v))} t CO₂/year`} />
          <Bar dataKey="co2" name="CO₂ (t/year)" radius={[4, 4, 0, 0]}>
            {bars.map((d, i) => (
              <Cell key={i} fill={d.color} />
            ))}
          </Bar>
        </BarChart>
      </ChartCard>

      <ChartCard title="Energy consumption" subtitle="GWh per year, fuel energy content plus grid electricity">
        <BarChart data={bars}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip formatter={(v) => `${formatNumber(Number(v), 2)} GWh/year`} />
          <Legend />
          <Bar dataKey="fuel" name="Diesel (GWh/year)" stackId="e" fill="#d97706" />
          <Bar dataKey="electricity" name="Electricity (GWh/year)" stackId="e" fill="#0f766e" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ChartCard>

      <ChartCard title="Operating cost" subtitle="Million MAD per year, energy plus maintenance">
        <BarChart data={bars}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip formatter={(v) => `${formatNumber(Number(v), 2)} M MAD/year`} />
          <Legend />
          <Bar dataKey="energyCost" name="Energy (M MAD/year)" stackId="c" fill="#0b1f3a" />
          <Bar dataKey="maintenance" name="Maintenance (M MAD/year)" stackId="c" fill="#64748b" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ChartCard>

      <ChartCard title="Initial investment" subtitle="Million MAD, one-time, incremental versus all-diesel">
        <BarChart data={bars}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip formatter={(v) => `${formatNumber(Number(v), 1)} M MAD`} />
          <Bar dataKey="investment" name="Investment (M MAD)" radius={[4, 4, 0, 0]}>
            {bars.map((d, i) => (
              <Cell key={i} fill={d.color} />
            ))}
          </Bar>
        </BarChart>
      </ChartCard>

      <div className="lg:col-span-2">
        <ChartCard
          title="Cumulative cost over time"
          subtitle="Million MAD: investment at year 0 plus operating cost each year. Where lines cross, the extra investment has paid back."
        >
          <LineChart data={cumulative}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="year" />
            <YAxis />
            <Tooltip formatter={(v) => `${formatNumber(Number(v), 1)} M MAD`} labelFormatter={(y) => `Year ${y}`} />
            <Legend />
            {columns.map((c, i) => (
              <Line
                key={c.key}
                type="monotone"
                dataKey={c.key}
                name={c.label}
                stroke={COLORS[i % COLORS.length]}
                strokeWidth={2}
                dot={false}
                connectNulls={false}
              />
            ))}
          </LineChart>
        </ChartCard>
      </div>
    </div>
  );
}
