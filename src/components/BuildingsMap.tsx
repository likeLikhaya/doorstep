"use client";

import "leaflet/dist/leaflet.css";
import Link from "next/link";
import { useEffect } from "react";
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from "react-leaflet";
import { averageRating, formatRent } from "@/lib/buildings";
import type { Building } from "@/lib/types";

const CAPE_TOWN: [number, number] = [-33.935, 18.43];

/**
 * Map of buildings using Leaflet and free OpenStreetMap tiles (no API key needed).
 * Leaflet touches `window` when it loads, so this file is only ever loaded in the
 * browser (see MapPanel, which imports it with `ssr: false`).
 */
export default function BuildingsMap({ buildings }: { buildings: Building[] }) {
  return (
    <MapContainer
      center={CAPE_TOWN}
      zoom={12}
      scrollWheelZoom={false}
      className="size-full"
      aria-label="Map of buildings"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ResizeWatcher />
      {buildings.map((building) => {
        const rating = averageRating(building);
        return (
          <CircleMarker
            key={building.id}
            center={[building.lat, building.lng]}
            radius={10}
            pathOptions={{ color: "#ffffff", weight: 2, fillColor: "#0f766e", fillOpacity: 1 }}
          >
            <Popup>
              <div className="space-y-1">
                <Link
                  href={`/buildings/${building.id}`}
                  className="font-semibold text-teal-800 underline"
                >
                  {building.name}
                </Link>
                <p className="!m-0 text-slate-700">
                  {rating === null ? "No reviews yet" : `${rating} ★`} · from{" "}
                  {formatRent(building.rentFrom)}
                </p>
              </div>
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}

/**
 * Leaflet measures its box once. On phones the map starts hidden behind the
 * "List" tab, so we tell Leaflet to measure again whenever the box changes size.
 */
function ResizeWatcher() {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}
