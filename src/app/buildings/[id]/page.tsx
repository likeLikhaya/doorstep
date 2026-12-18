import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RatingChart } from "@/components/RatingChart";
import { ReviewSection } from "@/components/ReviewSection";
import { RatingStars } from "@/components/ui/RatingStars";
import { VideoCover } from "@/components/VideoCover";
import { buildings } from "@/data/buildings";
import { averageRating, formatRent, ratingDistribution } from "@/lib/buildings";

type Props = { params: Promise<{ id: string }> };

function getBuilding(id: string) {
  return buildings.find((building) => building.id === id);
}

// Build one static page per building at build time.
export function generateStaticParams() {
  return buildings.map((building) => ({ id: building.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const building = getBuilding((await params).id);
  return { title: building ? `${building.name} reviews` : "Building not found" };
}

export default async function BuildingPage({ params }: Props) {
  const { id } = await params;
  const building = getBuilding(id);
  if (!building) notFound();

  const rating = averageRating(building);

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/"
        className="self-start text-sm font-medium text-teal-800 underline-offset-4 hover:underline"
      >
        ← All buildings
      </Link>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex flex-col gap-6">
          <VideoCover
            hue={building.coverHue}
            label={building.neighbourhood}
            showPlayIcon={false}
            className="aspect-[16/9] rounded-3xl"
          />
          <header className="flex flex-col gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {building.name}
            </h1>
            <p className="text-slate-600">{building.address}</p>
            <RatingStars rating={rating} size="md" />
          </header>
          <ReviewSection
            buildingId={building.id}
            buildingName={building.name}
            coverHue={building.coverHue}
            initialReviews={building.reviews}
          />
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-20 lg:self-start">
          <section
            aria-labelledby="facts-heading"
            className="rounded-2xl bg-white p-5 ring-1 ring-slate-200"
          >
            <h2 id="facts-heading" className="mb-3 font-semibold text-slate-900">
              Building facts
            </h2>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-slate-600">Rent from</dt>
                <dd className="font-semibold text-slate-900">{formatRent(building.rentFrom)}/mo</dd>
              </div>
              <div>
                <dt className="text-slate-600">Units</dt>
                <dd className="font-semibold text-slate-900">{building.units}</dd>
              </div>
              <div>
                <dt className="text-slate-600">Built</dt>
                <dd className="font-semibold text-slate-900">{building.yearBuilt}</dd>
              </div>
              <div>
                <dt className="text-slate-600">Area</dt>
                <dd className="font-semibold text-slate-900">{building.neighbourhood}</dd>
              </div>
            </dl>
            <h3 className="mt-4 mb-2 text-sm font-semibold text-slate-900">Amenities</h3>
            <ul className="flex flex-wrap gap-1.5">
              {building.amenities.map((amenity) => (
                <li
                  key={amenity}
                  className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-900"
                >
                  {amenity}
                </li>
              ))}
            </ul>
          </section>

          {building.reviews.length > 0 && (
            <section
              aria-labelledby="breakdown-heading"
              className="rounded-2xl bg-white p-5 ring-1 ring-slate-200"
            >
              <h2 id="breakdown-heading" className="mb-3 font-semibold text-slate-900">
                Rating breakdown
              </h2>
              <RatingChart data={ratingDistribution(building)} />
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
