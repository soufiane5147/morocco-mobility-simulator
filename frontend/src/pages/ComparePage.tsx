import { Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import ComparisonTable from "../components/ComparisonTable";
import ErrorMessage from "../components/ErrorMessage";
import InterpretationPanel from "../components/InterpretationPanel";
import PageHeader from "../components/PageHeader";
import ResultCharts from "../components/ResultCharts";
import ResultsTable, { type ResultColumn } from "../components/ResultsTable";
import Spinner from "../components/Spinner";
import { simulationsApi } from "../services/endpoints";
import type { CompareResponse, SimulationSummary } from "../types";
import { getErrorMessage } from "../utils/errors";

interface Row {
  simulation_id: number;
  scenario: string;
}

const MAX_ROWS = 6;

/** Preferred scenario if the simulation has it, otherwise its last one. */
function pickScenario(s: SimulationSummary, preferred: string): string {
  return s.scenarios.some((k) => k.scenario === preferred)
    ? preferred
    : (s.scenarios[s.scenarios.length - 1]?.scenario ?? "S0");
}

export default function ComparePage() {
  const [searchParams] = useSearchParams();
  const [sims, setSims] = useState<SimulationSummary[]>([]);
  const [rows, setRows] = useState<Row[]>([]);
  const [data, setData] = useState<{ response: CompareResponse; key: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [comparing, setComparing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const doCompare = async (r: Row[]) => {
    setError(null);
    setComparing(true);
    try {
      const response = await simulationsApi.compare(r);
      setData({ response, key: JSON.stringify(r) });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setComparing(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    simulationsApi
      .list(200, 0)
      .then((list) => {
        if (cancelled) return;
        setSims(list);

        const ids = (searchParams.get("ids") ?? "")
          .split(",")
          .map(Number)
          .filter((n) => Number.isInteger(n) && n > 0);
        const found = ids
          .map((i) => list.find((s) => s.id === i))
          .filter((s): s is SimulationSummary => s !== undefined)
          .slice(0, MAX_ROWS);

        let initial: Row[] = [];
        if (found.length === 1) {
          initial = [
            { simulation_id: found[0].id, scenario: pickScenario(found[0], "S0") },
            { simulation_id: found[0].id, scenario: pickScenario(found[0], "S2") },
          ];
        } else if (found.length > 1) {
          initial = found.map((s) => ({ simulation_id: s.id, scenario: pickScenario(s, "S2") }));
        } else if (list.length > 0) {
          initial = [
            { simulation_id: list[0].id, scenario: pickScenario(list[0], "S0") },
            { simulation_id: list[0].id, scenario: pickScenario(list[0], "S2") },
          ];
        }
        setRows(initial);
        if (initial.length >= 2) void doCompare(initial);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateRow = (index: number, patch: Partial<Row>) =>
    setRows((rs) => rs.map((r, i) => (i === index ? { ...r, ...patch } : r)));

  const changeSimulation = (index: number, simulationId: number) => {
    const sim = sims.find((s) => s.id === simulationId);
    if (!sim) return;
    updateRow(index, { simulation_id: simulationId, scenario: pickScenario(sim, rows[index].scenario) });
  };

  const addRow = () => {
    const last = rows[rows.length - 1] ?? (sims[0] ? { simulation_id: sims[0].id, scenario: "S0" } : null);
    if (last) setRows((rs) => [...rs, { ...last }]);
  };

  if (loading) return <Spinner />;

  if (sims.length === 0) {
    return (
      <>
        <PageHeader title="Compare scenarios" />
        <ErrorMessage message={error} />
        <div className="card py-12 text-center">
          <p className="text-lg font-medium text-navy-900">Nothing to compare yet</p>
          <p className="mt-1 text-sm text-slate-500">Save at least one simulation first.</p>
          <Link to="/simulations/new" className="btn-primary mt-5">Create a simulation</Link>
        </div>
      </>
    );
  }

  const columns: ResultColumn[] =
    data?.response.items.map((e, i) => ({
      key: `e${i}`,
      label: `#${e.simulation_id} ${e.result.scenario}`,
      sub: e.simulation_name,
      result: e.result,
    })) ?? [];

  const periods = new Set(columns.map((c) => c.result.period_years));
  const stale = data !== null && data.key !== JSON.stringify(rows);

  return (
    <>
      <PageHeader
        title="Compare scenarios"
        subtitle="Pick 2 to 6 scenarios, from the same or different simulations. Each is compared with the first."
      />

      <section className="card mb-6">
        <div className="space-y-3">
          {rows.map((row, i) => {
            const sim = sims.find((s) => s.id === row.simulation_id);
            return (
              <div key={i} className="flex flex-wrap items-center gap-3">
                <span className="w-6 text-sm font-medium text-slate-400">{i + 1}.</span>
                <select
                  className="input max-w-xs"
                  aria-label={`Simulation for row ${i + 1}`}
                  value={row.simulation_id}
                  onChange={(e) => changeSimulation(i, Number(e.target.value))}
                >
                  {sims.map((s) => (
                    <option key={s.id} value={s.id}>
                      #{s.id} {s.name}
                    </option>
                  ))}
                </select>
                <select
                  className="input w-32"
                  aria-label={`Scenario for row ${i + 1}`}
                  value={row.scenario}
                  onChange={(e) => updateRow(i, { scenario: e.target.value })}
                >
                  {(sim?.scenarios ?? []).map((k) => (
                    <option key={k.scenario} value={k.scenario}>{k.scenario}</option>
                  ))}
                </select>
                {rows.length > 2 && (
                  <button
                    className="text-slate-400 hover:text-red-600"
                    aria-label={`Remove row ${i + 1}`}
                    onClick={() => setRows((rs) => rs.filter((_, j) => j !== i))}
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button className="btn-primary" disabled={rows.length < 2 || comparing} onClick={() => doCompare(rows)}>
            {comparing ? "Comparing…" : "Compare"}
          </button>
          {rows.length < MAX_ROWS && (
            <button className="btn-secondary" onClick={addRow}>
              <Plus className="h-4 w-4" /> Add scenario
            </button>
          )}
        </div>
      </section>

      <ErrorMessage message={error} />

      {data && (
        <div className="space-y-6">
          {stale && (
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
              Your selection changed. Press Compare to refresh the results below.
            </p>
          )}
          {periods.size > 1 && (
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
              These simulations use different periods, so the totals over the period are not directly
              comparable. Annual figures are.
            </p>
          )}

          <section className="card">
            <h2 className="mb-3 text-base font-semibold text-navy-900">Side by side</h2>
            <ResultsTable columns={columns} />
          </section>

          <ResultCharts columns={columns} />

          <section className="card">
            <h2 className="mb-3 text-base font-semibold text-navy-900">Differences versus the first selection</h2>
            <ComparisonTable comparisons={data.response.comparisons} />
            <ul className="mt-3 space-y-0.5 text-xs text-slate-500">
              {data.response.items.map((e) => (
                <li key={e.label}>{e.label}</li>
              ))}
            </ul>
          </section>

          <InterpretationPanel
            comparisons={data.response.comparisons}
            periodYears={data.response.items[0].result.period_years}
          />
        </div>
      )}
    </>
  );
}
