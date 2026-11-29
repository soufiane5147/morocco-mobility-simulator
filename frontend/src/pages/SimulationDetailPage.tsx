import { GitCompare, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import ErrorMessage from "../components/ErrorMessage";
import PageHeader from "../components/PageHeader";
import ResultsView from "../components/ResultsView";
import Spinner from "../components/Spinner";
import { simulationsApi } from "../services/endpoints";
import type { SimulationDetail } from "../types";
import { getErrorMessage } from "../utils/errors";
import { formatDate, formatNumber } from "../utils/format";
import { FIELD_GROUPS } from "../utils/paramFields";

export default function SimulationDetailPage() {
  const { id } = useParams();
  const simId = Number(id);
  const navigate = useNavigate();

  const [sim, setSim] = useState<SimulationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!Number.isInteger(simId) || simId <= 0) {
      setError("Invalid simulation id.");
      setLoading(false);
      return;
    }
    let cancelled = false;
    simulationsApi
      .get(simId)
      .then((s) => {
        if (!cancelled) setSim(s);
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
  }, [simId]);

  const onDelete = async () => {
    if (!sim || !window.confirm(`Delete "${sim.name}"? This cannot be undone.`)) return;
    setDeleting(true);
    try {
      await simulationsApi.remove(sim.id);
      navigate("/history", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
      setDeleting(false);
    }
  };

  if (loading) return <Spinner />;
  if (!sim) {
    return (
      <>
        <PageHeader title="Simulation" />
        <ErrorMessage message={error ?? "Simulation not found."} />
        <Link to="/history" className="btn-secondary mt-4">Back to history</Link>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title={sim.name}
        subtitle={`${sim.city?.name ?? "No city"} · saved ${formatDate(sim.created_at)}`}
        actions={
          <>
            <Link to={`/compare?ids=${sim.id}`} className="btn-secondary">
              <GitCompare className="h-4 w-4" /> Compare scenarios
            </Link>
            <button className="btn-danger" onClick={onDelete} disabled={deleting}>
              <Trash2 className="h-4 w-4" /> {deleting ? "Deleting…" : "Delete"}
            </button>
          </>
        }
      />
      <ErrorMessage message={error} />
      {sim.description && <p className="mb-4 text-sm text-slate-600">{sim.description}</p>}

      <details className="card mb-6 text-sm">
        <summary className="cursor-pointer font-semibold text-navy-900">Assumptions used in this run</summary>
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FIELD_GROUPS.map((g) => (
            <div key={g.title}>
              <h3 className="mb-1 font-medium text-slate-800">{g.title}</h3>
              <dl className="space-y-1">
                {g.fields.map((f) => (
                  <div key={f.key} className="flex justify-between gap-3">
                    <dt className="text-slate-500">{f.label}</dt>
                    <dd className="whitespace-nowrap">
                      {formatNumber(sim.params[f.key], 3)} {f.unit}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-slate-500">
          Parameters are stored with the simulation, so this run can be reproduced exactly.
        </p>
      </details>

      <ResultsView results={sim.results} comparisons={sim.comparisons} shares={sim.scenario_shares} />
    </>
  );
}
