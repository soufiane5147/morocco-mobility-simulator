import { Calculator, Save } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import ErrorMessage from "../components/ErrorMessage";
import NumberField from "../components/NumberField";
import PageHeader from "../components/PageHeader";
import ResultsView from "../components/ResultsView";
import Spinner from "../components/Spinner";
import { geoApi, simulationsApi } from "../services/endpoints";
import type { City, RunResponse, SimulationInput, SimulationParams } from "../types";
import { getErrorMessage } from "../utils/errors";
import { DEFAULT_PARAMS, FIELD_GROUPS, validateParams } from "../utils/paramFields";

export default function NewSimulationPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [cities, setCities] = useState<City[]>([]);
  const [loadingCities, setLoadingCities] = useState(true);
  const [cityId, setCityId] = useState<number | null>(null);
  const [cityNote, setCityNote] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [params, setParams] = useState<SimulationParams>(DEFAULT_PARAMS);
  const [s1, setS1] = useState(30);
  const [s2, setS2] = useState(70);
  const [useCustom, setUseCustom] = useState(false);
  const [customPct, setCustomPct] = useState(50);

  const [result, setResult] = useState<{ run: RunResponse; key: string } | null>(null);
  const [running, setRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const applyCity = (c: City) => {
    setCityId(c.id);
    setParams((p) => ({
      ...p,
      n_buses: c.baseline_buses ?? p.n_buses,
      daily_km_per_bus: c.baseline_daily_km_per_bus ?? p.daily_km_per_bus,
    }));
    setName((n) => n || `${c.name} electrification`);
    setCityNote(
      c.baseline_buses != null
        ? `Fleet size and daily distance were prefilled from ${c.name} pilot data (status: ${c.transport_status}). Replace them with real operator data when you have it.`
        : null,
    );
  };

  useEffect(() => {
    let cancelled = false;
    geoApi
      .cities()
      .then((list) => {
        if (cancelled) return;
        setCities(list);
        const slug = searchParams.get("city");
        const match = slug ? list.find((c) => c.slug === slug) : undefined;
        if (match) applyCity(match);
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoadingCities(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const buildInput = (): SimulationInput => ({
    params: { ...params, electric_share: 0 }, // each scenario sets its own share
    scenario_shares: { S0: 0, S1: s1 / 100, S2: s2 / 100 },
    custom_electric_share: useCustom ? customPct / 100 : null,
  });

  const validate = (): string | null => {
    const errors = validateParams(params);
    for (const [label, v] of [
      ["S1 electric share", s1],
      ["S2 electric share", s2],
      ...(useCustom ? ([["Custom electric share", customPct]] as [string, number][]) : []),
    ] as [string, number][]) {
      if (v < 0 || v > 100) errors.push(`${label}: must be between 0 and 100 %.`);
    }
    if (s1 > s2) errors.push("S1 electric share must not exceed S2.");
    return errors.length ? errors.join(" ") : null;
  };

  const onRun = async (e?: FormEvent) => {
    e?.preventDefault();
    setError(null);
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    setRunning(true);
    try {
      const input = buildInput();
      const run = await simulationsApi.run(input);
      setResult({ run, key: JSON.stringify(input) });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setRunning(false);
    }
  };

  const onSave = async () => {
    setError(null);
    if (!name.trim()) {
      setError("Give your simulation a name before saving.");
      return;
    }
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    setSaving(true);
    try {
      const sim = await simulationsApi.create({
        ...buildInput(),
        name: name.trim(),
        description: description.trim(),
        city_id: cityId,
      });
      navigate(`/simulations/${sim.id}`);
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  if (loadingCities) return <Spinner />;

  const stale = result !== null && result.key !== JSON.stringify(buildInput());

  return (
    <>
      <PageHeader
        title="New simulation"
        subtitle="S0, S1 and S2 are computed together from the same parameters; only the electric share differs."
      />

      <form onSubmit={onRun} noValidate className="space-y-6">
        <section className="card">
          <h2 className="mb-4 text-base font-semibold text-navy-900">General</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="label">Simulation name</label>
              <input
                id="name"
                className="input"
                maxLength={160}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Casablanca moderate electrification"
              />
            </div>
            <div>
              <label htmlFor="city" className="label">City (optional)</label>
              <select
                id="city"
                className="input"
                value={cityId ?? ""}
                onChange={(e) => {
                  if (e.target.value === "") {
                    setCityId(null);
                    setCityNote(null);
                    return;
                  }
                  const c = cities.find((x) => x.id === Number(e.target.value));
                  if (c) applyCity(c);
                }}
              >
                <option value="">No city</option>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="description" className="label">Description (optional)</label>
              <textarea
                id="description"
                className="input"
                rows={2}
                maxLength={2000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>
          {cityNote && (
            <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">{cityNote}</p>
          )}
        </section>

        <section className="card">
          <h2 className="text-base font-semibold text-navy-900">Scenarios</h2>
          <p className="mb-4 text-sm text-slate-500">
            Share of the fleet that is electric in each scenario. The defaults (30 % and 70 %) are demo
            assumptions.
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg bg-slate-50 p-3 text-sm">
              <p className="font-medium text-navy-900">S0 Baseline</p>
              <p className="text-slate-500">0 % electric (fixed)</p>
            </div>
            <NumberField id="s1" label="S1 Moderate" unit="% electric" value={s1} onChange={setS1} min={0} max={100} />
            <NumberField id="s2" label="S2 Ambitious" unit="% electric" value={s2} onChange={setS2} min={0} max={100} />
          </div>
          <div className="mt-4 border-t border-slate-100 pt-4">
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <input type="checkbox" checked={useCustom} onChange={(e) => setUseCustom(e.target.checked)} />
              Add a custom scenario
            </label>
            {useCustom && (
              <div className="mt-3 max-w-xs">
                <NumberField
                  id="custom"
                  label="Custom electric share"
                  unit="%"
                  value={customPct}
                  onChange={setCustomPct}
                  min={0}
                  max={100}
                />
              </div>
            )}
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          {FIELD_GROUPS.map((g) => (
            <section key={g.title} className="card">
              <h2 className="text-base font-semibold text-navy-900">{g.title}</h2>
              <p className="mb-4 text-sm text-slate-500">{g.description}</p>
              <div className="grid gap-4 sm:grid-cols-2">
                {g.fields.map((f) => (
                  <NumberField
                    key={f.key}
                    id={f.key}
                    label={f.label}
                    unit={f.unit}
                    min={f.min}
                    max={f.max}
                    hint={f.hint}
                    value={params[f.key]}
                    badge={params[f.key] === DEFAULT_PARAMS[f.key] ? "demo" : "user"}
                    onChange={(v) => setParams((p) => ({ ...p, [f.key]: v }))}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>

        <ErrorMessage message={error} />

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className="btn-primary" disabled={running || saving}>
            <Calculator className="h-4 w-4" /> {running ? "Calculating…" : "Calculate"}
          </button>
          <button type="button" className="btn-secondary" onClick={onSave} disabled={running || saving}>
            <Save className="h-4 w-4" /> {saving ? "Saving…" : "Save simulation"}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setParams(DEFAULT_PARAMS);
              setS1(30);
              setS2(70);
              setUseCustom(false);
              setCityNote(null);
              setCityId(null);
            }}
          >
            Reset to defaults
          </button>
        </div>
      </form>

      {result && (
        <div className="mt-8">
          <h2 className="mb-3 text-xl font-semibold text-navy-900">Results (preview, not saved)</h2>
          {stale && (
            <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
              Inputs changed since this calculation. Press Calculate to refresh. Saving always recalculates from
              the current inputs.
            </p>
          )}
          <ResultsView
            results={result.run.results}
            comparisons={result.run.comparisons}
            shares={result.run.scenario_shares}
          />
        </div>
      )}
    </>
  );
}
