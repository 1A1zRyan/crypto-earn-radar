import { EarnProduct } from "@/lib/types";

export interface YieldSimulationResult {
  product: EarnProduct;
  effectiveApr: number; // %
  projectedEarnings: number; // in asset units
  dailyEarnings: number;
  tierBreakdown: Array<{
    label: string;
    allocated: number;
    apr: number;
    earnings: number;
  }>;
}

/**
 * Computes exact blended APR and projected interest for a given deposit amount
 * and holding period, properly accounting for tiered bonus caps on Binance & Bybit.
 */
export function simulateProductYield(
  product: EarnProduct,
  principal: number,
  days: number
): YieldSimulationResult {
  const safePrincipal = Math.max(0, principal);
  const safeDays = Math.max(1, days);

  if (safePrincipal === 0) {
    return {
      product,
      effectiveApr: product.baseApr,
      projectedEarnings: 0,
      dailyEarnings: 0,
      tierBreakdown: [],
    };
  }

  if (!product.hasTieredApr || !product.tiers?.length) {
    const annualEarnings = safePrincipal * (product.baseApr / 100);
    const projectedEarnings = annualEarnings * (safeDays / 365);
    return {
      product,
      effectiveApr: product.baseApr,
      projectedEarnings,
      dailyEarnings: annualEarnings / 365,
      tierBreakdown: [
        {
          label: "全额适用基础年化",
          allocated: safePrincipal,
          apr: product.baseApr,
          earnings: projectedEarnings,
        },
      ],
    };
  }

  const sortedTiers = [...product.tiers].sort(
    (a, b) => a.minAmount - b.minAmount
  );

  let remaining = safePrincipal;
  let totalAnnualEarnings = 0;
  const tierBreakdown: YieldSimulationResult["tierBreakdown"] = [];

  for (const tier of sortedTiers) {
    if (remaining <= 0) break;
    const capacity =
      tier.maxAmount === null
        ? remaining
        : Math.max(0, tier.maxAmount - tier.minAmount);
    if (capacity <= 0) continue;

    const allocated = Math.min(remaining, capacity);
    const annualPart = allocated * (tier.apr / 100);
    totalAnnualEarnings += annualPart;
    remaining -= allocated;

    tierBreakdown.push({
      label: tier.label,
      allocated,
      apr: tier.apr,
      earnings: annualPart * (safeDays / 365),
    });
  }

  // Fallback if tiers did not include an unlimited top bracket
  if (remaining > 0) {
    const annualPart = remaining * (product.baseApr / 100);
    totalAnnualEarnings += annualPart;
    tierBreakdown.push({
      label: "超出阶梯部分",
      allocated: remaining,
      apr: product.baseApr,
      earnings: annualPart * (safeDays / 365),
    });
  }

  const effectiveApr = (totalAnnualEarnings / safePrincipal) * 100;
  const projectedEarnings = totalAnnualEarnings * (safeDays / 365);

  return {
    product,
    effectiveApr: Number(effectiveApr.toFixed(2)),
    projectedEarnings,
    dailyEarnings: totalAnnualEarnings / 365,
    tierBreakdown,
  };
}
