export interface TradFiEtfItem {
  symbol: string;
  name: string;
  cnSummary: string;
  category: "纯美债 T-Bills" | "浮息美债" | "期权合成短债" | "超短投资级债";
  price: number;
  changePct: number;
  return1Y: number; // %
  returnYtd: number | null; // %
  dividendYield: number | null; // %
  expenseRatio: string;
  aum: string;
  payoutFrequency: string;
  sourceUrl: string;
}

export interface TreasuryBenchmark {
  date: string;
  tbill1m: number | null;
  tbill3m: number | null;
  tbill6m: number | null;
}

export interface TradFiApiResponse {
  updatedAt: string;
  cached: boolean;
  benchmark: TreasuryBenchmark | null;
  etfs: TradFiEtfItem[];
}

interface EtfCatalogEntry {
  symbol: string;
  cnSummary: string;
  category: TradFiEtfItem["category"];
}

// Binance Wealth Management "现金管理" featured short-term US Treasury & cash ETFs
const BINANCE_CASH_ETFS: EtfCatalogEntry[] = [
  {
    symbol: "SGOV",
    cnSummary: "贝莱德 0-3 个月美国国库券，规模最大、费率极低",
    category: "纯美债 T-Bills",
  },
  {
    symbol: "BIL",
    cnSummary: "道富 SPDR 1-3 个月美国国库券，经典美元现金管理工具",
    category: "纯美债 T-Bills",
  },
  {
    symbol: "SHV",
    cnSummary: "贝莱德 1 年以内短期美国国债，久期略长于 SGOV",
    category: "纯美债 T-Bills",
  },
  {
    symbol: "BOXX",
    cnSummary: "Box Spread 期权策略模拟短债收益，不派息滚存净值",
    category: "期权合成短债",
  },
  {
    symbol: "USFR",
    cnSummary: "WisdomTree 美国浮动利率国债，紧跟短端利率变动",
    category: "浮息美债",
  },
  {
    symbol: "ICSH",
    cnSummary: "贝莱德超短期债券主动管理，含高评级商业票据与短债",
    category: "超短投资级债",
  },
  {
    symbol: "MINT",
    cnSummary: "PIMCO 品浩增强型超短债，主动配置高评级信用债",
    category: "超短投资级债",
  },
  {
    symbol: "JPST",
    cnSummary: "摩根大通超短期收益主动 ETF，稳健现金增强策略",
    category: "超短投资级债",
  },
];

const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
  Accept: "application/json, text/plain, */*",
};

const CACHE_TTL_MS = 5 * 60_000;

interface CacheEntry {
  timestamp: number;
  data: Omit<TradFiApiResponse, "cached">;
}

let cache: CacheEntry | null = null;
let inflight: Promise<Omit<TradFiApiResponse, "cached">> | null = null;

function devalueResolve(arr: unknown[], idx: unknown = 0, depth = 0): unknown {
  if (
    depth > 12 ||
    typeof idx !== "number" ||
    !Number.isInteger(idx) ||
    idx < 0 ||
    idx >= arr.length
  ) {
    return idx;
  }
  const val = arr[idx];
  if (Array.isArray(val)) {
    return val.map((item) => devalueResolve(arr, item, depth + 1));
  }
  if (val && typeof val === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      out[k] = devalueResolve(arr, v, depth + 1);
    }
    return out;
  }
  return val;
}

function parseDividendYield(divStr?: unknown): number | null {
  if (typeof divStr !== "string") return null;
  const match = divStr.match(/\(([\d.]+)%\)/);
  if (!match) return null;
  const n = Number.parseFloat(match[1]);
  return Number.isFinite(n) ? Number(n.toFixed(2)) : null;
}

function translateFrequency(freq?: unknown): string {
  if (typeof freq !== "string" || !freq || freq.toLowerCase() === "n/a") {
    return "不派息（滚存净值）";
  }
  const lower = freq.toLowerCase();
  if (lower.includes("month")) return "按月派息";
  if (lower.includes("quarter")) return "按季派息";
  if (lower.includes("annual")) return "按年派息";
  return freq;
}

async function fetchSingleEtf(
  entry: EtfCatalogEntry
): Promise<TradFiEtfItem | null> {
  const res = await fetch(
    `https://stockanalysis.com/etf/${entry.symbol.toLowerCase()}/__data.json`,
    {
      headers: HEADERS,
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    }
  );
  if (!res.ok) return null;

  const raw = (await res.json()) as {
    nodes?: Array<{ data?: unknown[] }>;
  };
  const nodes = raw.nodes ?? [];
  if (nodes.length < 3 || !Array.isArray(nodes[1]?.data) || !Array.isArray(nodes[2]?.data)) {
    return null;
  }

  const node1 = devalueResolve(nodes[1].data, 0) as {
    info?: {
      name?: string;
      quote?: { p?: number; cp?: number };
    };
  };
  const page = devalueResolve(nodes[2].data, 0) as {
    aum?: string;
    expenseRatio?: string;
    dividend?: string;
    payoutFrequency?: string;
    performance?: { tr1y?: number; trYTD?: number };
  };

  const price = Number(node1?.info?.quote?.p);
  const changePct = Number(node1?.info?.quote?.cp ?? 0);
  const tr1y = Number(page?.performance?.tr1y);
  const trYtdRaw = Number(page?.performance?.trYTD);

  if (!Number.isFinite(price) || !Number.isFinite(tr1y)) return null;

  return {
    symbol: entry.symbol,
    name: node1?.info?.name || entry.symbol,
    cnSummary: entry.cnSummary,
    category: entry.category,
    price: Number(price.toFixed(2)),
    changePct: Number.isFinite(changePct) ? Number(changePct.toFixed(2)) : 0,
    return1Y: Number(tr1y.toFixed(2)),
    returnYtd: Number.isFinite(trYtdRaw) ? Number(trYtdRaw.toFixed(2)) : null,
    dividendYield: parseDividendYield(page?.dividend),
    expenseRatio:
      typeof page?.expenseRatio === "string" && page.expenseRatio
        ? page.expenseRatio
        : "—",
    aum: typeof page?.aum === "string" && page.aum ? page.aum : "—",
    payoutFrequency: translateFrequency(page?.payoutFrequency),
    sourceUrl: "https://www.binance.com/zh-CN/earn",
  };
}

async function fetchTreasuryBenchmark(): Promise<TreasuryBenchmark | null> {
  try {
    const year = new Date().getUTCFullYear();
    const url = `https://home.treasury.gov/resource-center/data-chart-center/interest-rates/daily-treasury-rates.csv/${year}/all?type=daily_treasury_yield_curve&field_tdr_date_value=${year}&page&_format=csv`;
    const res = await fetch(url, {
      headers: HEADERS,
      signal: AbortSignal.timeout(8_000),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const csv = await res.text();
    const lines = csv
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) return null;

    const headers = lines[0].split(",").map((h) => h.replace(/"/g, "").trim());
    const latest = lines[1].split(",").map((v) => v.replace(/"/g, "").trim());

    const pick = (col: string): number | null => {
      const idx = headers.indexOf(col);
      if (idx === -1 || idx >= latest.length) return null;
      const n = Number.parseFloat(latest[idx]);
      return Number.isFinite(n) ? Number(n.toFixed(2)) : null;
    };

    return {
      date: latest[0] || "",
      tbill1m: pick("1 Mo"),
      tbill3m: pick("3 Mo"),
      tbill6m: pick("6 Mo"),
    };
  } catch {
    return null;
  }
}

async function fetchFreshTradFi(): Promise<Omit<TradFiApiResponse, "cached">> {
  const [benchmark, etfResults] = await Promise.all([
    fetchTreasuryBenchmark(),
    Promise.allSettled(BINANCE_CASH_ETFS.map((e) => fetchSingleEtf(e))),
  ]);

  const etfs: TradFiEtfItem[] = [];
  for (const r of etfResults) {
    if (r.status === "fulfilled" && r.value) {
      etfs.push(r.value);
    }
  }

  etfs.sort((a, b) => b.return1Y - a.return1Y);

  return {
    updatedAt: new Date().toISOString(),
    benchmark,
    etfs,
  };
}

export async function getTradFiCashData(
  forceRefresh = false
): Promise<TradFiApiResponse> {
  const now = Date.now();
  if (!forceRefresh && cache && now - cache.timestamp < CACHE_TTL_MS) {
    return { ...cache.data, cached: true };
  }

  if (!inflight) {
    inflight = fetchFreshTradFi()
      .then((data) => {
        cache = { timestamp: Date.now(), data };
        return data;
      })
      .finally(() => {
        inflight = null;
      });
  }

  const data = await inflight;
  return { ...data, cached: false };
}
