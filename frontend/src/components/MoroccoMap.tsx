import "leaflet/dist/leaflet.css";

import { useEffect } from "react";
import { CircleMarker, MapContainer, TileLayer, Tooltip, useMap } from "react-leaflet";

import type { City } from "../types";

interface Props {
  cities: City[];
  selectedSlug: string | null;
  onSelect: (slug: string) => void;
}

const MOROCCO_CENTER: [number, number] = [31.8, -6.5];

/** Moves the camera: fly to the selected city, otherwise frame all visible cities. */
function ViewController({ cities, selected }: { cities: City[]; selected: City | null }) {
  const map = useMap();

  useEffect(() => {
    if (selected) {
      map.flyTo([selected.latitude, selected.longitude], 8, { duration: 0.8 });
      return;
    }
    if (cities.length === 0) return;
    if (cities.length === 1) {
      map.setView([cities[0].latitude, cities[0].longitude], 8);
      return;
    }
    map.fitBounds(
      cities.map((c) => [c.latitude, c.longitude] as [number, number]),
      { padding: [40, 40], maxZoom: 7 },
    );
  }, [cities, selected, map]);

  return null;
}

export default function MoroccoMap({ cities, selectedSlug, onSelect }: Props) {
  const selected = cities.find((c) => c.slug === selectedSlug) ?? null;

  return (
    <MapContainer
      center={MOROCCO_CENTER}
      zoom={5}
      scrollWheelZoom
      className="h-[520px] w-full rounded-xl border border-slate-200"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ViewController cities={cities} selected={selected} />
      {cities.map((c) => {
        const isSelected = c.slug === selectedSlug;
        return (
          <CircleMarker
            key={c.slug}
            center={[c.latitude, c.longitude]}
            radius={isSelected ? 13 : 9}
            pathOptions={{
              color: isSelected ? "#0b1f3a" : "#0f766e",
              fillColor: isSelected ? "#0b1f3a" : "#14b8a6",
              fillOpacity: 0.8,
              weight: 2,
            }}
            eventHandlers={{ click: () => onSelect(c.slug) }}
          >
            <Tooltip direction="top" offset={[0, -6]}>
              {c.name}
            </Tooltip>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
