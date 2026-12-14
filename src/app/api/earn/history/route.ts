import { NextRequest, NextResponse } from "next/server";
import { fetchOkxRateHistory } from "@/lib/exchanges/okx";
import { HistoryApiResponse } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const asset = request.nextUrl.searchParams.get("asset")?.trim().toUpperCase();
  if (!asset || !/^[A-Z0-9._-]{1,20}$/.test(asset)) {
    return NextResponse.json<HistoryApiResponse>(
      { exchange: "okx", asset: asset ?? "", points: [], error: "Invalid asset symbol" },
      { status: 400 }
    );
  }

  try {
    const points = await fetchOkxRateHistory(asset, 48);
    return NextResponse.json<HistoryApiResponse>(
      { exchange: "okx", asset, points },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300",
        },
      }
    );
  } catch (err) {
    return NextResponse.json<HistoryApiResponse>(
      {
        exchange: "okx",
        asset,
        points: [],
        error: err instanceof Error ? err.message : "Failed to fetch rate history",
      },
      { status: 200 }
    );
  }
}
