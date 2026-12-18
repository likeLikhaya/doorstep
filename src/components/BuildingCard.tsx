import Link from "next/link";
import { averageRating, formatRent } from "@/lib/buildings";
import type { Building } from "@/lib/types";
import { RatingStars } from "./ui/RatingStars";
import { VideoCover } from "./VideoCover";

export function BuildingCard({ building }: { building: Building }) {
  const rating = averageRating(building);
  const reviewCount = building.reviews.length;

  return (
    <article className="relative overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200 transition-shadow focus-within:ring-2 focus-within:ring-teal-700 hover:shadow-md">
      <VideoCover
        hue={building.coverHue}
        label={reviewCount === 1 ? "1 video review" : `${reviewCount} video reviews`}
        className="aspect-video sm:aspect-[4/3]"
      />
      <div className="flex flex-col gap-1 p-4">
        <h3 className="text-base font-semibold text-slate-900">
          {/* The ::after trick makes the whole card clickable with one link. */}
          <Link
            href={`/buildings/${building.id}`}
            className="after:absolute after:inset-0 focus:outline-none"
          >
            {building.name}
          </Link>
        </h3>
        <p className="text-sm text-slate-600">{building.address}</p>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
          <RatingStars rating={rating} />
          <p className="text-sm text-slate-700">
            From{" "}
            <span className="font-semibold text-slate-900">{formatRent(building.rentFrom)}</span>
            <span className="sr-only"> per month</span>
            <span aria-hidden="true">/mo</span>
          </p>
        </div>
      </div>
    </article>
  );
}
