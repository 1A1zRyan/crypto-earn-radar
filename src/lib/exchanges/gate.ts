import { EarnProduct, EXCHANGE_META } from "@/lib/types";

interface GateRateItem {
  currency: string;
  est_rate?: string;
}

interface GateCurrencyItem {
  currency: string;
  min_lend_amount?: string;
  max_lend_amount?: string;
}

function toPercent(decimalStr?: string): number {
  if (!decimalStr) return 0;
  const n = Number.parseFloat(decimalStr);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Number((n * 100).toFixed(2));
}

export async function fetchGateEarn(): Promise<EarnProduct[]> {
  const [ratesRes, currenciesRes] = await Promise.all([
    fetch("https://api.gateio.ws/api/v4/earn/uni/rate", {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    }),
    fetch("https://api.gateio.ws/api/v4/earn/uni/currencies", {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    }),
  ]);

  if (!ratesRes.ok) {
    throw new Error(`Gate.io rate HTTP ${ratesRes.status}`);
  }

  const rates = (await ratesRes.json()) as GateRateItem[];
  const currencyMap = new Map<string, GateCurrencyItem>();

  if (currenciesRes.ok) {
    const currencies = (await currenciesRes.json()) as GateCurrencyItem[];
    for (const c of currencies) {
      if (c.currency) {
        currencyMap.set(c.currency.trim().toUpperCase(), c);
      }
    }
  }

  const products: EarnProduct[] = [];
  for (const row of rates) {
    const asset = row.currency?.trim().toUpperCase();
    if (!asset) continue;
    const apr = toPercent(row.est_rate);
    if (apr <= 0) continue;

    const meta = currencyMap.get(asset);
    products.push({
      id: `gate-uni-${asset}`,
      exchange: "gate",
      asset,
      productType: "flexible",
      apr,
      baseApr: apr,
      hasTieredApr: false,
      durationDays: null,
      minAmount: meta?.min_lend_amount || undefined,
      maxAmount: meta?.max_lend_amount || undefined,
      status: "available",
      categoryLabel: "余币宝 活期",
      accrualStart: "下一整点撮合起息",
      liquidity: "随时申赎 (T+0 实时)",
      liquidityTier: "instant",
      sourceUrl: EXCHANGE_META.gate.earnUrl,
      extraNote:
        apr >= 100
          ? "借贷市场瞬时高利率，存在较大波动风险"
          : "余币宝市场参考年化（不含限时活动加息）",
    });
  }

  return products;
}
