import { EarnProduct, EXCHANGE_META, ProductType, TierRate } from "@/lib/types";

interface BybitTierDetail {
  min?: string;
  max?: string;
  estimateApr?: string;
}

interface BybitBonusEvent {
  apr?: string;
  coin?: string;
}

interface BybitEarnItem {
  productId: string;
  category: string;
  coin: string;
  estimateApr?: string;
  minStakeAmount?: string;
  maxStakeAmount?: string;
  status?: string;
  duration?: string;
  term?: number;
  swapCoin?: string;
  rewardIntervalMinute?: number;
  redeemProcessingMinute?: number;
  hasTieredApr?: boolean;
  tierAprDetails?: BybitTierDetail[];
  bonusEvents?: BybitBonusEvent[];
}

interface BybitResponse {
  retCode: number;
  retMsg?: string;
  result?: {
    list?: BybitEarnItem[];
  };
}

function parsePercentString(val?: string): number {
  if (!val) return 0;
  const cleaned = val.replace("%", "").trim();
  const n = Number.parseFloat(cleaned);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Number(n.toFixed(2));
}

function formatCompact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(n % 1000 === 0 ? 0 : 1)}K`;
  return String(Number(n.toFixed(4)));
}

async function fetchCategory(category: "FlexibleSaving" | "OnChain"): Promise<BybitEarnItem[]> {
  const res = await fetch(
    `https://api.bybit.com/v5/earn/product?category=${category}`,
    {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    }
  );
  if (!res.ok) {
    throw new Error(`Bybit ${category} HTTP ${res.status}`);
  }
  const payload = (await res.json()) as BybitResponse;
  if (payload.retCode !== 0) {
    throw new Error(payload.retMsg || `Bybit retCode ${payload.retCode}`);
  }
  return payload.result?.list ?? [];
}

export async function fetchBybitEarn(): Promise<EarnProduct[]> {
  const [flexRes, onchainRes] = await Promise.allSettled([
    fetchCategory("FlexibleSaving"),
    fetchCategory("OnChain"),
  ]);

  const rawItems: BybitEarnItem[] = [];
  if (flexRes.status === "fulfilled") rawItems.push(...flexRes.value);
  if (onchainRes.status === "fulfilled") rawItems.push(...onchainRes.value);

  if (rawItems.length === 0) {
    const err =
      flexRes.status === "rejected"
        ? flexRes.reason
        : onchainRes.status === "rejected"
        ? onchainRes.reason
        : new Error("Bybit returned no products");
    throw err instanceof Error ? err : new Error(String(err));
  }

  const products: EarnProduct[] = [];

  for (const item of rawItems) {
    const asset = item.coin?.trim().toUpperCase();
    if (!asset) continue;

    const topApr = parsePercentString(item.estimateApr);
    const tiers: TierRate[] = [];

    if (item.hasTieredApr && item.tierAprDetails?.length) {
      for (const td of item.tierAprDetails) {
        const minAmt = Number.parseFloat(td.min ?? "0") || 0;
        const maxRaw = Number.parseFloat(td.max ?? "-1");
        const maxAmt = Number.isFinite(maxRaw) && maxRaw >= 0 ? maxRaw : null;
        const tierApr = parsePercentString(td.estimateApr);

        tiers.push({
          minAmount: minAmt,
          maxAmount: maxAmt,
          apr: tierApr,
          label:
            maxAmt === null
              ? `> ${formatCompact(minAmt)} ${asset}`
              : `${formatCompact(minAmt)} - ${formatCompact(maxAmt)} ${asset}`,
        });
      }
    }

    const unlimitedTier = tiers.find((t) => t.maxAmount === null);
    const baseApr = unlimitedTier ? unlimitedTier.apr : topApr;
    const bonusEventApr = (item.bonusEvents ?? []).reduce(
      (sum, b) => sum + parsePercentString(b.apr),
      0
    );
    const tierMaxApr = tiers.length
      ? Math.max(topApr, ...tiers.map((t) => t.apr))
      : topApr;
    const maxApr = Number((tierMaxApr + bonusEventApr).toFixed(2));

    if (maxApr <= 0 && baseApr <= 0) continue;

    const isOnChain = item.category === "OnChain";
    const termDays =
      item.term && Number.isFinite(item.term) && item.term > 0
        ? item.term
        : null;

    const productType: ProductType = isOnChain
      ? "onchain"
      : termDays
      ? "locked"
      : "flexible";

    const bonusText = item.bonusEvents?.length
      ? item.bonusEvents
          .map((b) => `+${b.apr ?? ""} ${b.coin ?? ""}`.trim())
          .filter(Boolean)
          .join(", ")
      : "";

    const notes: string[] = [];
    if (item.swapCoin) notes.push(`质押映射 ${item.swapCoin}`);
    if (bonusText) notes.push(`奖励活动: ${bonusText}`);
    if (tiers.length > 0) {
      notes.push(`阶梯加息，基础年化 ${baseApr.toFixed(2)}%`);
    }

    const categoryLabel = isOnChain
      ? termDays
        ? `链上质押 ${termDays}天`
        : "链上质押 活期"
      : termDays
      ? `Easy Earn 定期 ${termDays}天`
      : "Easy Earn 活期";

    const redeemMin = Number(item.redeemProcessingMinute ?? 0);
    let accrualStart = "下一整点小时起息";
    let liquidity = "随时申赎 (T+0 实时)";
    let liquidityTier: EarnProduct["liquidityTier"] = "instant";

    if (isOnChain) {
      accrualStart =
        item.rewardIntervalMinute && item.rewardIntervalMinute <= 60
          ? "下一整点小时起息"
          : "次日 (T+1) 起息";

      if (termDays) {
        liquidity = `锁仓 ${termDays}天到期赎回`;
        liquidityTier = "locked";
      } else if (redeemMin > 0) {
        const daysNeeded = Math.max(1, Math.round(redeemMin / 1440));
        liquidity =
          redeemMin < 1440
            ? `约 ${Math.max(1, Math.round(redeemMin / 60))} 小时到账`
            : `赎回 T+${daysNeeded}（约 ${daysNeeded} 天）`;
        liquidityTier = daysNeeded <= 3 ? "short" : "locked";
      } else {
        liquidity = "随时申请赎回 (T+0~T+1)";
        liquidityTier = "short";
      }
    } else if (termDays) {
      accrualStart = "次日 00:00 UTC (T+1)";
      liquidity = `锁仓 ${termDays}天到期自动赎回`;
      liquidityTier = "locked";
    }

    products.push({
      id: `bybit-${item.category.toLowerCase()}-${item.productId}`,
      exchange: "bybit",
      asset,
      productType,
      apr: Number(maxApr.toFixed(2)),
      baseApr: Number(baseApr.toFixed(2)),
      hasTieredApr: tiers.length > 0,
      tiers: tiers.length > 0 ? tiers : undefined,
      durationDays: termDays,
      minAmount: item.minStakeAmount || undefined,
      maxAmount: item.maxStakeAmount || undefined,
      status: item.status === "Available" ? "available" : "sold_out",
      categoryLabel,
      accrualStart,
      liquidity,
      liquidityTier,
      sourceUrl: isOnChain
        ? "https://www.bybit.com/en/earn/on-chain-earn"
        : "https://www.bybit.com/en/earn/easy-earn",
      extraNote: notes.length ? notes.join(" · ") : undefined,
    });
  }

  return products;
}
