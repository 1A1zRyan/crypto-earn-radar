import { EarnProduct, EXCHANGE_META, TierRate } from "@/lib/types";

const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
  Accept: "application/json",
};

interface BinanceTierItem {
  beginAmount?: string;
  endAmount?: string;
  annualInterestRate?: string;
}

interface BinanceFlexItem {
  id: string;
  asset: string;
  status?: string;
  canPurchase?: boolean;
  sellOut?: boolean;
  minPurchaseAmount?: string;
  upLimitPerUser?: string;
  latestAnnualInterestRate?: string;
  marketApr?: string | null;
  hasTierInterest?: boolean;
  tierAnnualInterestRateList?: BinanceTierItem[] | null;
}

interface BinanceFlexResponse {
  code?: string;
  total?: number;
  data?: BinanceFlexItem[];
}

interface BinancePosProject {
  id: string;
  projectId?: string;
  asset: string;
  duration?: string;
  status?: string;
  display?: boolean;
  withWhiteList?: boolean;
  upLimit?: string;
  config?: {
    annualInterestRate?: string;
    minPurchaseAmount?: string;
  };
}

interface BinancePosAsset {
  asset: string;
  minPurchaseAmount?: string;
  projects?: BinancePosProject[];
}

interface BinancePosResponse {
  code?: string;
  data?: BinancePosAsset[];
}

function toPercent(decimalStr?: string | null): number {
  if (!decimalStr) return 0;
  const n = Number.parseFloat(decimalStr);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Number((n * 100).toFixed(4));
}

function formatNumCompact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(n % 1000 === 0 ? 0 : 1)}K`;
  return String(Number(n.toFixed(4)));
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, {
    headers: HEADERS,
    signal: AbortSignal.timeout(12_000),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Binance HTTP ${res.status}`);
  }
  return (await res.json()) as T;
}

async function fetchBinanceFlexible(): Promise<EarnProduct[]> {
  const pageSize = 100;
  const firstPage = await fetchJson<BinanceFlexResponse>(
    `https://www.binance.com/bapi/earn/v1/friendly/lending/daily/product/list?pageSize=${pageSize}&pageIndex=1&status=ALL`
  );

  const items: BinanceFlexItem[] = [...(firstPage.data ?? [])];
  const total = firstPage.total ?? items.length;
  const totalPages = Math.min(Math.ceil(total / pageSize), 6);

  if (totalPages > 1) {
    const restPages = await Promise.allSettled(
      Array.from({ length: totalPages - 1 }, (_, i) =>
        fetchJson<BinanceFlexResponse>(
          `https://www.binance.com/bapi/earn/v1/friendly/lending/daily/product/list?pageSize=${pageSize}&pageIndex=${i + 2}&status=ALL`
        )
      )
    );
    for (const result of restPages) {
      if (result.status === "fulfilled" && result.value.data) {
        items.push(...result.value.data);
      }
    }
  }

  const products: EarnProduct[] = [];
  const seen = new Set<string>();

  for (const item of items) {
    const asset = item.asset?.trim().toUpperCase();
    if (!asset || seen.has(item.id)) continue;
    seen.add(item.id);

    const headlineApr = toPercent(item.latestAnnualInterestRate);
    const marketApr =
      item.marketApr !== undefined && item.marketApr !== null && item.marketApr !== ""
        ? toPercent(item.marketApr)
        : headlineApr;

    if (headlineApr <= 0 && marketApr <= 0) continue;

    const tiers: TierRate[] = [];
    if (item.hasTierInterest && item.tierAnnualInterestRateList?.length) {
      let maxTierEnd = 0;
      for (const t of item.tierAnnualInterestRateList) {
        const minAmt = Number.parseFloat(t.beginAmount ?? "0") || 0;
        const maxAmt = Number.parseFloat(t.endAmount ?? "0") || 0;
        const bonusPct = toPercent(t.annualInterestRate);
        // Binance tierAnnualInterestRateList provides bonus APR on top of marketApr
        const effectiveApr = Number((marketApr + bonusPct).toFixed(4));
        if (maxAmt > maxTierEnd) maxTierEnd = maxAmt;
        tiers.push({
          minAmount: minAmt,
          maxAmount: maxAmt > 0 ? maxAmt : null,
          apr: effectiveApr,
          label: `${formatNumCompact(minAmt)} - ${formatNumCompact(maxAmt)} ${asset}`,
        });
      }
      if (maxTierEnd > 0) {
        tiers.push({
          minAmount: maxTierEnd,
          maxAmount: null,
          apr: marketApr,
          label: `> ${formatNumCompact(maxTierEnd)} ${asset}`,
        });
      }
    }

    const maxApr = tiers.length
      ? Math.max(headlineApr, ...tiers.map((t) => t.apr))
      : headlineApr;
    const baseApr = marketApr > 0 ? marketApr : headlineApr;

    const isAvailable =
      item.status === "PURCHASING" &&
      item.canPurchase !== false &&
      item.sellOut !== true;

    products.push({
      id: `binance-flex-${item.id}`,
      exchange: "binance",
      asset,
      productType: "flexible",
      apr: Number(maxApr.toFixed(2)),
      baseApr: Number(baseApr.toFixed(2)),
      hasTieredApr: tiers.length > 0,
      tiers: tiers.length > 0 ? tiers : undefined,
      durationDays: null,
      minAmount: item.minPurchaseAmount
        ? String(Number.parseFloat(item.minPurchaseAmount))
        : undefined,
      maxAmount: item.upLimitPerUser
        ? String(Number.parseFloat(item.upLimitPerUser))
        : undefined,
      status: isAvailable ? "available" : "sold_out",
      categoryLabel: "Simple Earn 活期",
      accrualStart:
        tiers.length > 0
          ? "实时利率下一分钟起息（加息次日 T+1）"
          : "下一分钟起息",
      liquidity: "随时申赎 (T+0 实时)",
      liquidityTier: "instant",
      sourceUrl: `https://www.binance.com/zh-CN/earn/simple-earn?asset=${encodeURIComponent(asset)}`,
      extraNote:
        tiers.length > 0
          ? `含小额阶梯加息，超额部分基础年化 ${baseApr.toFixed(2)}%`
          : undefined,
    });
  }

  return products;
}

async function fetchBinanceLocked(): Promise<EarnProduct[]> {
  const res = await fetchJson<BinancePosResponse>(
    "https://www.binance.com/bapi/earn/v1/friendly/pos/union?pageSize=100&pageIndex=1&status=ALL"
  );

  const products: EarnProduct[] = [];
  for (const group of res.data ?? []) {
    const asset = group.asset?.trim().toUpperCase();
    if (!asset || !group.projects?.length) continue;

    for (const proj of group.projects) {
      if (proj.display === false || proj.withWhiteList) continue;
      const apr = toPercent(proj.config?.annualInterestRate);
      const duration = Number.parseInt(proj.duration ?? "0", 10);
      if (apr <= 0 || !Number.isFinite(duration) || duration <= 0) continue;

      const isAvailable = proj.status === "PURCHASING";
      products.push({
        id: `binance-locked-${proj.id}`,
        exchange: "binance",
        asset,
        productType: "locked",
        apr: Number(apr.toFixed(2)),
        baseApr: Number(apr.toFixed(2)),
        hasTieredApr: false,
        durationDays: duration,
        minAmount: proj.config?.minPurchaseAmount
          ? String(Number.parseFloat(proj.config.minPurchaseAmount))
          : group.minPurchaseAmount
          ? String(Number.parseFloat(group.minPurchaseAmount))
          : undefined,
        status: isAvailable ? "available" : "sold_out",
        categoryLabel: `Simple Earn 定期 ${duration}天`,
        accrualStart: "次日 00:00 UTC (T+1)",
        liquidity: `到期 T+1（提前赎回 T+2~3 且扣息）`,
        liquidityTier: "locked",
        sourceUrl: `https://www.binance.com/zh-CN/earn/simple-earn?asset=${encodeURIComponent(asset)}`,
      });
    }
  }

  return products;
}

export async function fetchBinanceEarn(): Promise<EarnProduct[]> {
  const [flexResult, lockedResult] = await Promise.allSettled([
    fetchBinanceFlexible(),
    fetchBinanceLocked(),
  ]);

  const products: EarnProduct[] = [];
  if (flexResult.status === "fulfilled") {
    products.push(...flexResult.value);
  }
  if (lockedResult.status === "fulfilled") {
    products.push(...lockedResult.value);
  }

  if (products.length === 0) {
    const reason =
      flexResult.status === "rejected"
        ? flexResult.reason
        : lockedResult.status === "rejected"
        ? lockedResult.reason
        : new Error("Binance returned no products");
    throw reason instanceof Error ? reason : new Error(String(reason));
  }

  return products;
}
