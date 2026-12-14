import { EarnApiResponse, EarnProduct, ExchangeId, ExchangeStatus, EXCHANGE_META } from "@/lib/types";
import { fetchBinanceEarn } from "@/lib/exchanges/binance";
import { fetchOkxEarn } from "@/lib/exchanges/okx";
import { fetchBybitEarn } from "@/lib/exchanges/bybit";
import { fetchGateEarn } from "@/lib/exchanges/gate";

const CACHE_TTL_MS = 45_000;

interface CacheEntry {
  timestamp: number;
  data: Omit<EarnApiResponse, "cached" | "cacheAgeSeconds">;
}

let cache: CacheEntry | null = null;
let inflight: Promise<Omit<EarnApiResponse, "cached" | "cacheAgeSeconds">> | null =
  null;

async function runExchangeFetcher(
  exchange: ExchangeId,
  fetcher: () => Promise<EarnProduct[]>
): Promise<{ status: ExchangeStatus; products: EarnProduct[] }> {
  const start = Date.now();
  try {
    const products = await fetcher();
    return {
      status: {
        exchange,
        name: EXCHANGE_META[exchange].name,
        ok: true,
        count: products.length,
        latencyMs: Date.now() - start,
        fetchedAt: new Date().toISOString(),
      },
      products,
    };
  } catch (err) {
    return {
      status: {
        exchange,
        name: EXCHANGE_META[exchange].name,
        ok: false,
        count: 0,
        latencyMs: Date.now() - start,
        fetchedAt: new Date().toISOString(),
        error: err instanceof Error ? err.message : String(err),
      },
      products: [],
    };
  }
}

async function fetchAllFresh(): Promise<
  Omit<EarnApiResponse, "cached" | "cacheAgeSeconds">
> {
  const results = await Promise.all([
    runExchangeFetcher("binance", fetchBinanceEarn),
    runExchangeFetcher("okx", fetchOkxEarn),
    runExchangeFetcher("bybit", fetchBybitEarn),
    runExchangeFetcher("gate", fetchGateEarn),
  ]);

  const exchanges = results.map((r) => r.status);
  const products = results
    .flatMap((r) => r.products)
    .sort((a, b) => b.baseApr - a.baseApr);

  const uniqueAssets = new Set(products.map((p) => p.asset)).size;

  return {
    updatedAt: new Date().toISOString(),
    totalProducts: products.length,
    uniqueAssets,
    exchanges,
    products,
  };
}

export async function getAggregatedEarnData(
  forceRefresh = false
): Promise<EarnApiResponse> {
  const now = Date.now();
  if (!forceRefresh && cache && now - cache.timestamp < CACHE_TTL_MS) {
    return {
      ...cache.data,
      cached: true,
      cacheAgeSeconds: Math.round((now - cache.timestamp) / 1000),
    };
  }

  if (!inflight) {
    inflight = fetchAllFresh()
      .then((data) => {
        cache = { timestamp: Date.now(), data };
        return data;
      })
      .finally(() => {
        inflight = null;
      });
  }

  const data = await inflight;
  return {
    ...data,
    cached: false,
    cacheAgeSeconds: 0,
  };
}
