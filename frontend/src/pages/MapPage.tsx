import { Bus, MapPin, PlayCircle, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import DataBadge from "../components/DataBadge";
import ErrorMessage from "../components/ErrorMessage";
import MoroccoMap from "../components/MoroccoMap";
import PageHeader from "../components/PageHeader";
import Spinner from "../components/Spinner";
import { geoApi } from "../services/endpoints";
import type { City, Region } from "../types";
import { getErrorMessage } from "../utils/errors";
import { formatNumber } from "../utils/format";

function CityDetail({ city }: { city: City }) {
  return (
    <div className="card space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-navy-900">{city.name}</h2>
        <p className="text-sm text-slate-500">{city.region.name}</p>
      </div>

      <dl className="space-y-3 text-sm">
        <div className="flex items-center justify-between gap-2">
          <dt className="flex items-center gap-2 text-slate-500">
            <Users className="h-4 w-4" /> Population
          </dt>
          <dd className="flex items-center gap-2">
            {city.population != null ? `${formatNumber(city.population)} persons` : "n/a"}
            <DataBadge status={city.population_status} />
          </dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="flex items-center gap-2 text-slate-500">
            <Bus className="h-4 w-4" /> Baseline fleet
          </dt>
          <dd className="flex items-center gap-2">
            {city.baseline_buses != null ? `${formatNumber(city.baseline_buses)} buses` : "n/a"}
            <DataBadge status={city.transport_status} />
          </dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="pl-6 text-slate-500">Daily distance</dt>
          <dd className="flex items-center gap-2">
            {city.baseline_daily_km_per_bus != null
              ? `${formatNumber(city.baseline_daily_km_per_bus)} km/bus/day`
              : "n/a"}
            <DataBadge status={city.transport_status} />
          </dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="flex items-center gap-2 text-slate-500">
            <MapPin className="h-4 w-4" /> Coordinates
          </dt>
          <dd className="flex items-center gap-2">
            {city.latitude.toFixed(3)}, {city.longitude.toFixed(3)}
            <DataBadge status={city.coordinates_status} />
          </dd>
        </div>
      </dl>

      <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
        <p className="font-medium text-slate-700">Source and limits</p>
        <p className="mt-1">{city.source}</p>
        {city.notes && <p className="mt-1">{city.notes}</p>}
      </div>

      <Link to={`/simulations/new?city=${city.slug}`} className="btn-primary w-full">
        <PlayCircle className="h-4 w-4" /> Simulate this city
      </Link>
    </div>
  );
}

export default function MapPage() {
  const [cities, setCities] = useState<City[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [regionId, setRegionId] = useState<number | null>(null);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([geoApi.cities(), geoApi.regions()])
      .then(([c, r]) => {
        if (cancelled) return;
        setCities(c);
        setRegions(r);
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

  const visibleCities = useMemo(
    () => (regionId === null ? cities : cities.filter((c) => c.region.id === regionId)),
    [cities, regionId],
  );

  const selected = useMemo(
    () => visibleCities.find((c) => c.slug === selectedSlug) ?? null,
    [visibleCities, selectedSlug],
  );

  const regionsWithCities = useMemo(() => new Set(cities.map((c) => c.region.id)), [cities]);

  if (loading) return <Spinner label="Loading map data…" />;

  return (
    <>
      <PageHeader
        title="Morocco map and cities"
        subtitle="Select a city to see its data and start a simulation. Pilot cities only: more can be added without code changes."
      />
      <ErrorMessage message={error} />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label htmlFor="region" className="text-sm font-medium text-slate-700">
          Region
        </label>
        <select
          id="region"
          className="input max-w-xs"
          value={regionId ?? ""}
          onChange={(e) => {
            setRegionId(e.target.value === "" ? null : Number(e.target.value));
            setSelectedSlug(null);
          }}
        >
          <option value="">All regions</option>
          {regions.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
              {regionsWithCities.has(r.id) ? "" : " (no pilot city yet)"}
            </option>
          ))}
        </select>
        <span className="text-sm text-slate-500">
          {visibleCities.length} {visibleCities.length === 1 ? "city" : "cities"} shown
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {visibleCities.length === 0 ? (
            <div className="card flex h-[520px] items-center justify-center text-center text-sm text-slate-500">
              No pilot city in this region yet. Add one in <code className="mx-1">backend/app/services/seed.py</code>
              and restart the API.
            </div>
          ) : (
            <MoroccoMap cities={visibleCities} selectedSlug={selectedSlug} onSelect={setSelectedSlug} />
          )}
        </div>

        <div className="space-y-4">
          {selected ? (
            <CityDetail city={selected} />
          ) : (
            <div className="card text-sm text-slate-500">
              Click a marker or choose a city below to see its details.
            </div>
          )}

          <div className="card">
            <h3 className="mb-2 text-sm font-semibold text-navy-900">Cities</h3>
            <ul className="divide-y divide-slate-100">
              {visibleCities.map((c) => (
                <li key={c.slug}>
                  <button
                    onClick={() => setSelectedSlug(c.slug)}
                    className={`flex w-full items-center justify-between py-2 text-left text-sm hover:text-brand-600 ${
                      c.slug === selectedSlug ? "font-semibold text-brand-600" : "text-slate-700"
                    }`}
                  >
                    <span>{c.name}</span>
                    <span className="text-xs text-slate-400">{c.region.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
