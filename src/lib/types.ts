export type ExchangeId = "binance" | "okx" | "bybit" | "gate";

export type ProductType = "flexible" | "locked" | "onchain";

export interface TierRate {
  minAmount: number;
  maxAmount: number | null; // null means unlimited
  apr: number; // percentage, e.g., 6.32 for 6.32%
  label: string;
}

export interface EarnProduct {
  id: string;
  exchange: ExchangeId;
  asset: string;
  productType: ProductType;
  apr: number; // headline/max APR in % (e.g. 4.16)
  baseApr: number; // base/large-deposit APR in % (e.g. 1.16)
  hasTieredApr: boolean;
  tiers?: TierRate[];
  durationDays: number | null; // null for flexible
  minAmount?: string;
  maxAmount?: string;
  status: "available" | "sold_out";
  categoryLabel: string;
  accrualStart: string; // e.g. "下一分钟起息", "下一整点起息", "次日 00:00 UTC (T+1)"
  liquidity: string; // e.g. "随时申赎 (T+0)", "到期 T+1", "赎回 T+8"
  liquidityTier: "instant" | "short" | "locked";
  sourceUrl: string;
  extraNote?: string;
}

export interface ExchangeStatus {
  exchange: ExchangeId;
  name: string;
  ok: boolean;
  count: number;
  latencyMs: number;
  fetchedAt: string;
  error?: string;
}

export interface EarnApiResponse {
  updatedAt: string;
  cached: boolean;
  cacheAgeSeconds: number;
  totalProducts: number;
  uniqueAssets: number;
  exchanges: ExchangeStatus[];
  products: EarnProduct[];
}

export interface HistoryPoint {
  ts: number;
  rate: number; // %
  lendingRate: number; // %
}

export interface HistoryApiResponse {
  exchange: ExchangeId;
  asset: string;
  points: HistoryPoint[];
  error?: string;
}

export const EXCHANGE_META: Record<
  ExchangeId,
  {
    name: string;
    shortName: string;
    color: string;
    bgClass: string;
    textClass: string;
    borderClass: string;
    earnUrl: string;
  }
> = {
  binance: {
    name: "Binance",
    shortName: "BN",
    color: "#F0B90B",
    bgClass: "bg-[#F0B90B]/15",
    textClass: "text-[#F0B90B]",
    borderClass: "border-[#F0B90B]/30",
    earnUrl: "https://www.binance.com/zh-CN/earn",
  },
  okx: {
    name: "OKX",
    shortName: "OKX",
    color: "#E5E7EB",
    bgClass: "bg-white/10",
    textClass: "text-white",
    borderClass: "border-white/25",
    earnUrl: "https://www.okx.com/zh-hans/earn/simple-earn",
  },
  bybit: {
    name: "Bybit",
    shortName: "BY",
    color: "#F7A600",
    bgClass: "bg-[#FF9F0A]/15",
    textClass: "text-[#FFB340]",
    borderClass: "border-[#FF9F0A]/30",
    earnUrl: "https://www.bybit.com/zh-MY/earn/easy-earn",
  },
  gate: {
    name: "Gate.io",
    shortName: "GT",
    color: "#2354E6",
    bgClass: "bg-[#2354E6]/20",
    textClass: "text-[#6B95FF]",
    borderClass: "border-[#2354E6]/40",
    earnUrl: "https://www.gate.com/zh/simple-earn",
  },
};

export const STABLECOINS = new Set([
  "USDT",
  "USDC",
  "FDUSD",
  "DAI",
  "USDE",
  "USDD",
  "TUSD",
  "PYUSD",
  "USD1",
  "RLUSD",
  "BFUSD",
  "EURI",
]);

export const MAJOR_COINS = new Set([
  "BTC",
  "ETH",
  "SOL",
  "BNB",
  "XRP",
  "ADA",
  "DOGE",
  "AVAX",
  "DOT",
  "LINK",
  "TON",
  "SUI",
  "TRX",
  "OKB",
  "LTC",
  "BCH",
  "NEAR",
  "APT",
  "ARB",
  "OP",
  "UNI",
  "AAVE",
]);

export const CORE_MATRIX_ASSETS = ["USDT", "USDC", "BTC", "ETH"];

export const EXTRA_MATRIX_ASSETS = [
  "SOL",
  "BNB",
  "XRP",
  "DOGE",
  "TRX",
  "TON",
  "SUI",
  "ADA",
];

export const MATRIX_ASSETS = [...CORE_MATRIX_ASSETS, ...EXTRA_MATRIX_ASSETS];

export function isCoreAsset(asset: string): boolean {
  const upper = asset.toUpperCase();
  return STABLECOINS.has(upper) || upper === "BTC" || upper === "ETH";
}
