import type { Building, BuildingFilters } from "./types";

export const DEFAULT_FILTERS: BuildingFilters = {
  query: "",
  neighbourhood: "all",
  minRating: 0,
  sort: "rating",
};

/** Average review score rounded to one decimal, or null when there are no reviews. */
export function averageRating(building: Pick<Building, "reviews">): number | null {
  const { reviews } = building;
  if (reviews.length === 0) return null;
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  return Math.round((total / reviews.length) * 10) / 10;
}

/** How many reviews gave each score, from 5 stars down to 1. */
export function ratingDistribution(building: Pick<Building, "reviews">) {
  return [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: building.reviews.filter((review) => review.rating === stars).length,
  }));
}

export function filterBuildings(list: Building[], filters: BuildingFilters): Building[] {
  const query = filters.query.trim().toLowerCase();

  const matches = list.filter((building) => {
    if (filters.neighbourhood !== "all" && building.neighbourhood !== filters.neighbourhood) {
      return false;
    }
    if (filters.minRating > 0 && (averageRating(building) ?? 0) < filters.minRating) {
      return false;
    }
    if (!query) return true;
    const haystack = [
      building.name,
      building.address,
      building.neighbourhood,
      ...building.amenities,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(query);
  });

  return sortBuildings(matches, filters.sort);
}

export function sortBuildings(list: Building[], sort: BuildingFilters["sort"]): Building[] {
  // Copy first so we never change the array we were given.
  const copy = [...list];
  switch (sort) {
    case "rent":
      return copy.sort((a, b) => a.rentFrom - b.rentFrom);
    case "reviews":
      return copy.sort((a, b) => b.reviews.length - a.reviews.length);
    case "rating":
    default:
      return copy.sort((a, b) => (averageRating(b) ?? 0) - (averageRating(a) ?? 0));
  }
}

const randFormatter = new Intl.NumberFormat("en-ZA", {
  style: "currency",
  currency: "ZAR",
  maximumFractionDigits: 0,
});

export function formatRent(amount: number): string {
  return randFormatter.format(amount);
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Reads filters from URL search params, falling back to defaults for anything invalid. */
export function parseFilters(params: URLSearchParams): BuildingFilters {
  const sort = params.get("sort");
  const minRating = Number(params.get("minRating"));
  return {
    query: params.get("q") ?? "",
    neighbourhood: (params.get("area") as BuildingFilters["neighbourhood"]) || "all",
    minRating: Number.isFinite(minRating) ? minRating : 0,
    sort: sort === "rent" || sort === "reviews" ? sort : "rating",
  };
}

export function filtersToSearchParams(filters: BuildingFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.query.trim()) params.set("q", filters.query.trim());
  if (filters.neighbourhood !== "all") params.set("area", filters.neighbourhood);
  if (filters.minRating > 0) params.set("minRating", String(filters.minRating));
  params.set("sort", filters.sort);
  return params;
}
