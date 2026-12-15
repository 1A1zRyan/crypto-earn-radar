import { EarnProduct, EXCHANGE_META, HistoryPoint, TierRate } from "@/lib/types";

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

interface OkxSsrProduct {
  bonusDescription?: string;
  productsType?: number;
  purchaseStatus?: number;
  rate?: {
    rateNum?: {
      value?: string[];
    };
  };
  term?: {
    type?: string;
    value?: number;
  };
}

interface OkxSsrCurrency {
  investCurrency?: {
    currencyName?: string;
  };
  products?: OkxSsrProduct[];
}

// Known OKX 180-day Simple Earn new-user tiered bonus caps (when active in live SSR data)
const OKX_BONUS_TIER_CAPS: Record<string, number> = {
  USDT: 500,
  USDC: 500,
  BTC: 0.01,
  ETH: 0.2,
  OKB: 10,
};

function toPercent(decimalStr?: string): number {
  if (!decimalStr) return 0;
  const n = Number.parseFloat(decimalStr);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Number((n * 100).toFixed(2));
}

function parseSsrPercent(rateValues?: string[]): number {
  if (!rateValues?.length) return 0;
  const parsed = rateValues
    .map((v) => Number.parseFloat(v))
    .filter((n) => Number.isFinite(n) && n > 0);
  if (!parsed.length) return 0;
  return Number(Math.max(...parsed).toFixed(2));
}

function findNestedKey(obj: unknown, key: string): unknown {
  if (!obj || typeof obj !== "object") return undefined;
  if (Array.isArray(obj)) {
    for (const item of obj) {
      const found = findNestedKey(item, key);
      if (found !== undefined) return found;
    }
    return undefined;
  }
  const record = obj as Record<string, unknown>;
  if (key in record) return record[key];
  for (const val of Object.values(record)) {
    const found = findNestedKey(val, key);
    if (found !== undefined) return found;
  }
  return undefined;
}

interface OkxSsrBonusInfo {
  maxApr: number;
  bonusDescription: string;
}

interface OkxSsrFixedProduct {
  asset: string;
  apr: number;
  durationDays: number;
  available: boolean;
}

async function fetchOkxSsrPromotions(): Promise<{
  flexBonuses: Map<string, OkxSsrBonusInfo>;
  fixedProducts: OkxSsrFixedProduct[];
}> {
  const flexBonuses = new Map<string, OkxSsrBonusInfo>();
  const fixedProducts: OkxSsrFixedProduct[] = [];

  try {
    const res = await fetch("https://www.okx.com/zh-hans/earn/simple-earn", {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
      },
      signal: AbortSignal.timeout(8_000),
      cache: "no-store",
    });

    if (!res.ok) return { flexBonuses, fixedProducts };
    const html = await res.text();

    const match = html.match(
      /parseData\("((?:\\.|[^"\\])*)"\s*,\s*['"]appState['"]/
    );
    if (!match) return { flexBonuses, fixedProducts };

    const rawJsonStr = JSON.parse(`"${match[1]}"`) as string;
    const appState = JSON.parse(rawJsonStr) as unknown;
    const simpleEarnData = findNestedKey(appState, "simpleEarnData") as
      | {
          allProducts?: { currencies?: OkxSsrCurrency[] };
        }
      | undefined;

    const currencies = simpleEarnData?.allProducts?.currencies ?? [];
    for (const item of currencies) {
      const asset = item.investCurrency?.currencyName?.trim().toUpperCase();
      if (!asset) continue;

      for (const prod of item.products ?? []) {
        const apr = parseSsrPercent(prod.rate?.rateNum?.value);
        if (apr <= 0) continue;

        const termVal = prod.term?.value ?? 1;
        const isFlexible = termVal <= 1;

        if (isFlexible && prod.bonusDescription) {
          const prev = flexBonuses.get(asset);
          if (!prev || apr > prev.maxApr) {
            flexBonuses.set(asset, {
              maxApr: apr,
              bonusDescription: prod.bonusDescription.trim(),
            });
          }
        } else if (!isFlexible && termVal > 1) {
          fixedProducts.push({
            asset,
            apr,
            durationDays: termVal,
            available: prod.purchaseStatus === 1,
          });
        }
      }
    }
  } catch {
    // Non-fatal: fall back cleanly to lending-rate-history base rates
  }

  return { flexBonuses, fixedProducts };
}

export async function fetchOkxEarn(): Promise<EarnProduct[]> {
  // lending-rate-history without ccy returns the latest real depositor lendingRate
  // for all 180+ Simple Earn currencies in a single fast call.
  const [historyRes, promoRes] = await Promise.all([
    fetch("https://www.okx.com/api/v5/finance/savings/lending-rate-history", {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    }),
    fetchOkxSsrPromotions(),
  ]);

  if (!historyRes.ok) {
    throw new Error(`OKX HTTP ${historyRes.status}`);
  }

  const payload = (await historyRes.json()) as OkxResponse<OkxHistoryItem>;
  if (payload.code !== "0" || !Array.isArray(payload.data)) {
    throw new Error(payload.msg || `OKX code ${payload.code}`);
  }

  const { flexBonuses, fixedProducts } = promoRes;
  const products: EarnProduct[] = [];
  const seenAssets = new Set<string>();

  for (const item of payload.data) {
    const asset = item.ccy?.trim().toUpperCase();
    if (!asset || seenAssets.has(asset)) continue;
    seenAssets.add(asset);

    // Use `lendingRate` (actual depositor APR), NOT `rate` (borrower threshold rate)
    const lendingApr = toPercent(item.lendingRate);
    if (lendingApr <= 0) continue;

    const bonus = flexBonuses.get(asset);
    const hasBonus = Boolean(bonus && bonus.maxApr > lendingApr);
    const maxApr = hasBonus && bonus ? bonus.maxApr : lendingApr;

    let tiers: TierRate[] | undefined;
    let extraNote: string | undefined;

    if (hasBonus && bonus) {
      const cap = OKX_BONUS_TIER_CAPS[asset];
      if (cap) {
        tiers = [
          {
            minAmount: 0,
            maxAmount: cap,
            apr: bonus.maxApr,
            label: `首 ${cap} ${asset} (新用户180天奖励)`,
          },
          {
            minAmount: cap,
            maxAmount: null,
            apr: lendingApr,
            label: `> ${cap} ${asset} (市场实时出借)`,
          },
        ];
        extraNote = `${bonus.bonusDescription}（首 ${cap} ${asset} 享 ${bonus.maxApr.toFixed(
          2
        )}%，超额 ${lendingApr.toFixed(2)}%）`;
      } else {
        extraNote = `${bonus.bonusDescription}（超额基础年化 ${lendingApr.toFixed(2)}%）`;
      }
    }

    products.push({
      id: `okx-flex-${asset}`,
      exchange: "okx",
      asset,
      productType: "flexible",
      apr: maxApr,
      baseApr: lendingApr,
      hasTieredApr: Boolean(tiers?.length),
      tiers,
      durationDays: null,
      status: "available",
      categoryLabel: "简单赚币 活期",
      accrualStart: "下一整点小时起息",
      liquidity: "随时申赎 (T+0 实时)",
      liquidityTier: "instant",
      sourceUrl: EXCHANGE_META.okx.earnUrl,
      extraNote,
    });
  }

  for (const fixed of fixedProducts) {
    products.push({
      id: `okx-fixed-${fixed.asset}-${fixed.durationDays}`,
      exchange: "okx",
      asset: fixed.asset,
      productType: "locked",
      apr: fixed.apr,
      baseApr: fixed.apr,
      hasTieredApr: false,
      durationDays: fixed.durationDays,
      status: fixed.available ? "available" : "sold_out",
      categoryLabel: `简单赚币 定期 ${fixed.durationDays}天`,
      accrualStart: "次日 (T+1) 起息",
      liquidity: `到期自动赎回（锁仓 ${fixed.durationDays}天）`,
      liquidityTier: "locked",
      sourceUrl: EXCHANGE_META.okx.earnUrl,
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
