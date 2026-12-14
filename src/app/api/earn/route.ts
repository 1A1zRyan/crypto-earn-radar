import { NextRequest, NextResponse } from "next/server";
import { getAggregatedEarnData } from "@/lib/exchanges";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const forceRefresh = request.nextUrl.searchParams.get("refresh") === "1";
    const data = await getAggregatedEarnData(forceRefresh);

    return NextResponse.json(data, {
      status: 200,
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to fetch earn data",
      },
      { status: 500 }
    );
  }
}
