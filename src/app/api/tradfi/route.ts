import { NextRequest, NextResponse } from "next/server";
import { getTradFiCashData } from "@/lib/tradfi";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const forceRefresh = request.nextUrl.searchParams.get("refresh") === "1";
    const data = await getTradFiCashData(forceRefresh);
    return NextResponse.json(data, {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=180, stale-while-revalidate=300",
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to fetch TradFi ETF data",
      },
      { status: 500 }
    );
  }
}
