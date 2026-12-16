export type UsdProductCategory =
  | "yield_stablecoin"
  | "tokenized_mmf"
  | "treasury_etf"
  | "short_bond_etf"
  | "synthetic_yield";

export interface TradFiEtfItem {
  symbol: string;
  name: string;
  cnSummary: string;
  category: "纯美债 T-Bills" | "浮息美债" | "期权合成短债" | "超短投资级债";
  productClass: "treasury_etf" | "short_bond_etf";
  price: number;
  changePct: number;
  return1Y: number; // %
  returnYtd: number | null; // %
  dividendYield: number | null; // %
  expenseRatio: string;
  aum: string;
  payoutFrequency: string;
  accrualStart: string;
  liquidity: string;
  sourceUrl: string;
}

export type RwaRouteType = "cex_yield_dollar" | "onchain_rwa";

export interface SubscribeLink {
  label: string;
  url: string;
}

export interface RwaYieldItem {
  id: string;
  symbol: string;
  name: string;
  issuer: string;
  route: RwaRouteType;
  productClass: "yield_stablecoin" | "tokenized_mmf" | "synthetic_yield";
  riskTag: "美债背书" | "去中心化储蓄" | "合约对冲策略（非美债）";
  isTreasuryBacked: boolean;
  apy: number; // %
  tvlUsd: number | null; // USD
  spotPrice: number | null; // live CEX spot price if tradeable on CEX
  spotVenues: string[]; // e.g. ["OKX", "Bybit", "Gate.io"]
  accessNote: string; // KYC / Web3 / 24/7 note
  accrualStart: string;
  liquidity: string;
  cnSummary: string;
  sourceUrl: string;
  subscribeLinks: SubscribeLink[];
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
  rwaProducts: RwaYieldItem[];
}

interface EtfCatalogEntry {
  symbol: string;
  cnSummary: string;
  category: TradFiEtfItem["category"];
}

// Route 1: Binance Wealth Management "现金管理" real US Treasury & short-duration ETFs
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

interface LlamaPoolMeta {
  id: string;
  poolId: string;
  symbol: string;
  name: string;
  issuer: string;
  route: RwaRouteType;
  productClass: RwaYieldItem["productClass"];
  riskTag: RwaYieldItem["riskTag"];
  isTreasuryBacked: boolean;
  spotVenues: string[];
  accessNote: string;
  accrualStart: string;
  liquidity: string;
  cnSummary: string;
  sourceUrl: string;
  subscribeLinks: SubscribeLink[];
}

// Route 2 & Route 3: Tokenized Treasury / Yield Dollars on CEX & On-Chain RWA (DefiLlama per-pool chart API)
const LLAMA_RWA_POOLS: LlamaPoolMeta[] = [
  {
    id: "ondo-usdy",
    poolId: "ac61ee82-2fe4-4f9b-a9cd-7fb33f598859",
    symbol: "USDY",
    name: "Ondo US Dollar Yield",
    issuer: "Ondo Finance",
    route: "cex_yield_dollar",
    productClass: "yield_stablecoin",
    riskTag: "美债背书",
    isTreasuryBacked: true,
    spotVenues: ["Bybit 现货", "Gate.io 现货", "链上"],
    accessNote: "交易所 USDT 7×24h 随买随卖 · 收益每日滚入币价",
    accrualStart: "买入即随净值逐日起息",
    liquidity: "7×24h 现货买卖 (T+0)",
    cnSummary: "短期美国国债与银行活期背书，净值随收益逐日递增（市价 > $1）",
    sourceUrl: "https://ondo.finance/usdy",
    subscribeLinks: [
      { label: "Bybit 购买", url: "https://www.bybit.com/en/trade/spot/USDY/USDT" },
      { label: "Gate 购买", url: "https://www.gate.com/zh/trade/USDY_USDT" },
    ],
  },
  {
    id: "bit-matrixdock-stbt",
    poolId: "723797ce-f2ec-49a9-8463-7e57e02b6ea5",
    symbol: "STBT",
    name: "BIT.com · Matrixdock 短期美债代币",
    issuer: "BIT.com (Matrixport / Matrixdock)",
    route: "cex_yield_dollar",
    productClass: "tokenized_mmf",
    riskTag: "美债背书",
    isTreasuryBacked: true,
    spotVenues: ["BIT.com RWA", "Matrixdock", "Ethereum"],
    accessNote: "新加坡 MAS 持牌机构生态 · 100% 6个月内美国国库券与逆回购",
    accrualStart: "美东银行工作日 T+1 每日 Rebase",
    liquidity: "≤$1M 支持 T+0（常规 T+1）",
    cnSummary: "BIT.com（原 Matrixport）生态旗舰美债 RWA，每日自动复利派息",
    sourceUrl: "https://www.bit.com/sg/invest/rwas#treasury",
    subscribeLinks: [
      { label: "BIT.com 认购", url: "https://www.bit.com/sg/invest/rwas#treasury" },
      { label: "Matrixdock", url: "https://www.matrixdock.com/stbt" },
    ],
  },
  {
    id: "ethena-susde",
    poolId: "66985a81-9c51-46ca-9977-42b4fe7bc6df",
    symbol: "sUSDe",
    name: "Ethena Staked USDe",
    issuer: "Ethena Labs",
    route: "cex_yield_dollar",
    productClass: "synthetic_yield",
    riskTag: "合约对冲策略（非美债）",
    isTreasuryBacked: false,
    spotVenues: ["Bybit 现货 USDe", "Gate.io / OKX", "链上质押"],
    accessNote: "非美债，收益来自现货+合约资金费率，熊市存在回落风险",
    accrualStart: "质押立即起息（每 8h 结算）",
    liquidity: "官方解押 T+7（现货 USDe 可 T+0）",
    cnSummary: "Delta 中性加密对冲生息美元，高收益但波动高于美债",
    sourceUrl: "https://app.ethena.fi/earn",
    subscribeLinks: [
      { label: "Bybit 买 USDe", url: "https://www.bybit.com/en/trade/spot/USDE/USDT" },
      { label: "Ethena 质押", url: "https://app.ethena.fi/earn" },
    ],
  },
  {
    id: "blackrock-buidl",
    poolId: "b663ca59-c7e6-4435-ae4a-28d339ce6a15",
    symbol: "BUIDL",
    name: "BlackRock USD Institutional Fund",
    issuer: "BlackRock / Securitize",
    route: "onchain_rwa",
    productClass: "tokenized_mmf",
    riskTag: "美债背书",
    isTreasuryBacked: true,
    spotVenues: ["Ethereum / Solana / BSC"],
    accessNote: "机构/合格投资者白名单 · 100% 现金、美债与回购",
    accrualStart: "美东工作日 T+1 起息（按月派发）",
    liquidity: "Circle 池 T+0 / 常规 T+1",
    cnSummary: "贝莱德官方链上美元货币市场基金，行业 RWA 利率风向标",
    sourceUrl: "https://securitize.io/blackrock/buidl",
    subscribeLinks: [
      { label: "Securitize 申购", url: "https://securitize.io/blackrock/buidl" },
    ],
  },
  {
    id: "sky-susds",
    poolId: "d8c4eff5-c8a9-46fc-a888-057c4c668e72",
    symbol: "sUSDS",
    name: "Sky Savings Rate (原 MakerDAO)",
    issuer: "Sky Protocol",
    route: "onchain_rwa",
    productClass: "yield_stablecoin",
    riskTag: "去中心化储蓄",
    isTreasuryBacked: true,
    spotVenues: ["OKX / Bybit Web3 钱包", "Ethereum / Arbitrum"],
    accessNote: "无 KYC · Web3 钱包直连、7×24h 随存随取",
    accrualStart: "存入即逐区块实时起息",
    liquidity: "7×24h 随时无损申赎 (T+0)",
    cnSummary: "底层混合美债 RWA 与加密超额抵押借贷，散户最易触达的链上美元储蓄",
    sourceUrl: "https://app.sky.money/?widget=savings",
    subscribeLinks: [
      { label: "Sky 去存入", url: "https://app.sky.money/?widget=savings" },
    ],
  },
  {
    id: "circle-usyc",
    poolId: "7c0a89c7-70cf-460c-b62e-cb278bf97e8f",
    symbol: "USYC",
    name: "Circle US Yield Coin",
    issuer: "Circle / Hashnote",
    route: "onchain_rwa",
    productClass: "tokenized_mmf",
    riskTag: "美债背书",
    isTreasuryBacked: true,
    spotVenues: ["BSC / Ethereum", "机构托管"],
    accessNote: "非美合格投资者 / 机构 KYC · T+0 赎回至 USDC",
    accrualStart: "美东工作日 T+1 起息",
    liquidity: "T+0 即时赎回至 USDC",
    cnSummary: "Circle 旗下短期美债与隔夜逆回购货币基金代币，TVL 稳居前列",
    sourceUrl: "https://www.circle.com/usyc",
    subscribeLinks: [
      { label: "Circle 申购", url: "https://www.circle.com/usyc" },
    ],
  },
  {
    id: "ondo-ousg",
    poolId: "7436db9b-2872-46c8-81a2-da6baff902b7",
    symbol: "OUSG",
    name: "Ondo Short-Term US Gov Treasuries",
    issuer: "Ondo Finance",
    route: "onchain_rwa",
    productClass: "tokenized_mmf",
    riskTag: "美债背书",
    isTreasuryBacked: true,
    spotVenues: ["Ethereum / XRPL"],
    accessNote: "合格买方 KYC · 底层直配贝莱德 BUIDL 等短期美债",
    accrualStart: "美东工作日 T+1 起息",
    liquidity: "24/7 即时赎回至 USDC (T+0)",
    cnSummary: "机构级链上短期美国国债基金，支持 24/7 即时铸造与赎回",
    sourceUrl: "https://ondo.finance/ousg",
    subscribeLinks: [
      { label: "Ondo 申购", url: "https://ondo.finance/ousg" },
    ],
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
  if (
    nodes.length < 3 ||
    !Array.isArray(nodes[1]?.data) ||
    !Array.isArray(nodes[2]?.data)
  ) {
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
    productClass:
      entry.category === "超短投资级债" ? "short_bond_etf" : "treasury_etf",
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
    accrualStart: "美股成交即享净值/分红权",
    liquidity: "24/5 随时买卖（T+1 交割）",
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

async function fetchOkxUsdg(): Promise<RwaYieldItem | null> {
  try {
    const [pageRes, tickerRes] = await Promise.all([
      fetch("https://www.okx.com/usdg", {
        headers: {
          "User-Agent": HEADERS["User-Agent"],
          Accept: "text/html,application/xhtml+xml",
        },
        signal: AbortSignal.timeout(8_000),
        cache: "no-store",
      }),
      fetch("https://www.okx.com/api/v5/market/ticker?instId=USDG-USDT", {
        headers: HEADERS,
        signal: AbortSignal.timeout(8_000),
        cache: "no-store",
      }).catch(() => null),
    ]);

    let apy: number | null = null;
    if (pageRes.ok) {
      const html = await pageRes.text();
      const m = html.match(/Earn up to\s*([\d.]+)%\s*APY\s*on\s*USDG/i);
      if (m) {
        const parsed = Number.parseFloat(m[1]);
        if (Number.isFinite(parsed) && parsed > 0) {
          apy = Number(parsed.toFixed(2));
        }
      }
    }

    let spotPrice: number | null = null;
    if (tickerRes && tickerRes.ok) {
      const tJson = (await tickerRes.json()) as {
        data?: Array<{ last?: string }>;
      };
      const p = Number.parseFloat(tJson.data?.[0]?.last ?? "");
      if (Number.isFinite(p) && p > 0) spotPrice = Number(p.toFixed(4));
    }

    if (apy === null) return null;

    return {
      id: "okx-usdg",
      symbol: "USDG",
      name: "Global Dollar (OKX 持仓生息)",
      issuer: "Paxos (MAS 合规)",
      route: "cex_yield_dollar",
      productClass: "yield_stablecoin",
      riskTag: "美债背书",
      isTreasuryBacked: true,
      apy,
      tvlUsd: null,
      spotPrice,
      spotVenues: ["OKX 持仓生息", "Bybit / Gate.io 现货"],
      accessNote: "无需锁仓或手动申购 · 持有 USDG 自动派息（地区合规为准）",
      accrualStart: "持仓次日快照起息（按周派发）",
      liquidity: "7×24h 随时买卖/提现 (T+0)",
      cnSummary: "Paxos 在新加坡 MAS 框架下发行，1:1 美元稳定币、底层以短期美债背书",
      sourceUrl: "https://www.okx.com/usdg",
      subscribeLinks: [
        { label: "OKX 生息", url: "https://www.okx.com/usdg" },
        { label: "OKX 买 USDG", url: "https://www.okx.com/zh-hans/trade-spot/usdg-usdt" },
      ],
    };
  } catch {
    return null;
  }
}

async function fetchCexSpotPrices(): Promise<Map<string, number>> {
  const prices = new Map<string, number>();
  const [bybitUsdy, bybitUsde, gateUsdy] = await Promise.allSettled([
    fetch("https://api.bybit.com/v5/market/tickers?category=spot&symbol=USDYUSDT", {
      headers: HEADERS,
      signal: AbortSignal.timeout(6_000),
      cache: "no-store",
    }).then((r) => (r.ok ? r.json() : null)),
    fetch("https://api.bybit.com/v5/market/tickers?category=spot&symbol=USDEUSDT", {
      headers: HEADERS,
      signal: AbortSignal.timeout(6_000),
      cache: "no-store",
    }).then((r) => (r.ok ? r.json() : null)),
    fetch("https://api.gateio.ws/api/v4/spot/tickers?currency_pair=USDY_USDT", {
      headers: HEADERS,
      signal: AbortSignal.timeout(6_000),
      cache: "no-store",
    }).then((r) => (r.ok ? r.json() : null)),
  ]);

  if (bybitUsdy.status === "fulfilled" && bybitUsdy.value?.result?.list?.[0]?.lastPrice) {
    const p = Number.parseFloat(bybitUsdy.value.result.list[0].lastPrice);
    if (Number.isFinite(p)) prices.set("USDY", Number(p.toFixed(4)));
  } else if (gateUsdy.status === "fulfilled" && Array.isArray(gateUsdy.value) && gateUsdy.value[0]?.last) {
    const p = Number.parseFloat(gateUsdy.value[0].last);
    if (Number.isFinite(p)) prices.set("USDY", Number(p.toFixed(4)));
  }

  if (bybitUsde.status === "fulfilled" && bybitUsde.value?.result?.list?.[0]?.lastPrice) {
    const p = Number.parseFloat(bybitUsde.value.result.list[0].lastPrice);
    if (Number.isFinite(p)) prices.set("sUSDe", Number(p.toFixed(4)));
  }

  return prices;
}

async function fetchLlamaRwaPool(
  meta: LlamaPoolMeta,
  spotPrices: Map<string, number>
): Promise<RwaYieldItem | null> {
  const res = await fetch(`https://yields.llama.fi/chart/${meta.poolId}`, {
    headers: HEADERS,
    signal: AbortSignal.timeout(8_000),
    cache: "no-store",
  });
  if (!res.ok) return null;
  const json = (await res.json()) as {
    data?: Array<{ apy?: number; tvlUsd?: number }>;
  };
  const latest = json.data?.[json.data.length - 1];
  if (!latest || typeof latest.apy !== "number" || !Number.isFinite(latest.apy)) {
    return null;
  }

  return {
    id: meta.id,
    symbol: meta.symbol,
    name: meta.name,
    issuer: meta.issuer,
    route: meta.route,
    productClass: meta.productClass,
    riskTag: meta.riskTag,
    isTreasuryBacked: meta.isTreasuryBacked,
    apy: Number(latest.apy.toFixed(2)),
    tvlUsd:
      typeof latest.tvlUsd === "number" && Number.isFinite(latest.tvlUsd)
        ? latest.tvlUsd
        : null,
    spotPrice: spotPrices.get(meta.symbol) ?? null,
    spotVenues: meta.spotVenues,
    accessNote: meta.accessNote,
    accrualStart: meta.accrualStart,
    liquidity: meta.liquidity,
    cnSummary: meta.cnSummary,
    sourceUrl: meta.sourceUrl,
    subscribeLinks: meta.subscribeLinks,
  };
}

async function fetchFreshTradFi(): Promise<Omit<TradFiApiResponse, "cached">> {
  const [benchmark, etfResults, okxUsdg, spotPrices] = await Promise.all([
    fetchTreasuryBenchmark(),
    Promise.allSettled(BINANCE_CASH_ETFS.map((e) => fetchSingleEtf(e))),
    fetchOkxUsdg(),
    fetchCexSpotPrices(),
  ]);

  const llamaResults = await Promise.allSettled(
    LLAMA_RWA_POOLS.map((meta) => fetchLlamaRwaPool(meta, spotPrices))
  );

  const etfs: TradFiEtfItem[] = [];
  for (const r of etfResults) {
    if (r.status === "fulfilled" && r.value) {
      etfs.push(r.value);
    }
  }
  etfs.sort((a, b) => b.return1Y - a.return1Y);

  const rwaProducts: RwaYieldItem[] = [];
  if (okxUsdg) rwaProducts.push(okxUsdg);
  for (const r of llamaResults) {
    if (r.status === "fulfilled" && r.value) {
      rwaProducts.push(r.value);
    }
  }
  rwaProducts.sort((a, b) => b.apy - a.apy);

  return {
    updatedAt: new Date().toISOString(),
    benchmark,
    etfs,
    rwaProducts,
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
