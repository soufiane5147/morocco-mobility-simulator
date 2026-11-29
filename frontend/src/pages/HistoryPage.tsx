import { GitCompare, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import ErrorMessage from "../components/ErrorMessage";
import PageHeader from "../components/PageHeader";
import Spinner from "../components/Spinner";
import { simulationsApi } from "../services/endpoints";
import type { SimulationSummary } from "../types";
import { getErrorMessage } from "../utils/errors";
import { formatDate, formatMad, formatPercent, formatSignedPercent } from "../utils/format";

const MAX_COMPARE = 6;

function s2Metrics(s: SimulationSummary) {
  const s0 = s.scenarios.find((x) => x.scenario === "S0");
  const s2 = s.scenarios.find((x) => x.scenario === "S2");
  if (!s0 || !s2) return null;
  const co2Change =
    s0.co2_tonnes_per_year > 0
      ? ((s2.co2_tonnes_per_year - s0.co2_tonnes_per_year) / s0.co2_tonnes_per_year) * 100
      : 0;
  return { rate: s2.electrification_rate * 100, co2Change, investment: s2.investment_mad };
}

export default function HistoryPage() {
  const [items, setItems] = useState<SimulationSummary[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    simulationsApi
      .list(200, 0)
      .then((list) => {
        if (!cancelled) setItems(list);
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

  const toggle = (id: number) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length >= MAX_COMPARE ? s : [...s, id]));

  const remove = async (s: SimulationSummary) => {
    if (!window.confirm(`Delete "${s.name}"? This cannot be undone.`)) return;
    try {
      await simulationsApi.remove(s.id);
      setItems((it) => it.filter((x) => x.id !== s.id));
      setSelected((sel) => sel.filter((x) => x !== s.id));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <Spinner />;

  return (
    <>
      <PageHeader
        title="Simulation history"
        subtitle="Your saved simulations. Select up to 6 to compare them."
        actions={
          selected.length > 0 ? (
            <Link to={`/compare?ids=${selected.join(",")}`} className="btn-primary">
              <GitCompare className="h-4 w-4" /> Compare selected ({selected.length})
            </Link>
          ) : (
            <Link to="/simulations/new" className="btn-primary">New simulation</Link>
          )
        }
      />
      <ErrorMessage message={error} />

      {items.length === 0 && !error ? (
        <div className="card py-12 text-center">
          <p className="text-lg font-medium text-navy-900">No saved simulation yet</p>
          <p className="mt-1 text-sm text-slate-500">Run a simulation and press Save to keep it here.</p>
          <Link to="/simulations/new" className="btn-primary mt-5">Create a simulation</Link>
        </div>
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="w-10 px-4 py-3" aria-label="Select" />
                <th className="px-3 py-3 font-medium">Name</th>
                <th className="px-3 py-3 font-medium">City</th>
                <th className="px-3 py-3 font-medium">Saved</th>
                <th className="px-3 py-3 text-right font-medium">S2 electrification</th>
                <th className="px-3 py-3 text-right font-medium">S2 CO₂ vs S0</th>
                <th className="px-3 py-3 text-right font-medium">S2 investment</th>
                <th className="px-3 py-3" />
              </tr>
            </thead>
            <tbody>
              {items.map((s) => {
                const m = s2Metrics(s);
                const checked = selected.includes(s.id);
                return (
                  <tr key={s.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={!checked && selected.length >= MAX_COMPARE}
                        onChange={() => toggle(s.id)}
                        aria-label={`Select ${s.name}`}
                      />
                    </td>
                    <td className="px-3 py-3">
                      <Link to={`/simulations/${s.id}`} className="font-medium text-navy-900 hover:text-brand-600">
                        {s.name}
                      </Link>
                    </td>
                    <td className="px-3 py-3 text-slate-600">{s.city?.name ?? "n/a"}</td>
                    <td className="px-3 py-3 text-slate-600">{formatDate(s.created_at)}</td>
                    <td className="px-3 py-3 text-right">{m ? formatPercent(m.rate) : "n/a"}</td>
                    <td className="px-3 py-3 text-right">{m ? formatSignedPercent(m.co2Change) : "n/a"}</td>
                    <td className="px-3 py-3 text-right">{m ? formatMad(m.investment) : "n/a"}</td>
                    <td className="px-3 py-3 text-right">
                      <Link to={`/simulations/${s.id}`} className="mr-3 text-brand-600 hover:underline">Open</Link>
                      <button
                        onClick={() => remove(s)}
                        className="inline-flex items-center gap-1 text-red-600 hover:underline"
                        aria-label={`Delete ${s.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
