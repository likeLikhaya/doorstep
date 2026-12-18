import { BuildingFeed } from "@/components/BuildingFeed";

export default function HomePage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          See inside before you sign the lease
        </h1>
        <p className="max-w-2xl text-slate-700">
          Short video reviews of apartment buildings, filmed by the people who live there.
        </p>
      </div>
      <BuildingFeed />
    </div>
  );
}
