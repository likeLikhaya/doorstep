"use client";

import dynamic from "next/dynamic";
import type { Building } from "@/lib/types";

// Load the map only in the browser and only when it is shown.
const BuildingsMap = dynamic(() => import("./BuildingsMap"), {
  ssr: false,
  loading: () => (
    <div className="flex size-full items-center justify-center bg-slate-100 text-sm text-slate-600">
      Loading map…
    </div>
  ),
});

export function MapPanel({ buildings }: { buildings: Building[] }) {
  return (
    <div className="h-full overflow-hidden rounded-2xl ring-1 ring-slate-200">
      <BuildingsMap buildings={buildings} />
    </div>
  );
}
