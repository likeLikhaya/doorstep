export type Review = {
  id: string;
  buildingId: string;
  author: string;
  /** Overall score from 1 to 5. */
  rating: number;
  title: string;
  body: string;
  /** Path or URL of the short video clip. */
  videoUrl: string;
  durationSec: number;
  /** ISO date, for example "2026-10-02". */
  postedAt: string;
  livedThere: string;
  tags: string[];
};

export type Building = {
  id: string;
  name: string;
  address: string;
  neighbourhood: Neighbourhood;
  lat: number;
  lng: number;
  /** Lowest monthly rent we have seen, in South African rand. */
  rentFrom: number;
  units: number;
  yearBuilt: number;
  amenities: string[];
  /** Hue (0 to 360) used to draw the card's placeholder cover. */
  coverHue: number;
  reviews: Review[];
};

export const NEIGHBOURHOODS = [
  "Sea Point",
  "Green Point",
  "City Bowl",
  "Gardens",
  "Woodstock",
  "Observatory",
  "Claremont",
] as const;

export type Neighbourhood = (typeof NEIGHBOURHOODS)[number];

export type SortKey = "rating" | "reviews" | "rent";

export type BuildingFilters = {
  query: string;
  neighbourhood: Neighbourhood | "all";
  minRating: number;
  sort: SortKey;
};
