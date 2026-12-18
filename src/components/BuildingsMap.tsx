"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { averageRating, formatRent } from "@/lib/buildings";
import type { Building } from "@/lib/types";

const CAPE_TOWN: L.LatLngTuple = [-33.935, 18.43];

/**
 * Map of buildings using Leaflet and free OpenStreetMap tiles (no API key needed).
 *
 * We drive Leaflet directly from effects instead of using a wrapper library.
 * Next.js keeps a page you leave mounted but hidden, and runs its effects' cleanup.
 * When you press Back, the effects run again. Creating the map in an effect and
 * removing it in the cleanup means each visit gets a fresh map, so Back never
 * finds a half-removed map in the same box.
 *
 * Leaflet touches `window` when it loads, so this file is only loaded in the
 * browser (see MapPanel, which imports it with `ssr: false`).
 */
export default function BuildingsMap({ buildings }: { buildings: Building[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);
  const router = useRouter();

  // Create the map once per visit, and remove it when the page is hidden or left.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const map = L.map(container, { center: CAPE_TOWN, zoom: 12, scrollWheelZoom: false });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    const markers = L.layerGroup().addTo(map);

    // On phones the map starts hidden behind the "List" tab, so measure again
    // whenever the box changes size.
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(container);

    mapRef.current = map;
    markersRef.current = markers;

    return () => {
      observer.disconnect();
      map.remove();
      mapRef.current = null;
      markersRef.current = null;
    };
  }, []);

  // Redraw the markers whenever the list of buildings changes.
  useEffect(() => {
    const markers = markersRef.current;
    if (!markers) return;
    markers.clearLayers();

    for (const building of buildings) {
      L.circleMarker([building.lat, building.lng], {
        radius: 10,
        color: "#ffffff",
        weight: 2,
        fillColor: "#0f766e",
        fillOpacity: 1,
      })
        .bindPopup(() => popupContent(building, (href) => router.push(href)))
        .addTo(markers);
    }
  }, [buildings, router]);

  return (
    <div ref={containerRef} className="size-full" role="region" aria-label="Map of buildings" />
  );
}

/** Builds the popup with DOM methods, so text from the data is never treated as HTML. */
function popupContent(building: Building, navigate: (href: string) => void): HTMLElement {
  const rating = averageRating(building);
  const wrapper = document.createElement("div");

  const link = document.createElement("a");
  link.href = `/buildings/${building.id}`;
  link.textContent = building.name;
  link.className = "font-semibold text-teal-800 underline";
  // Use the Next.js router so the page doesn't fully reload.
  link.addEventListener("click", (event) => {
    event.preventDefault();
    navigate(link.pathname);
  });

  const details = document.createElement("p");
  details.className = "!m-0 text-slate-700";
  details.textContent = `${rating === null ? "No reviews yet" : `${rating} ★`} · from ${formatRent(building.rentFrom)}`;

  wrapper.append(link, details);
  return wrapper;
}
