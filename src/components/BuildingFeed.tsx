"use client";

import { useState } from "react";
import { useBuildings } from "@/hooks/useBuildings";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { DEFAULT_FILTERS } from "@/lib/buildings";
import { NEIGHBOURHOODS, type BuildingFilters, type SortKey } from "@/lib/types";
import { BuildingCard } from "./BuildingCard";
import { MapPanel } from "./MapPanel";
import { Button } from "./ui/Button";
import { Select, TextInput } from "./ui/Field";
import { BuildingCardSkeleton } from "./ui/Skeleton";
import { StateMessage } from "./ui/StateMessage";

type View = "list" | "map";

export function BuildingFeed() {
  const [filters, setFilters] = useState<BuildingFilters>(DEFAULT_FILTERS);
  const [view, setView] = useState<View>("list");

  // Wait until the user stops typing before calling the API.
  const debouncedQuery = useDebouncedValue(filters.query, 300);
  const { status, buildings, retry } = useBuildings({ ...filters, query: debouncedQuery });

  function update<K extends keyof BuildingFilters>(key: K, value: BuildingFilters[K]) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  const hasFilters =
    filters.query !== "" || filters.neighbourhood !== "all" || filters.minRating > 0;

  return (
    <div className="flex flex-col gap-4">
      <form
        role="search"
        aria-label="Filter buildings"
        onSubmit={(event) => event.preventDefault()}
        className="grid grid-cols-2 gap-3 md:grid-cols-4"
      >
        <div className="col-span-2 md:col-span-1">
          <TextInput
            label="Search"
            type="search"
            placeholder="Building, street or amenity"
            value={filters.query}
            onChange={(event) => update("query", event.target.value)}
          />
        </div>
        <Select
          label="Area"
          value={filters.neighbourhood}
          onChange={(event) =>
            update("neighbourhood", event.target.value as BuildingFilters["neighbourhood"])
          }
        >
          <option value="all">All areas</option>
          {NEIGHBOURHOODS.map((area) => (
            <option key={area} value={area}>
              {area}
            </option>
          ))}
        </Select>
        <Select
          label="Rating"
          value={filters.minRating}
          onChange={(event) => update("minRating", Number(event.target.value))}
        >
          <option value={0}>Any rating</option>
          <option value={3}>3+ stars</option>
          <option value={4}>4+ stars</option>
        </Select>
        <div className="col-span-2 md:col-span-1">
          <Select
            label="Sort by"
            value={filters.sort}
            onChange={(event) => update("sort", event.target.value as SortKey)}
          >
            <option value="rating">Highest rated</option>
            <option value="reviews">Most reviews</option>
            <option value="rent">Lowest rent</option>
          </Select>
        </div>
      </form>

      <div className="flex items-center justify-between gap-3">
        {/* aria-live reads the new count out loud after each search. */}
        <p aria-live="polite" className="text-sm text-slate-700">
          {status === "success" &&
            `${buildings.length} ${buildings.length === 1 ? "building" : "buildings"}`}
        </p>
        {/* Phones get a list/map switch. Larger screens show both side by side. */}
        <div
          className="flex rounded-full bg-slate-200 p-1 lg:hidden"
          role="group"
          aria-label="View"
        >
          {(["list", "map"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={view === option}
              onClick={() => setView(option)}
              className="min-h-9 rounded-full px-4 text-sm font-medium text-slate-700 capitalize focus-visible:outline-2 focus-visible:outline-teal-700 aria-pressed:bg-white aria-pressed:text-slate-900 aria-pressed:shadow-sm"
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-6">
        <section aria-label="Results" className={view === "map" ? "hidden lg:block" : ""}>
          {status === "loading" && (
            <div role="status" aria-label="Loading buildings" className="grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 4 }, (_, i) => (
                <BuildingCardSkeleton key={i} />
              ))}
            </div>
          )}

          {status === "error" && (
            <StateMessage
              tone="error"
              title="We couldn't load buildings"
              description="Check your connection and try again."
              action={<Button onClick={retry}>Try again</Button>}
            />
          )}

          {status === "success" && buildings.length === 0 && (
            <StateMessage
              title="No buildings match"
              description="Try a different search or clear the filters."
              action={
                hasFilters ? (
                  <Button variant="secondary" onClick={() => setFilters(DEFAULT_FILTERS)}>
                    Clear filters
                  </Button>
                ) : undefined
              }
            />
          )}

          {status === "success" && buildings.length > 0 && (
            <ul className="grid gap-4 sm:grid-cols-2">
              {buildings.map((building) => (
                <li key={building.id}>
                  <BuildingCard building={building} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section
          aria-label="Map"
          className={`h-[65dvh] lg:sticky lg:top-20 lg:block lg:h-[calc(100dvh-7rem)] ${
            view === "list" ? "hidden" : ""
          }`}
        >
          <MapPanel buildings={buildings} />
        </section>
      </div>
    </div>
  );
}
