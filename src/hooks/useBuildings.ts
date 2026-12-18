"use client";

import { useCallback, useEffect, useState } from "react";
import { filtersToSearchParams } from "@/lib/buildings";
import type { Building, BuildingFilters } from "@/lib/types";

type Result =
  | { key: string; status: "error"; message: string }
  | { key: string; status: "success"; buildings: Building[] };

export type BuildingsState =
  | { status: "loading"; buildings: Building[] }
  | { status: "error"; buildings: Building[]; message: string }
  | { status: "success"; buildings: Building[] };

/**
 * Fetches buildings from /api/buildings whenever the filters change.
 * Returns one of three states (loading, error, success) so the UI can show
 * a skeleton, an error with a retry button, or the results.
 */
export function useBuildings(filters: BuildingFilters) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  // Every request gets a key made from the filters and the retry count.
  // If the last result has a different key, it is out of date, so we are loading.
  const query = filtersToSearchParams(filters).toString();
  const requestKey = `${query}#${attempt}`;

  useEffect(() => {
    // AbortController cancels the old request if the filters change again quickly,
    // so a slow, older response can never overwrite a newer one.
    const controller = new AbortController();
    const params = new URLSearchParams(query);

    // Add ?fail=1 to the page URL to see the error state.
    if (new URLSearchParams(window.location.search).get("fail") === "1") {
      params.set("fail", "1");
    }

    fetch(`/api/buildings?${params}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
        const data: { buildings: Building[] } = await response.json();
        setResult({ key: requestKey, status: "success", buildings: data.buildings });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setResult({
          key: requestKey,
          status: "error",
          message: error instanceof Error ? error.message : "Unknown error",
        });
      });

    return () => controller.abort();
  }, [query, requestKey]);

  let state: BuildingsState;
  if (!result || result.key !== requestKey) {
    state = { status: "loading", buildings: result?.status === "success" ? result.buildings : [] };
  } else if (result.status === "error") {
    state = { status: "error", buildings: [], message: result.message };
  } else {
    state = result;
  }

  return { ...state, retry };
}
