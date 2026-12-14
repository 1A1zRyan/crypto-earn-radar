import { EarnProduct, EXCHANGE_META, HistoryPoint } from "@/lib/types";

interface OkxRateSummaryItem {
  ccy: string;
  avgRate?: string;
  estRate?: string;
  preRate?: string;
}

interface OkxResponse<T> {
  code: string;
  msg?: string;
  data?: T[];
}

interface OkxHistoryItem {
  ccy: string;
  rate?: string;
  lendingRate?: string;
  ts: string;
}

function toPercent(decimalStr?: string): number {
  if (!decimalStr) return 0;
  const n = Number.parseFloat(decimalStr);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Number((n * 100).toFixed(2));
}

export async function fetchOkxEarn(): Promise<EarnProduct[]> {
  const res = await fetch(
    "https://www.okx.com/api/v5/finance/savings/lending-rate-summary",
    {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    }
  );
  if (!res.ok) {
    throw new Error(`OKX HTTP ${res.status}`);
  }
  const payload = (await res.json()) as OkxResponse<OkxRateSummaryItem>;
  if (payload.code !== "0" || !Array.isArray(payload.data)) {
    throw new Error(payload.msg || `OKX code ${payload.code}`);
  }

  const products: EarnProduct[] = [];
  for (const item of payload.data) {
    const asset = item.ccy?.trim().toUpperCase();
    if (!asset) continue;

    const estApr = toPercent(item.estRate);
    const preApr = toPercent(item.preRate);
    const avgApr = toPercent(item.avgRate);
    const apr = estApr > 0 ? estApr : preApr > 0 ? preApr : avgApr;
    if (apr <= 0) continue;

    const notes: string[] = [];
    if (preApr > 0) notes.push(`上期 ${preApr.toFixed(2)}%`);
    if (avgApr > 0) notes.push(`24h均值 ${avgApr.toFixed(2)}%`);

    products.push({
      id: `okx-flex-${asset}`,
      exchange: "okx",
      asset,
      productType: "flexible",
      apr,
      baseApr: apr,
      hasTieredApr: false,
      durationDays: null,
      status: "available",
      categoryLabel: "余币宝 活期",
      sourceUrl: EXCHANGE_META.okx.earnUrl,
      extraNote: notes.length ? notes.join(" · ") : undefined,
    });
  }

  return products;
}

export async function fetchOkxRateHistory(
  asset: string,
  limit = 48
): Promise<HistoryPoint[]> {
  const cleanAsset = asset.trim().toUpperCase();
  const res = await fetch(
    `https://www.okx.com/api/v5/finance/savings/lending-rate-history?ccy=${encodeURIComponent(
      cleanAsset
    )}&limit=${limit}`,
    {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    }
  );

  if (!res.ok) {
    throw new Error(`OKX History HTTP ${res.status}`);
  }

  const payload = (await res.json()) as OkxResponse<OkxHistoryItem>;
  if (payload.code !== "0" || !Array.isArray(payload.data)) {
    return [];
  }

  return payload.data
    .map((row) => ({
      ts: Number.parseInt(row.ts, 10),
      rate: toPercent(row.rate),
      lendingRate: toPercent(row.lendingRate),
    }))
    .filter((p) => Number.isFinite(p.ts))
    .sort((a, b) => a.ts - b.ts);
}
