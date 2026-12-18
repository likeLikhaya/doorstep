import { NextResponse, type NextRequest } from "next/server";
import { buildings } from "@/data/buildings";
import { filterBuildings, parseFilters } from "@/lib/buildings";

/**
 * GET /api/buildings?q=&area=&minRating=&sort=
 *
 * A small mock API so the feed can show real loading, empty and error states.
 * Add ?fail=1 to force an error, which is handy for testing the error screen.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;

  // Pretend the network is slow so the loading skeleton is visible.
  await new Promise((resolve) => setTimeout(resolve, 500));

  if (params.get("fail") === "1") {
    return NextResponse.json({ error: "Something went wrong on our side." }, { status: 500 });
  }

  const results = filterBuildings(buildings, parseFilters(params));
  return NextResponse.json({ buildings: results, total: results.length });
}
