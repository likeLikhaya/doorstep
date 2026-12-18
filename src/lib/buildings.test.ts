import { describe, expect, it } from "vitest";
import { buildings } from "@/data/buildings";
import { averageRating, DEFAULT_FILTERS, filterBuildings, ratingDistribution } from "./buildings";

describe("averageRating", () => {
  it("returns null when a building has no reviews", () => {
    expect(averageRating({ reviews: [] })).toBeNull();
  });

  it("rounds the average to one decimal", () => {
    const lumen = buildings.find((b) => b.id === "lumen-house")!;
    // Ratings are 5, 4 and 4, so the average is 4.33…
    expect(averageRating(lumen)).toBe(4.3);
  });
});

describe("ratingDistribution", () => {
  it("counts reviews for each star from 5 down to 1", () => {
    const lumen = buildings.find((b) => b.id === "lumen-house")!;
    expect(ratingDistribution(lumen)).toEqual([
      { stars: 5, count: 1 },
      { stars: 4, count: 2 },
      { stars: 3, count: 0 },
      { stars: 2, count: 0 },
      { stars: 1, count: 0 },
    ]);
  });
});

describe("filterBuildings", () => {
  it("matches the search text against name, address and amenities", () => {
    const results = filterBuildings(buildings, { ...DEFAULT_FILTERS, query: "rooftop" });
    expect(results.map((b) => b.id)).toEqual(["harbour-light"]);
  });

  it("filters by neighbourhood", () => {
    const results = filterBuildings(buildings, { ...DEFAULT_FILTERS, neighbourhood: "Sea Point" });
    expect(results.every((b) => b.neighbourhood === "Sea Point")).toBe(true);
    expect(results).toHaveLength(2);
  });

  it("hides buildings below the minimum rating, including ones with no reviews", () => {
    const results = filterBuildings(buildings, { ...DEFAULT_FILTERS, minRating: 4 });
    expect(results.every((b) => (averageRating(b) ?? 0) >= 4)).toBe(true);
    expect(results.find((b) => b.id === "atlantic-rise")).toBeUndefined();
  });

  it("sorts by lowest rent without changing the original list", () => {
    const original = [...buildings];
    const results = filterBuildings(buildings, { ...DEFAULT_FILTERS, sort: "rent" });
    const rents = results.map((b) => b.rentFrom);
    expect(rents).toEqual([...rents].sort((a, b) => a - b));
    expect(buildings).toEqual(original);
  });
});
