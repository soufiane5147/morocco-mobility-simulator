import { Cloud, Gauge, Layers, MapPin, Wallet, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import ErrorMessage from "../components/ErrorMessage";
import KpiCard from "../components/KpiCard";
import PageHeader from "../components/PageHeader";
import Spinner from "../components/Spinner";
import { useAuth } from "../hooks/useAuth";
import { simulationsApi } from "../services/endpoints";
import type { SimulationSummary, StatsOut } from "../types";
import { getErrorMessage } from "../utils/errors";
import {
  formatDate,
  formatEnergy,
  formatMad,
  formatNumber,
  formatPercent,
  formatSignedPercent,
  formatTonnes,
} from "../utils/format";

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<StatsOut | null>(null);
  const [recent, setRecent] = useState<SimulationSummary[]>([]);
  const [scenario, setScenario] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([simulationsApi.stats(), simulationsApi.list(5, 0)])
      .then(([s, r]) => {
        if (cancelled) return;
        setStats(s);
        setRecent(r);
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <Spinner />;

  const header = (
    <PageHeader
      title={`Hello, ${user?.full_name.split(" ")[0] ?? ""}`}
      subtitle="Overview of your latest simulation and recent activity."
      actions={
        <Link to="/simulations/new" className="btn-primary">
          New simulation
        </Link>
      }
    />
  );

  const latest = stats?.latest ?? null;

  if (error) {
    return (
      <>
        {header}
        <ErrorMessage message={error} />
      </>
    );
  }

  if (!latest) {
    return (
      <>
        {header}
        <div className="card py-12 text-center">
          <p className="text-lg font-medium text-navy-900">No simulation yet</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
            Create your first scenario set (S0 baseline, S1 moderate, S2 ambitious) to see KPIs and
            charts here.
          </p>
          <Link to="/simulations/new" className="btn-primary mt-5">
            Create a simulation
          </Link>
        </div>
      </>
    );
  }

  const s0 = latest.scenarios.find((s) => s.scenario === "S0");
  const kpi =
    latest.scenarios.find((s) => s.scenario === scenario) ??
    latest.scenarios.find((s) => s.scenario === "S1") ??
    latest.scenarios[0];

  const co2Reduction =
    s0 && kpi.scenario !== "S0" && s0.co2_tonnes_per_year > 0
      ? ((kpi.co2_tonnes_per_year - s0.co2_tonnes_per_year) / s0.co2_tonnes_per_year) * 100
      : null;

  const chartData = latest.scenarios.map((s) => ({
    scenario: s.scenario,
    co2: Math.round(s.co2_tonnes_per_year),
    opex: Number((s.operating_cost_mad_per_year / 1e6).toFixed(2)),
    investment: Number((s.investment_mad / 1e6).toFixed(2)),
  }));

  return (
    <>
      {header}

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="text-sm text-slate-500">
          Latest simulation: <strong className="text-navy-900">{latest.name}</strong>. Showing scenario:
        </span>
        {latest.scenarios.map((s) => (
          <button
            key={s.scenario}
            onClick={() => setScenario(s.scenario)}
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              s.scenario === kpi.scenario
                ? "bg-navy-900 text-white"
                : "bg-white text-slate-600 ring-1 ring-slate-300 hover:bg-slate-50"
            }`}
          >
            {s.scenario}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <KpiCard
          label="Total simulations"
          value={formatNumber(stats?.total_simulations ?? 0)}
          icon={Layers}
          hint="Saved in your account"
        />
        <KpiCard
          label="Selected city"
          value={latest.city?.name ?? "Not linked to a city"}
          icon={MapPin}
          hint="City of the latest simulation"
        />
        <KpiCard
          label="Electrification rate"
          value={formatPercent(kpi.electrification_rate * 100)}
          icon={Gauge}
          hint={`${kpi.scenario}: ${formatNumber(kpi.electric_buses)} of ${formatNumber(kpi.total_buses)} buses`}
        />
        <KpiCard
          label="Energy consumption"
          value={formatEnergy(kpi.total_energy_kwh_per_year)}
          icon={Zap}
          hint={`${kpi.scenario}, per year (fuel + electricity)`}
        />
        <KpiCard
          label="CO₂ emissions"
          value={formatTonnes(kpi.co2_tonnes_per_year)}
          icon={Cloud}
          tone={co2Reduction !== null && co2Reduction < 0 ? "good" : "default"}
          hint={
            co2Reduction !== null
              ? `${kpi.scenario}, per year, ${formatSignedPercent(co2Reduction)} vs S0`
              : `${kpi.scenario}, per year`
          }
        />
        <KpiCard
          label="Operating cost"
          value={formatMad(kpi.operating_cost_mad_per_year)}
          icon={Wallet}
          hint={`${kpi.scenario}, per year (energy + maintenance)`}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card">
          <h2 className="mb-1 text-base font-semibold text-navy-900">CO₂ emissions by scenario</h2>
          <p className="mb-3 text-xs text-slate-500">Tonnes CO₂ per year, latest simulation</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="scenario" />
                <YAxis />
                <Tooltip formatter={(v) => `${formatNumber(Number(v))} t CO₂/year`} />
                <Bar dataKey="co2" name="CO₂ (t/year)" fill="#0f766e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card">
          <h2 className="mb-1 text-base font-semibold text-navy-900">Operating cost vs investment</h2>
          <p className="mb-3 text-xs text-slate-500">
            Million MAD. Operating cost is per year; investment is one-time.
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="scenario" />
                <YAxis />
                <Tooltip formatter={(v) => `${formatNumber(Number(v), 1)} M MAD`} />
                <Legend />
                <Bar dataKey="opex" name="Operating cost (M MAD/year)" fill="#0b1f3a" radius={[4, 4, 0, 0]} />
                <Bar dataKey="investment" name="Investment (M MAD, one-time)" fill="#14b8a6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className="card mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-navy-900">Recent simulations</h2>
          <Link to="/history" className="text-sm font-medium text-brand-600 hover:underline">
            View all
          </Link>
        </div>
        <ul className="divide-y divide-slate-100">
          {recent.map((s) => (
            <li key={s.id}>
              <Link
                to={`/simulations/${s.id}`}
                className="flex items-center justify-between gap-3 py-3 text-sm hover:bg-slate-50"
              >
                <span>
                  <span className="font-medium text-navy-900">{s.name}</span>
                  <span className="ml-2 text-slate-500">{s.city?.name ?? "No city"}</span>
                </span>
                <span className="text-xs text-slate-400">{formatDate(s.created_at)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <p className="mt-4 text-xs text-slate-500">
        Figures come from your own saved simulations and their assumptions, which are demo or
        user-defined unless stated otherwise. They are not official statistics.
      </p>
    </>
  );
}
