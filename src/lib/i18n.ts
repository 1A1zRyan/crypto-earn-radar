import { RatingInfo } from "@/lib/ratings";

export type Locale = "zh" | "en" | "fr";

export const LOCALES: Array<{ code: Locale; label: string; htmlLang: string }> = [
  { code: "zh", label: "中文", htmlLang: "zh-CN" },
  { code: "en", label: "EN", htmlLang: "en" },
  { code: "fr", label: "FR", htmlLang: "fr" },
];

export function getIntlLocale(locale: Locale): string {
  if (locale === "en") return "en-US";
  if (locale === "fr") return "fr-FR";
  return "zh-CN";
}

export interface UiStrings {
  pageTitle: string;
  brandSubtitle: string;
  liveBadge: string;
  rateBase: string;
  rateMax: string;
  paused: string;
  toggleAutoRefresh: string;
  refreshNow: string;
  dataSources: string;
  itemsUnit: string;
  ratingLegendBtn: string;
  bitcomTooltip: string;
  bitcomFixedLabel: string;
  totalPrefix: string;
  productsUnit: string;
  assetsUnit: string;
  updatedAt: string;
  fetchErrorPrefix: string;
  fetchErrorRetry: string;
  kpiBestStable: string;
  kpiBestTreasury: string;
  kpiBestBtc: string;
  kpiBestEth: string;
  subscribe: string;
  noData: string;
  loading: string;
  hintPrefix: string;
  hintBaseTitle: string;
  hintBaseDesc: string;
  hintMaxTitle: string;
  hintMaxDesc: string;
  matrixFlexibleOnly: string;

  // Matrix
  matrixTitle: string;
  matrixBadgeBase: string;
  matrixBadgeMax: string;
  matrixSubtitle: string;
  matrixScopeFlexible: string;
  matrixScopeAll: string;
  colAsset: string;
  colSpread: string;
  cellSubscribe: string;
  matrixExpandExtra: (count: number) => string;
  matrixCollapseExtra: string;

  // TradFi / RWA
  tradfiTitle: string;
  tradfiBadge3Routes: string;
  tradfiSubtitle: string;
  usTreasuryBenchmark: string;
  bannerCryptoUsdt: string;
  bannerCryptoBestFallback: string;
  bannerRoute1: string;
  bannerRoute1Max: string;
  bannerRoute23: string;
  bannerSpreadTitle: string;
  bannerTreasuryWins: string;
  bannerUsdtWins: string;
  tabAllRoutes: (count: number) => string;
  tabRoute1: (count: number) => string;
  tabRoute2: (count: number) => string;
  tabRoute3: (count: number) => string;
  route1Tag: string;
  route1Title: string;
  route1Path: string;
  route2Tag: string;
  route2Title: string;
  route2Sub: string;
  route3Tag: string;
  route3Title: string;
  route3Sub: string;
  colEtfAsset: string;
  colRwaAsset: string;
  colRating: string;
  colAccrualLiquidity: string;
  colLastPrice: string;
  colReturn1Y: string;
  colLiveApy: string;
  colVsUsdt: string;
  colFeeAum: string;
  colSpotTvl: string;
  colDirectSubscribe: string;
  loadingEtf: string;
  loadingRwa: string;
  liveApySub: string;
  stable1to1: string;
  div12mPrefix: string;
  navAccumulating: string;
  accrualPrefix: string;
  buyOnBinance: string;
  tradfiTip: string;
  bitcomLoginNote: string;
  bitcomBalancePlus: string;
  bitcomFixedIncome: string;

  // Calculator
  calcTitle: string;
  calcSubtitle: string;
  calcFlexOnly: string;
  calcCoinLabel: string;
  calcCoinPlaceholder: string;
  calcPrincipalLabel: (asset: string) => string;
  calcDaysLabel: string;
  calcDayUnit: string;
  calcOneYear: string;
  calcDaysChip: (d: number) => string;
  calcEmpty: (asset: string) => string;
  calcBestBadge: string;
  calcEffectiveApr: string;
  calcProjectedEarnings: (days: number) => string;
  calcBreakdownTooltip: string;
  calcDailyAvgPrefix: string;
  calcViewAllAsset: (asset: string) => string;
  calcPrincipalUsed: string;
  calcRefTitle: string;
  calcRefNote: string;
  calcRef1Y: string;
  calcRefApy: string;

  // Full table
  boardTitle: string;
  boardSubtitle: (count: number) => string;
  searchPlaceholder: string;
  filterCore: string;
  filterStable: string;
  filterBtcEth: string;
  filterAll: (hidden: number) => string;
  typeAll: string;
  typeFlexible: string;
  typeLocked: string;
  typeOnchain: string;
  hideSoldOut: string;
  colExchange: string;
  colProductType: string;
  colBaseApr: string;
  colMaxApr: string;
  colNotes: string;
  colAction: string;
  emptyTable: string;
  stableTag: string;
  soldOutTag: string;
  minAmountPrefix: string;
  loadMore: (remaining: number) => string;
  collapsedBarExpand: (hidden: number) => string;
  collapsedBarCollapse: string;

  // Drawer
  drawerTitle: (asset: string) => string;
  drawerCount: (count: number) => string;
  drawerClose: string;
  drawerHistoryTitle: string;
  drawerRangePrefix: string;
  drawerHistoryLoading: string;
  drawerHistoryEmpty: (asset: string) => string;
  drawerListHeading: string;
  drawerMaxTiered: (apr: string) => string;
  drawerBaseLabel: string;
  drawerTierDetails: string;
  drawerLiquidityPrefix: string;
  drawerNoMin: string;
  drawerGoSubscribe: string;

  // Footer
  footerLeft: string;
  footerRight: string;
}

export const DICTIONARY: Record<Locale, UiStrings> = {
  zh: {
    pageTitle: "EarnRadar — 数字货币交易所 Earn 实时收益看板",
    brandSubtitle: "Binance · OKX · Bybit · Gate.io · 美债 ETF & RWA 实时收益聚合",
    liveBadge: "Live",
    rateBase: "基础年化",
    rateMax: "最高阶梯",
    paused: "已暂停",
    toggleAutoRefresh: "切换自动刷新",
    refreshNow: "立即刷新",
    dataSources: "数据源状态",
    itemsUnit: "项",
    ratingLegendBtn: "评级说明",
    bitcomTooltip:
      "BIT.com（原 Matrixport）美债 STBT 已实时接入下方美元现金管理专区；Balance+ 活期与定期固收需登录官网查看实时报价",
    bitcomFixedLabel: "定期",
    totalPrefix: "共",
    productsUnit: "个产品",
    assetsUnit: "币种",
    updatedAt: "更新于",
    fetchErrorPrefix: "实时拉取遇到错误：",
    fetchErrorRetry: "（可点击右上角「立即刷新」重试）",
    kpiBestStable: "最优稳定币 (USDT/USDC)",
    kpiBestTreasury: "最优美债 ETF / RWA 美元",
    kpiBestBtc: "最优 BTC 收益",
    kpiBestEth: "最优 ETH 收益",
    subscribe: "去认购",
    noData: "暂无数据",
    loading: "加载中...",
    hintPrefix: "提示：",
    hintBaseTitle: "基础年化",
    hintBaseDesc: " 过滤小额加息噱头，适合真实资金对比；",
    hintMaxTitle: " 最高阶梯",
    hintMaxDesc: " 展示含小额加息的最高标称年化。",
    matrixFlexibleOnly: "KPI 与矩阵仅对比活期产品",

    matrixTitle: "核心币种跨所对比矩阵",
    matrixBadgeBase: "大额基础年化",
    matrixBadgeMax: "最高含加息年化",
    matrixSubtitle:
      "默认聚焦稳定币、BTC 与 ETH · 活期起息：Binance 下一分钟、OKX/Bybit/Gate 下一整点，均支持 T+0 随时申赎",
    matrixScopeFlexible: "仅统计活期产品",
    matrixScopeAll: "包含活期 / 定期 / 链上质押最优",
    colAsset: "币种",
    colSpread: "跨所利差",
    cellSubscribe: "认购",
    matrixExpandExtra: (c) => `展开其他 ${c} 个币种（SOL / BNB / XRP / DOGE 等）`,
    matrixCollapseExtra: "收起其他币种（仅看稳定币 / BTC / ETH）",

    tradfiTitle: "美元现金管理全景：美债 ETF · 交易所生息美元 · 链上 RWA",
    tradfiBadge3Routes: "3 大路线同屏对比",
    tradfiSubtitle:
      "覆盖 ① 币安券商直连真美债 ETF、② OKX / Bybit / Gate / BIT.com 7×24h 生息美元与美债代币、③ 贝莱德 / Sky / Circle / Ondo 链上美债 RWA",
    usTreasuryBenchmark: "美国财政部基准：",
    bannerCryptoUsdt: "交易所最优 USDT 活期（基础）",
    bannerCryptoBestFallback: "4 所最优",
    bannerRoute1: "① 真实美债 ETF（币安）",
    bannerRoute1Max: "最高",
    bannerRoute23: "②/③ 生息美元 & 美债 RWA",
    bannerSpreadTitle: "美债渠道较 USDT 活期最高超额",
    bannerTreasuryWins: "美债显著占优",
    bannerUsdtWins: "USDT 占优",
    tabAllRoutes: (n) => `全部 3 路线 (${n})`,
    tabRoute1: (n) => `① 币安真美债 ETF (${n})`,
    tabRoute2: (n) => `② 交易所生息美元 (${n})`,
    tabRoute3: (n) => `③ 链上美债 RWA (${n})`,
    route1Tag: "路线 ①",
    route1Title: "币安传统金融 · 精选短期美债 / 现金管理 ETF（券商直连真份额）",
    route1Path: "币安 App：理财 → 进阶 → 传统金融",
    route2Tag: "路线 ②",
    route2Title: "交易所生息美元 & 代币化美债（OKX / BIT.com / Bybit / Gate.io）",
    route2Sub: "含 OKX USDG、BIT.com Matrixdock STBT、Ondo USDY 等",
    route3Tag: "路线 ③",
    route3Title: "链上美债 RWA 协议（Web3 钱包直连 / 机构级基准）",
    route3Sub: "数据直连 DefiLlama 链上实时收益率与 TVL",
    colEtfAsset: "ETF 标的 / 底层说明",
    colRwaAsset: "标的 / 发行方",
    colRating: "评级",
    colAccrualLiquidity: "起息 / 流动性",
    colLastPrice: "最新市价",
    colReturn1Y: "近 1 年回报",
    colLiveApy: "实时年化",
    colVsUsdt: "较 USDT 活期",
    colFeeAum: "费率 / 规模",
    colSpotTvl: "现货价 / TVL",
    colDirectSubscribe: "直达认购",
    loadingEtf: "正在加载美债 ETF 实时行情...",
    loadingRwa: "正在加载实时年化...",
    liveApySub: "实时 APY",
    stable1to1: "1:1 美元稳定币",
    div12mPrefix: "12M派息",
    navAccumulating: "净值累积",
    accrualPrefix: "起息：",
    buyOnBinance: "币安购买",
    tradfiTip:
      "提示：路线 ① 适合追求最纯正合规美债 ETF（BOXX 不派息规避分红税）；路线 ② 含 OKX USDG、BIT.com STBT 与 Ondo USDY；路线 ③ 中 Sky sUSDS 无 KYC 散户可用。",
    bitcomLoginNote: "BIT.com（原 Matrixport）活期/定期需登录查看报价：",
    bitcomBalancePlus: "Balance+ 活期 ↗",
    bitcomFixedIncome: "定期固收 ↗",

    calcTitle: "智能阶梯收益计算器",
    calcSubtitle:
      "自动按各交易所小额加息上限与超额基础利率分段计算，还原大额投入的真实综合年化",
    calcFlexOnly: "仅对比活期产品",
    calcCoinLabel: "投入币种",
    calcCoinPlaceholder: "输入币种，如 USDT",
    calcPrincipalLabel: (a) => `投入数量 (${a || "TOKEN"})`,
    calcDaysLabel: "持有天数",
    calcDayUnit: "天",
    calcOneYear: "1 年",
    calcDaysChip: (d) => `${d} 天`,
    calcEmpty: (a) =>
      `未找到 ${a} 的可申购产品，试试切换其他币种或取消「仅对比活期产品」。`,
    calcBestBadge: "当前最优",
    calcEffectiveApr: "真实综合年化",
    calcProjectedEarnings: (d) => `预计 ${d} 天收益`,
    calcBreakdownTooltip: "查看阶梯拆解",
    calcDailyAvgPrefix: "分段计息拆解（日均约 +",
    calcViewAllAsset: (a) => `查看 ${a} 全部产品 →`,
    calcPrincipalUsed: "适用本金",
    calcRefTitle: "同额美元参考：美债 ETF & 生息美元 / 链上 RWA",
    calcRefNote: "无小额加息上限，大额资金收益稳定",
    calcRef1Y: "1年回报",
    calcRefApy: "实时 APY",

    boardTitle: "全市场实时 Earn 收益排行榜",
    boardSubtitle: (n) =>
      `共筛选出 ${n} 个产品，点击任意行可查看跨所明细与历史曲线`,
    searchPlaceholder: "搜索币种，如 USDT、BTC、ETH...",
    filterCore: "核心关注（稳定币 / BTC / ETH）",
    filterStable: "仅稳定币",
    filterBtcEth: "仅 BTC / ETH",
    filterAll: (h) => `展开全部币种 (+${h})`,
    typeAll: "全部期限",
    typeFlexible: "活期",
    typeLocked: "定期",
    typeOnchain: "链上质押",
    hideSoldOut: "隐藏已售罄",
    colExchange: "交易所",
    colProductType: "产品类型",
    colBaseApr: "基础年化",
    colMaxApr: "最高年化",
    colNotes: "备注 / 阶梯说明",
    colAction: "认购",
    emptyTable: "没有匹配条件的 Earn 产品，试试清空搜索词或放宽筛选条件。",
    stableTag: "稳定币",
    soldOutTag: "售罄",
    minAmountPrefix: "起投",
    loadMore: (r) => `加载更多（剩余 ${r} 条）`,
    collapsedBarExpand: (h) =>
      `已默认折叠其余 ${h} 个非核心币种产品 · 点击展开全市场`,
    collapsedBarCollapse: "收起其他币种（恢复仅看稳定币 / BTC / ETH）",

    drawerTitle: (a) => `${a} 全所理财对比`,
    drawerCount: (c) => `共收录 ${c} 个实时 Earn 产品`,
    drawerClose: "关闭",
    drawerHistoryTitle: "OKX 活期市场利率 48 小时趋势",
    drawerRangePrefix: "区间",
    drawerHistoryLoading: "加载历史利率数据...",
    drawerHistoryEmpty: (a) => `OKX 暂未提供 ${a} 的公开小时级历史利率数据`,
    drawerListHeading: "各交易所可申购产品（按基础年化排序）",
    drawerMaxTiered: (apr) => `最高 ${apr}% (阶梯)`,
    drawerBaseLabel: "基础年化",
    drawerTierDetails: "阶梯利率明细",
    drawerLiquidityPrefix: "流动性：",
    drawerNoMin: "无明确起投限制",
    drawerGoSubscribe: "前往认购",

    footerLeft:
      "EarnRadar · 数据直连 Binance / OKX / Bybit / Gate.io / 美国财政部 / DefiLlama 公开实时接口，仅供行情对比参考，不构成投资建议。",
    footerRight: "利率随市场供需实时波动，申购前请以各平台官网实际页面为准。",
  },

  en: {
    pageTitle: "EarnRadar — Live Crypto Exchange Earn & US Treasury Yield Dashboard",
    brandSubtitle:
      "Binance · OKX · Bybit · Gate.io · US Treasury ETFs & RWA Live Yield Aggregator",
    liveBadge: "Live",
    rateBase: "Base APR",
    rateMax: "Max Tier",
    paused: "Paused",
    toggleAutoRefresh: "Toggle auto-refresh",
    refreshNow: "Refresh",
    dataSources: "Live Feeds",
    itemsUnit: "items",
    ratingLegendBtn: "Ratings",
    bitcomTooltip:
      "BIT.com (formerly Matrixport) STBT Treasury RWA is tracked live below; Balance+ and Fixed Income require logging in on bit.com for live quotes.",
    bitcomFixedLabel: "Fixed",
    totalPrefix: "Total",
    productsUnit: "products",
    assetsUnit: "assets",
    updatedAt: "Updated",
    fetchErrorPrefix: "Live fetch failed: ",
    fetchErrorRetry: " (Click Refresh to retry)",
    kpiBestStable: "Best Stablecoin (USDT/USDC)",
    kpiBestTreasury: "Best US Treasury ETF / RWA USD",
    kpiBestBtc: "Best BTC Yield",
    kpiBestEth: "Best ETH Yield",
    subscribe: "Subscribe",
    noData: "No data",
    loading: "Loading...",
    hintPrefix: "Note: ",
    hintBaseTitle: "Base APR",
    hintBaseDesc:
      " filters out small-cap promotional tiers for fair large-capital comparison; ",
    hintMaxTitle: "Max Tier",
    hintMaxDesc: " shows headline APR including bonus caps.",
    matrixFlexibleOnly: "Flexible products only for KPIs & Matrix",

    matrixTitle: "Core Asset Cross-Exchange Matrix",
    matrixBadgeBase: "Large-Deposit Base APR",
    matrixBadgeMax: "Max Tiered APR",
    matrixSubtitle:
      "Focused on Stablecoins, BTC & ETH · Flexible accrual: Binance next min, OKX/Bybit/Gate next hour (all T+0 instant redeem)",
    matrixScopeFlexible: "Flexible products only",
    matrixScopeAll: "Includes Flexible / Fixed / On-Chain best",
    colAsset: "Asset",
    colSpread: "Spread",
    cellSubscribe: "Go",
    matrixExpandExtra: (c) => `Show ${c} more assets (SOL / BNB / XRP / DOGE...)`,
    matrixCollapseExtra: "Collapse altcoins (Stablecoins / BTC / ETH only)",

    tradfiTitle: "USD Cash Management Hub: Treasury ETFs · CEX Yield USD · On-Chain RWA",
    tradfiBadge3Routes: "3 Routes Side-by-Side",
    tradfiSubtitle:
      "Route ① Binance real US Treasury ETFs · Route ② OKX / Bybit / Gate / BIT.com 24/7 yield USD & tokenized T-Bills · Route ③ BlackRock / Sky / Circle / Ondo on-chain RWAs",
    usTreasuryBenchmark: "US Treasury Curve:",
    bannerCryptoUsdt: "Best CEX USDT Flexible (Base)",
    bannerCryptoBestFallback: "4 CEX Best",
    bannerRoute1: "① Real Treasury ETF (Binance)",
    bannerRoute1Max: "Top",
    bannerRoute23: "②/③ Yield USD & RWA",
    bannerSpreadTitle: "Max Treasury Spread vs USDT Flex",
    bannerTreasuryWins: "Treasuries lead",
    bannerUsdtWins: "USDT leads",
    tabAllRoutes: (n) => `All 3 Routes (${n})`,
    tabRoute1: (n) => `① Binance Treasury ETFs (${n})`,
    tabRoute2: (n) => `② CEX Yield USD (${n})`,
    tabRoute3: (n) => `③ On-Chain RWAs (${n})`,
    route1Tag: "Route ①",
    route1Title: "Binance TradFi · Featured Short-Term US Treasury & Cash ETFs",
    route1Path: "Binance App: Earn → Advanced → TradFi ETFs",
    route2Tag: "Route ②",
    route2Title: "CEX Yield Dollars & Tokenized T-Bills (OKX / BIT.com / Bybit / Gate.io)",
    route2Sub: "Includes OKX USDG, BIT.com Matrixdock STBT, Ondo USDY, etc.",
    route3Tag: "Route ③",
    route3Title: "On-Chain US Treasury RWA Protocols (Web3 & Institutional Benchmarks)",
    route3Sub: "Live on-chain APY & TVL via DefiLlama",
    colEtfAsset: "ETF / Underlying",
    colRwaAsset: "Asset / Issuer",
    colRating: "Rating",
    colAccrualLiquidity: "Accrual / Liquidity",
    colLastPrice: "Last Price",
    colReturn1Y: "1Y Return",
    colLiveApy: "Live APY",
    colVsUsdt: "vs USDT Flex",
    colFeeAum: "Fee / AUM",
    colSpotTvl: "Spot / TVL",
    colDirectSubscribe: "Subscribe",
    loadingEtf: "Loading US Treasury ETF data...",
    loadingRwa: "Loading live RWA APYs...",
    liveApySub: "Live APY",
    stable1to1: "1:1 USD Stablecoin",
    div12mPrefix: "12M Yield",
    navAccumulating: "Accumulating NAV",
    accrualPrefix: "Accrual: ",
    buyOnBinance: "Buy on Binance",
    tradfiTip:
      "Tip: Route ① gives direct regulated Treasury ETFs (BOXX avoids cash dividends); Route ② offers OKX USDG, BIT.com STBT & Ondo USDY; Route ③ Sky sUSDS requires no KYC.",
    bitcomLoginNote: "BIT.com (formerly Matrixport) Earn requires login:",
    bitcomBalancePlus: "Balance+ ↗",
    bitcomFixedIncome: "Fixed Income ↗",

    calcTitle: "Smart Tiered Yield Simulator",
    calcSubtitle:
      "Automatically splits principal across bonus caps and base tiers to compute true blended APR",
    calcFlexOnly: "Flexible products only",
    calcCoinLabel: "Asset",
    calcCoinPlaceholder: "Symbol, e.g. USDT",
    calcPrincipalLabel: (a) => `Amount (${a || "TOKEN"})`,
    calcDaysLabel: "Holding Period",
    calcDayUnit: "d",
    calcOneYear: "1 Year",
    calcDaysChip: (d) => `${d}d`,
    calcEmpty: (a) =>
      `No available products found for ${a}. Try another asset or uncheck "Flexible products only".`,
    calcBestBadge: "Best Pick",
    calcEffectiveApr: "Blended APR",
    calcProjectedEarnings: (d) => `Est. ${d}d Yield`,
    calcBreakdownTooltip: "Toggle tier breakdown",
    calcDailyAvgPrefix: "Tier breakdown (avg daily +",
    calcViewAllAsset: (a) => `View all ${a} products →`,
    calcPrincipalUsed: "Allocated",
    calcRefTitle: "USD Benchmark: US Treasury ETFs & RWA Yield Dollars",
    calcRefNote: "No small-deposit tier caps — consistent yield on large balances",
    calcRef1Y: "1Y Return",
    calcRefApy: "Live APY",

    boardTitle: "Live Exchange Earn Leaderboard",
    boardSubtitle: (n) =>
      `${n} products matched — click any row for cross-exchange comparison & 48h rate history`,
    searchPlaceholder: "Search symbol, e.g. USDT, BTC, ETH...",
    filterCore: "Core (Stablecoins / BTC / ETH)",
    filterStable: "Stablecoins",
    filterBtcEth: "BTC & ETH",
    filterAll: (h) => `Show All (+${h})`,
    typeAll: "All Terms",
    typeFlexible: "Flexible",
    typeLocked: "Fixed",
    typeOnchain: "On-Chain",
    hideSoldOut: "Hide Sold Out",
    colExchange: "Exchange",
    colProductType: "Product",
    colBaseApr: "Base APR",
    colMaxApr: "Max APR",
    colNotes: "Notes / Tiers",
    colAction: "Action",
    emptyTable: "No Earn products match your filters. Try clearing your search.",
    stableTag: "Stable",
    soldOutTag: "Sold Out",
    minAmountPrefix: "Min",
    loadMore: (r) => `Load More (${r} remaining)`,
    collapsedBarExpand: (h) =>
      `${h} non-core altcoin products collapsed by default · Click to expand all`,
    collapsedBarCollapse: "Collapse altcoins (Stablecoins / BTC / ETH only)",

    drawerTitle: (a) => `${a} Cross-Exchange Comparison`,
    drawerCount: (c) => `${c} live Earn products tracked`,
    drawerClose: "Close",
    drawerHistoryTitle: "OKX Flexible Market Rate — 48h Trend",
    drawerRangePrefix: "Range",
    drawerHistoryLoading: "Loading rate history...",
    drawerHistoryEmpty: (a) => `No public hourly OKX rate history available for ${a}`,
    drawerListHeading: "Available Products by Exchange (Sorted by Base APR)",
    drawerMaxTiered: (apr) => `Up to ${apr}% (Tiered)`,
    drawerBaseLabel: "Base APR",
    drawerTierDetails: "Tiered APR Schedule",
    drawerLiquidityPrefix: "Liquidity: ",
    drawerNoMin: "No explicit minimum",
    drawerGoSubscribe: "Subscribe",

    footerLeft:
      "EarnRadar · Live public feeds from Binance, OKX, Bybit, Gate.io, US Treasury & DefiLlama. Informational only — not investment advice.",
    footerRight:
      "Rates fluctuate in real time; always verify final terms on the official platform before subscribing.",
  },

  fr: {
    pageTitle: "EarnRadar — Rendements Crypto Earn & Bons du Trésor US en temps réel",
    brandSubtitle:
      "Binance · OKX · Bybit · Gate.io · ETF Bons du Trésor US & RWA en direct",
    liveBadge: "En direct",
    rateBase: "APR de base",
    rateMax: "APR max",
    paused: "En pause",
    toggleAutoRefresh: "Activer/désactiver l'actualisation auto",
    refreshNow: "Actualiser",
    dataSources: "Flux en direct",
    itemsUnit: "offres",
    ratingLegendBtn: "Notations",
    bitcomTooltip:
      "Le token Trésor US STBT de BIT.com (ex-Matrixport) est suivi en direct ci-dessous ; Balance+ et Fixed Income nécessitent une connexion sur bit.com.",
    bitcomFixedLabel: "Fixe",
    totalPrefix: "Total",
    productsUnit: "produits",
    assetsUnit: "actifs",
    updatedAt: "Mis à jour à",
    fetchErrorPrefix: "Erreur de chargement : ",
    fetchErrorRetry: " (Cliquez sur Actualiser pour réessayer)",
    kpiBestStable: "Meilleur Stablecoin (USDT/USDC)",
    kpiBestTreasury: "Meilleur ETF Trésor US / RWA USD",
    kpiBestBtc: "Meilleur rendement BTC",
    kpiBestEth: "Meilleur rendement ETH",
    subscribe: "Souscrire",
    noData: "Aucune donnée",
    loading: "Chargement...",
    hintPrefix: "Note : ",
    hintBaseTitle: "APR de base",
    hintBaseDesc:
      " filtre les bonus plafonnés pour comparer les gros montants ; ",
    hintMaxTitle: "APR max",
    hintMaxDesc: " inclut les paliers promotionnels.",
    matrixFlexibleOnly: "Produits flexibles uniquement (KPI et matrice)",

    matrixTitle: "Matrice comparative des actifs clés",
    matrixBadgeBase: "APR de base (gros montants)",
    matrixBadgeMax: "APR max (avec paliers)",
    matrixSubtitle:
      "Axé sur Stablecoins, BTC & ETH · Début des intérêts flexible : Binance min. suivante, OKX/Bybit/Gate heure suivante (retrait T+0)",
    matrixScopeFlexible: "Produits flexibles uniquement",
    matrixScopeAll: "Inclut Flexible / Fixe / On-Chain",
    colAsset: "Actif",
    colSpread: "Écart",
    cellSubscribe: "Accès",
    matrixExpandExtra: (c) =>
      `Afficher ${c} autres actifs (SOL / BNB / XRP / DOGE...)`,
    matrixCollapseExtra: "Masquer les altcoins (Stablecoins / BTC / ETH seuls)",

    tradfiTitle:
      "Gestion de trésorerie USD : ETF Trésor US · USD rémunérés CEX · RWA On-Chain",
    tradfiBadge3Routes: "3 voies comparées",
    tradfiSubtitle:
      "Voie ① ETF Trésor US réels via Binance · Voie ② USD rémunérés 24/7 OKX / Bybit / Gate / BIT.com · Voie ③ Protocoles RWA BlackRock / Sky / Circle / Ondo",
    usTreasuryBenchmark: "Courbe Trésor US :",
    bannerCryptoUsdt: "Meilleur USDT Flexible CEX (base)",
    bannerCryptoBestFallback: "Top 4 CEX",
    bannerRoute1: "① ETF Trésor US réel (Binance)",
    bannerRoute1Max: "Max",
    bannerRoute23: "②/③ USD rémunérés & RWA",
    bannerSpreadTitle: "Surperformance max vs USDT Flexible",
    bannerTreasuryWins: "Trésor US en tête",
    bannerUsdtWins: "USDT en tête",
    tabAllRoutes: (n) => `Toutes les 3 voies (${n})`,
    tabRoute1: (n) => `① ETF Trésor Binance (${n})`,
    tabRoute2: (n) => `② USD rémunérés CEX (${n})`,
    tabRoute3: (n) => `③ RWA On-Chain (${n})`,
    route1Tag: "Voie ①",
    route1Title: "Binance TradFi · ETF Bons du Trésor US & Trésorerie (parts réelles)",
    route1Path: "App Binance : Earn → Avancé → TradFi ETF",
    route2Tag: "Voie ②",
    route2Title: "USD rémunérés & Bons du Trésor tokenisés (OKX / BIT.com / Bybit / Gate)",
    route2Sub: "Inclut OKX USDG, BIT.com Matrixdock STBT, Ondo USDY, etc.",
    route3Tag: "Voie ③",
    route3Title: "Protocoles RWA Trésor US On-Chain (Web3 & institutionnels)",
    route3Sub: "APY et TVL en direct via DefiLlama",
    colEtfAsset: "ETF / Sous-jacent",
    colRwaAsset: "Actif / Émetteur",
    colRating: "Note",
    colAccrualLiquidity: "Début / Liquidité",
    colLastPrice: "Cours",
    colReturn1Y: "Perf. 1 an",
    colLiveApy: "APY direct",
    colVsUsdt: "vs USDT Flex",
    colFeeAum: "Frais / Encours",
    colSpotTvl: "Spot / TVL",
    colDirectSubscribe: "Souscrire",
    loadingEtf: "Chargement des ETF Trésor US...",
    loadingRwa: "Chargement des rendements RWA...",
    liveApySub: "APY direct",
    stable1to1: "Stablecoin USD 1:1",
    div12mPrefix: "Div. 12M",
    navAccumulating: "Capitalisation VL",
    accrualPrefix: "Début : ",
    buyOnBinance: "Acheter (Binance)",
    tradfiTip:
      "Conseil : Voie ① pour des ETF Trésor régulés (BOXX capitalise sans dividende) ; Voie ② pour OKX USDG, BIT.com STBT & Ondo USDY ; Voie ③ Sky sUSDS sans KYC.",
    bitcomLoginNote: "BIT.com (ex-Matrixport) Earn nécessite une connexion :",
    bitcomBalancePlus: "Balance+ ↗",
    bitcomFixedIncome: "Taux fixe ↗",

    calcTitle: "Simulateur intelligent de rendement par paliers",
    calcSubtitle:
      "Répartit automatiquement votre capital entre les plafonds bonifiés et le taux de base pour calculer l'APR réel",
    calcFlexOnly: "Produits flexibles uniquement",
    calcCoinLabel: "Actif",
    calcCoinPlaceholder: "Symbole, ex. USDT",
    calcPrincipalLabel: (a) => `Montant (${a || "ACTIF"})`,
    calcDaysLabel: "Durée",
    calcDayUnit: "j",
    calcOneYear: "1 an",
    calcDaysChip: (d) => `${d}j`,
    calcEmpty: (a) =>
      `Aucun produit disponible pour ${a}. Essayez un autre actif ou décochez « Produits flexibles uniquement ».`,
    calcBestBadge: "Meilleur choix",
    calcEffectiveApr: "APR réel pondéré",
    calcProjectedEarnings: (d) => `Gain estimé (${d}j)`,
    calcBreakdownTooltip: "Voir le détail par palier",
    calcDailyAvgPrefix: "Détail par palier (moy. jour +",
    calcViewAllAsset: (a) => `Voir tous les produits ${a} →`,
    calcPrincipalUsed: "Alloué",
    calcRefTitle: "Référence USD : ETF Bons du Trésor US & USD RWA",
    calcRefNote: "Sans plafond de petit dépôt — rendement stable sur gros montants",
    calcRef1Y: "Perf. 1 an",
    calcRefApy: "APY direct",

    boardTitle: "Classement complet Earn en temps réel",
    boardSubtitle: (n) =>
      `${n} produits affichés — cliquez sur une ligne pour le détail multi-plateformes et l'historique 48h`,
    searchPlaceholder: "Rechercher un symbole, ex. USDT, BTC, ETH...",
    filterCore: "Essentiels (Stablecoins / BTC / ETH)",
    filterStable: "Stablecoins",
    filterBtcEth: "BTC & ETH",
    filterAll: (h) => `Tout afficher (+${h})`,
    typeAll: "Toutes durées",
    typeFlexible: "Flexible",
    typeLocked: "Fixe",
    typeOnchain: "On-Chain",
    hideSoldOut: "Masquer épuisés",
    colExchange: "Plateforme",
    colProductType: "Produit",
    colBaseApr: "APR de base",
    colMaxApr: "APR max",
    colNotes: "Notes / Paliers",
    colAction: "Action",
    emptyTable: "Aucun produit ne correspond à vos filtres.",
    stableTag: "Stable",
    soldOutTag: "Épuisé",
    minAmountPrefix: "Min.",
    loadMore: (r) => `Charger plus (${r} restants)`,
    collapsedBarExpand: (h) =>
      `${h} produits altcoins masqués par défaut · Cliquer pour tout afficher`,
    collapsedBarCollapse: "Masquer les altcoins (Stablecoins / BTC / ETH seuls)",

    drawerTitle: (a) => `Comparatif ${a} multi-plateformes`,
    drawerCount: (c) => `${c} produits Earn en direct`,
    drawerClose: "Fermer",
    drawerHistoryTitle: "Taux de marché flexible OKX — Tendance 48h",
    drawerRangePrefix: "Plage",
    drawerHistoryLoading: "Chargement de l'historique...",
    drawerHistoryEmpty: (a) => `Aucun historique horaire public OKX pour ${a}`,
    drawerListHeading: "Produits disponibles par plateforme (triés par APR de base)",
    drawerMaxTiered: (apr) => `Jusqu'à ${apr}% (paliers)`,
    drawerBaseLabel: "APR de base",
    drawerTierDetails: "Grille des paliers d'intérêt",
    drawerLiquidityPrefix: "Liquidité : ",
    drawerNoMin: "Aucun minimum explicite",
    drawerGoSubscribe: "Souscrire",

    footerLeft:
      "EarnRadar · Flux publics en direct depuis Binance, OKX, Bybit, Gate.io, US Treasury et DefiLlama. À titre informatif uniquement — pas de conseil financier.",
    footerRight:
      "Les taux varient en temps réel ; vérifiez toujours les conditions finales sur la plateforme officielle.",
  },
};

/* ---------- Dynamic domain-field translators (instant zero-refetch i18n) ---------- */

export function localizeCategoryLabel(label: string, locale: Locale): string {
  if (locale === "zh") return label;
  const daysMatch = label.match(/(\d+)\s*天/);
  const d = daysMatch?.[1];

  if (label.startsWith("Simple Earn 活期")) return "Simple Earn Flexible";
  if (label.startsWith("Simple Earn 定期") && d) {
    return locale === "fr" ? `Simple Earn Fixe ${d}j` : `Simple Earn Fixed ${d}d`;
  }
  if (label.startsWith("简单赚币 活期")) return "Simple Earn Flexible";
  if (label.startsWith("简单赚币 定期") && d) {
    return locale === "fr" ? `Simple Earn Fixe ${d}j` : `Simple Earn Fixed ${d}d`;
  }
  if (label.startsWith("Easy Earn 活期")) return "Easy Earn Flexible";
  if (label.startsWith("Easy Earn 定期") && d) {
    return locale === "fr" ? `Easy Earn Fixe ${d}j` : `Easy Earn Fixed ${d}d`;
  }
  if (label.startsWith("链上质押 活期")) {
    return locale === "fr" ? "Staking On-Chain Flexible" : "On-Chain Flexible";
  }
  if (label.startsWith("链上质押") && d) {
    return locale === "fr" ? `Staking On-Chain ${d}j` : `On-Chain ${d}d`;
  }
  if (label.startsWith("余币宝 活期")) {
    return locale === "fr" ? "Simple Earn Flexible" : "Simple Earn Flexible";
  }
  return label;
}

export function localizeAccrual(text: string, locale: Locale): string {
  if (locale === "zh") return text;
  const map: Record<string, [string, string]> = {
    "下一分钟起息": ["Starts next minute", "Débute la min. suivante"],
    "实时利率下一分钟起息（加息次日 T+1）": [
      "Real-time: next min (Bonus: T+1)",
      "Base : min. suiv. (Bonus : J+1)",
    ],
    "次日 00:00 UTC (T+1)": ["Next day 00:00 UTC (T+1)", "Lendemain 00:00 UTC (J+1)"],
    "下一整点小时起息": ["Starts next full hour", "Débute à l'heure suivante"],
    "次日 (T+1) 起息": ["Starts next day (T+1)", "Débute le lendemain (J+1)"],
    "下一整点撮合起息": ["Next hour once matched", "Heure suivante (si prêté)"],
    "美股成交即享净值/分红权": [
      "Accrues upon US market fill",
      "Actif dès exécution US",
    ],
    "持仓次日快照起息（按周派发）": [
      "Daily snapshot (paid weekly)",
      "Capture quotidienne (payé/sem.)",
    ],
    "买入即随净值逐日起息": [
      "Daily NAV growth upon buy",
      "Croissance VL quotidienne",
    ],
    "美东银行工作日 T+1 每日 Rebase": [
      "US bank day T+1 daily rebase",
      "Rebase quotidien J+1 (US)",
    ],
    "质押立即起息（每 8h 结算）": [
      "Immediate on stake (8h epochs)",
      "Immédiat au staking (8h)",
    ],
    "美东工作日 T+1 起息（按月派发）": [
      "US business day T+1 (monthly)",
      "Jour ouvré US J+1 (mensuel)",
    ],
    "存入即逐区块实时起息": [
      "Real-time per block on deposit",
      "Temps réel par bloc dès dépôt",
    ],
    "美东工作日 T+1 起息": ["US business day T+1", "Jour ouvré US J+1"],
  };
  if (map[text]) return locale === "en" ? map[text][0] : map[text][1];
  return text;
}

export function localizeLiquidity(text: string, locale: Locale): string {
  if (locale === "zh") return text;

  const exact: Record<string, [string, string]> = {
    "随时申赎 (T+0 实时)": ["Instant Redeem (T+0)", "Retrait instantané (J+0)"],
    "到期 T+1（提前赎回 T+2~3 且扣息）": [
      "Maturity T+1 (Early: T+2~3, forfeits yield)",
      "Échéance J+1 (Anticipé J+2~3, perte d'intérêts)",
    ],
    "随时申请赎回 (T+0~T+1)": ["Redeem anytime (T+0~T+1)", "Retrait libre (J+0~J+1)"],
    "24/5 随时买卖（T+1 交割）": ["Trade 24/5 (T+1 settlement)", "Négociable 24/5 (règlement J+1)"],
    "7×24h 随时买卖/提现 (T+0)": ["24/7 Trade / Withdraw (T+0)", "Achat/retrait 24/7 (J+0)"],
    "7×24h 现货买卖 (T+0)": ["24/7 Spot Liquidity (T+0)", "Liquidité Spot 24/7 (J+0)"],
    "≤$1M 支持 T+0（常规 T+1）": ["T+0 up to $1M (Std T+1)", "J+0 jusqu'à 1 M$ (Std J+1)"],
    "官方解押 T+7（现货 USDe 可 T+0）": [
      "Unstake T+7 (Spot USDe T+0)",
      "Déstaking J+7 (Spot USDe J+0)",
    ],
    "Circle 池 T+0 / 常规 T+1": ["T+0 via Circle / Std T+1", "J+0 via Circle / Std J+1"],
    "7×24h 随时无损申赎 (T+0)": ["24/7 Instant Redeem (T+0)", "Retrait instantané 24/7 (J+0)"],
    "T+0 即时赎回至 USDC": ["T+0 Instant to USDC", "Rachat instantané J+0 en USDC"],
    "24/7 即时赎回至 USDC (T+0)": ["24/7 Instant to USDC (T+0)", "Rachat 24/7 en USDC (J+0)"],
  };
  if (exact[text]) return locale === "en" ? exact[text][0] : exact[text][1];

  const tDays = text.match(/赎回 T\+(\d+)/);
  if (tDays) {
    return locale === "en"
      ? `Redeem T+${tDays[1]} (~${tDays[1]}d)`
      : `Retrait J+${tDays[1]} (~${tDays[1]}j)`;
  }
  const hours = text.match(/约 (\d+) 小时到账/);
  if (hours) {
    return locale === "en" ? `~${hours[1]}h settlement` : `~${hours[1]}h de délai`;
  }
  const lockAuto = text.match(/锁仓 (\d+)天/);
  if (lockAuto) {
    return locale === "en"
      ? `Locked ${lockAuto[1]}d (auto-redeem)`
      : `Bloqué ${lockAuto[1]}j (auto-rachat)`;
  }
  return text;
}

export function localizeTierLabel(label: string, locale: Locale): string {
  if (locale === "zh") return label;
  if (label === "全额适用基础年化") {
    return locale === "en" ? "Full amount at Base APR" : "Montant total à l'APR de base";
  }
  if (label === "超出阶梯部分") {
    return locale === "en" ? "Above tier cap" : "Au-delà du plafond";
  }
  let out = label
    .replace(/^首\s+/, locale === "en" ? "First " : "Premiers ")
    .replace("(新用户180天奖励)", locale === "en" ? "(New User 180d Bonus)" : "(Bonus nouveaux 180j)")
    .replace("(市场实时出借)", locale === "en" ? "(Live Market Rate)" : "(Taux marché en direct)");
  return out;
}

export function localizeExtraNote(note: string | undefined, locale: Locale): string | undefined {
  if (!note || locale === "zh") return note;
  return note
    .replace("含小额阶梯加息，超额部分基础年化", locale === "en" ? "Tiered bonus; excess base APR" : "Bonus par paliers ; taux de base")
    .replace("阶梯加息，基础年化", locale === "en" ? "Tiered APR; base APR" : "Paliers ; APR de base")
    .replace("余币宝市场参考年化（不含限时活动加息）", locale === "en" ? "Market reference APR (excl. promos)" : "Taux de référence marché (hors promos)")
    .replace("借贷市场瞬时高利率，存在较大波动风险", locale === "en" ? "Volatile lending spike — high rate fluctuation" : "Pic de taux volatil — risque élevé")
    .replace("质押映射", locale === "en" ? "Staked token" : "Jeton staké")
    .replace("奖励活动:", locale === "en" ? "Bonus:" : "Bonus :")
    .replace("180 日内享", locale === "en" ? "180-day promo:" : "Promo 180j :")
    .replace("奖励年化 | 新用户专享", locale === "en" ? "APR | New users" : "APR | Nouveaux")
    .replace("超额", locale === "en" ? "excess" : "au-delà")
    .replace("首 ", locale === "en" ? "first " : "premiers ")
    .replace(" 享 ", locale === "en" ? " at " : " à ");
}

export function localizeEtfCategory(cat: string, locale: Locale): string {
  if (locale === "zh") return cat;
  const map: Record<string, [string, string]> = {
    "纯美债 T-Bills": ["Pure US T-Bills", "Bons du Trésor US"],
    "浮息美债": ["Floating-Rate Treasury", "Trésor US taux variable"],
    "期权合成短债": ["Box-Spread T-Bill", "Synthétique T-Bill (Box)"],
    "超短投资级债": ["Ultra-Short IG Bond", "Oblig. IG ultra-courtes"],
  };
  return map[cat] ? (locale === "en" ? map[cat][0] : map[cat][1]) : cat;
}

export function localizeEtfSummary(symbol: string, fallback: string, locale: Locale): string {
  if (locale === "zh") return fallback;
  const map: Record<string, [string, string]> = {
    SGOV: [
      "iShares 0–3M US T-Bills · Largest AUM & ultra-low 0.09% fee",
      "iShares Bons du Trésor US 0–3M · Leader en encours, frais 0,09%",
    ],
    BIL: [
      "SPDR 1–3M US T-Bills · Classic USD cash management ETF",
      "SPDR Bons du Trésor US 1–3M · ETF de trésorerie USD de référence",
    ],
    SHV: [
      "iShares <1Y US Treasuries · Slightly longer duration than SGOV",
      "iShares Trésor US <1 an · Duration légèrement supérieure à SGOV",
    ],
    BOXX: [
      "Box-spread options replicating T-Bills · No cash dividends (NAV compounding)",
      "Stratégie options Box Spread répliquant les T-Bills · Capitalisation sans dividende",
    ],
    USFR: [
      "WisdomTree Floating Rate Treasury Notes · Tracks short-end rates closely",
      "WisdomTree Trésor US à taux variable · Suit de près les taux courts",
    ],
    ICSH: [
      "BlackRock active ultra-short bond · T-Bills + high-grade commercial paper",
      "BlackRock oblig. ultra-courtes actives · Bons du Trésor + billets de trésorerie IG",
    ],
    MINT: [
      "PIMCO Enhanced Short Maturity · Active high-grade short corporate credit",
      "PIMCO gestion active ultra-courte · Crédit d'entreprise haute qualité",
    ],
    JPST: [
      "JPMorgan Ultra-Short Income · Active investment-grade cash enhancement",
      "JPMorgan revenu ultra-court · Trésorerie active Investment Grade",
    ],
  };
  return map[symbol] ? (locale === "en" ? map[symbol][0] : map[symbol][1]) : fallback;
}

export function localizePayoutFreq(freq: string, locale: Locale): string {
  if (locale === "zh") return freq;
  if (freq.includes("不派息")) {
    return locale === "en" ? "Accumulating (no dividend)" : "Capitalisant (sans dividende)";
  }
  if (freq.includes("按月")) return locale === "en" ? "Monthly dividend" : "Dividende mensuel";
  if (freq.includes("按季")) return locale === "en" ? "Quarterly dividend" : "Dividende trimestriel";
  return freq;
}

export function localizeRwaRiskTag(tag: string, locale: Locale): string {
  if (locale === "zh") return tag;
  const map: Record<string, [string, string]> = {
    "美债背书": ["Treasury-Backed", "Adossé Trésor US"],
    "去中心化储蓄": ["DeFi Savings", "Épargne DeFi"],
    "合约对冲策略（非美债）": ["Delta-Neutral (Non-Treasury)", "Delta-Neutre (Hors Trésor)"],
  };
  return map[tag] ? (locale === "en" ? map[tag][0] : map[tag][1]) : tag;
}

export function localizeRwaSummary(symbol: string, fallback: string, locale: Locale): string {
  if (locale === "zh") return fallback;
  const map: Record<string, [string, string]> = {
    USDG: [
      "Paxos MAS-regulated 1:1 USD stablecoin backed by short-term US T-Bills",
      "Stablecoin USD 1:1 régulé MAS (Paxos), adossé aux Bons du Trésor US",
    ],
    USDY: [
      "Backed by short-term US Treasuries & bank deposits; price accrues daily (> $1)",
      "Adossé aux Bons du Trésor US et dépôts bancaires ; valeur croissante (> 1 $)",
    ],
    STBT: [
      "BIT.com (Matrixport / Matrixdock) flagship US T-Bill RWA with daily rebase",
      "RWA Trésor US phare de BIT.com (Matrixdock) avec rebase quotidien",
    ],
    sUSDe: [
      "Delta-neutral crypto funding-rate strategy — higher yield & higher volatility",
      "Stratégie delta-neutre sur taux de financement — rendement et risque plus élevés",
    ],
    BUIDL: [
      "BlackRock official on-chain USD money market fund (100% cash, T-Bills & repo)",
      "Fonds monétaire on-chain officiel BlackRock (100% cash, T-Bills et repo)",
    ],
    sUSDS: [
      "Sky (ex-MakerDAO) decentralized USD savings backed by RWAs & overcollateralized crypto",
      "Épargne USD décentralisée Sky (ex-MakerDAO), sans KYC, adossée RWA + crypto",
    ],
    USYC: [
      "Circle / Hashnote short-term US Treasury & reverse-repo money market token",
      "Jeton monétaire Circle / Hashnote adossé aux Bons du Trésor US et repo",
    ],
    OUSG: [
      "Institutional on-chain short-term US Gov Bond fund allocating into BlackRock BUIDL",
      "Fonds obligataire US court terme on-chain investi dans BlackRock BUIDL",
    ],
  };
  return map[symbol] ? (locale === "en" ? map[symbol][0] : map[symbol][1]) : fallback;
}

export function localizeVenue(v: string, locale: Locale): string {
  if (locale === "zh") return v;
  return v
    .replace("持仓生息", locale === "en" ? "Auto Earn" : "Intérêts auto")
    .replace("现货 USDe", locale === "en" ? "Spot USDe" : "Spot USDe")
    .replace("现货", "Spot")
    .replace("链上质押", locale === "en" ? "On-Chain Stake" : "Staking On-Chain")
    .replace("链上", "On-Chain")
    .replace("Web3 钱包", locale === "en" ? "Web3 Wallet" : "Portefeuille Web3")
    .replace("机构托管", locale === "en" ? "Institutional" : "Institutionnel");
}

export function localizeSubscribeLabel(label: string, locale: Locale): string {
  if (locale === "zh") return label;
  const map: Record<string, [string, string]> = {
    "OKX 生息": ["OKX Earn", "OKX Earn"],
    "OKX 买 USDG": ["Buy on OKX", "Acheter (OKX)"],
    "Bybit 购买": ["Buy on Bybit", "Acheter (Bybit)"],
    "Gate 购买": ["Buy on Gate", "Acheter (Gate)"],
    "BIT.com 认购": ["BIT.com RWA", "BIT.com RWA"],
    "Bybit 买 USDe": ["Buy on Bybit", "Acheter (Bybit)"],
    "Ethena 质押": ["Stake Ethena", "Staker Ethena"],
    "Securitize 申购": ["Securitize", "Securitize"],
    "Sky 去存入": ["Deposit Sky", "Déposer Sky"],
    "Circle 申购": ["Circle USYC", "Circle USYC"],
    "Ondo 申购": ["Ondo OUSG", "Ondo OUSG"],
    "去认购": ["Subscribe", "Souscrire"],
  };
  return map[label] ? (locale === "en" ? map[label][0] : map[label][1]) : label;
}

export function localizeRating(rating: RatingInfo, locale: Locale): RatingInfo {
  if (locale === "zh") return rating;
  const riskMap: Record<RatingInfo["riskLabel"], [string, string]> = {
    "极低风险": ["Very Low Risk", "Risque très faible"],
    "低风险": ["Low Risk", "Risque faible"],
    "中低风险": ["Low-Med Risk", "Risque modéré-bas"],
    "中等风险": ["Medium Risk", "Risque modéré"],
    "中高风险": ["Med-High Risk", "Risque élevé"],
  };

  const gradeSummary: Record<string, [string, string]> = {
    AAA: [
      "SEC-registered pure US Treasury ETF (T-Bills / FRN), minimal duration and highest credit quality.",
      "ETF Bons du Trésor US enregistré SEC, duration minimale et qualité de crédit maximale.",
    ],
    "AAA-": [
      "BlackRock official on-chain Treasury money market fund (100% cash, T-Bills & repo).",
      "Fonds monétaire on-chain officiel BlackRock (100% cash, Bons du Trésor et repo).",
    ],
    "AA+": [
      "US Treasury-backed SEC ETF or regulated short-term T-Bill RWA with bankruptcy-remote custody.",
      "ETF SEC ou RWA Bons du Trésor US régulé avec ségrégation d'actifs.",
    ],
    AA: [
      "Top-tier exchange (Proof of Reserves) or regulated investment-grade short-duration USD product.",
      "Plateforme de premier plan (Preuve de Réserves) ou produit USD court terme régulé.",
    ],
    "AA-": [
      "Leading exchange with transparent zk-STARK PoR or Treasury-backed tokenized yield dollar.",
      "Plateforme majeure avec PoR zk-STARK transparente ou USD tokenisé adossé au Trésor.",
    ],
    "A+": [
      "Major global exchange with published PoR or top decentralized RWA savings protocol (Sky).",
      "Plateforme majeure avec PoR publiée ou protocole d'épargne RWA décentralisé majeur (Sky).",
    ],
    A: [
      "Established multi-asset exchange with ZK Proof of Reserves; long-tail pools can be volatile.",
      "Plateforme établie avec PoR ZK ; les marchés de prêt longue traîne peuvent fluctuer.",
    ],
    "A-": [
      "Exchange-routed on-chain staking carrying smart contract, protocol and unbonding-period risks.",
      "Staking on-chain via plateforme incluant risques de smart contract et délai de déblocage.",
    ],
    "B+": [
      "Higher-risk strategy (crypto perpetual funding-rate hedge or volatile high-APR lending spike).",
      "Stratégie plus risquée (taux de financement perpétuels ou pic de prêt volatil).",
    ],
  };

  const summaryPair = gradeSummary[rating.grade];
  return {
    ...rating,
    riskLabel: (locale === "en"
      ? riskMap[rating.riskLabel][0]
      : riskMap[rating.riskLabel][1]) as RatingInfo["riskLabel"],
    summary: summaryPair
      ? locale === "en"
        ? summaryPair[0]
        : summaryPair[1]
      : rating.summary,
  };
}

export function getRatingLegend(locale: Locale) {
  if (locale === "zh") {
    return [
      {
        grade: "AAA / AA+",
        risk: "极低风险",
        desc: "SEC 注册纯美债 ETF（SGOV/BIL/BOXX）及贝莱德/Circle/BIT.com 合规美债基金",
        toneClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/35",
      },
      {
        grade: "AA / AA-",
        risk: "低风险",
        desc: "头部交易所（Binance/OKX）活期理财、投资级超短债 ETF 及合规美债稳定币",
        toneClass: "bg-cyan-500/15 text-cyan-300 border-cyan-500/35",
      },
      {
        grade: "A+ / A",
        risk: "中低风险",
        desc: "主流交易所（Bybit/Gate.io）活期理财及头部去中心化美债储蓄协议（Sky sUSDS）",
        toneClass: "bg-sky-500/15 text-sky-300 border-sky-500/35",
      },
      {
        grade: "A- / B+",
        risk: "中 / 中高风险",
        desc: "交易所代投链上质押、高波动借贷池或合约资金费率策略（如 sUSDe，非美债）",
        toneClass: "bg-rose-500/15 text-rose-300 border-rose-500/35",
      },
    ];
  }
  if (locale === "en") {
    return [
      {
        grade: "AAA / AA+",
        risk: "Very Low Risk",
        desc: "SEC-registered pure US Treasury ETFs (SGOV/BIL/BOXX) & BlackRock/Circle/BIT.com T-Bill funds",
        toneClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/35",
      },
      {
        grade: "AA / AA-",
        risk: "Low Risk",
        desc: "Tier-1 exchanges (Binance/OKX) flexible earn, IG ultra-short ETFs & regulated USDG/USDY",
        toneClass: "bg-cyan-500/15 text-cyan-300 border-cyan-500/35",
      },
      {
        grade: "A+ / A",
        risk: "Low-Med Risk",
        desc: "Major exchanges (Bybit/Gate.io) flexible earn & leading decentralized RWA savings (Sky sUSDS)",
        toneClass: "bg-sky-500/15 text-sky-300 border-sky-500/35",
      },
      {
        grade: "A- / B+",
        risk: "Med / Med-High",
        desc: "On-chain staking vaults, volatile lending spikes, or perp funding-rate strategies (e.g. sUSDe)",
        toneClass: "bg-rose-500/15 text-rose-300 border-rose-500/35",
      },
    ];
  }
  return [
    {
      grade: "AAA / AA+",
      risk: "Risque très faible",
      desc: "ETF Bons du Trésor US SEC (SGOV/BIL/BOXX) et fonds Trésor BlackRock/Circle/BIT.com",
      toneClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/35",
    },
    {
      grade: "AA / AA-",
      risk: "Risque faible",
      desc: "Plateformes leaders (Binance/OKX) flexible, ETF oblig. IG courtes et USDG/USDY régulés",
      toneClass: "bg-cyan-500/15 text-cyan-300 border-cyan-500/35",
    },
    {
      grade: "A+ / A",
      risk: "Risque modéré-bas",
      desc: "Plateformes majeures (Bybit/Gate.io) flexible et épargne RWA décentralisée (Sky sUSDS)",
      toneClass: "bg-sky-500/15 text-sky-300 border-sky-500/35",
    },
    {
      grade: "A- / B+",
      risk: "Modéré / Élevé",
      desc: "Staking on-chain, pics de prêt volatils ou stratégies funding-rate perpétuels (ex. sUSDe)",
      toneClass: "bg-rose-500/15 text-rose-300 border-rose-500/35",
    },
  ];
}

export interface ProductClassMeta {
  code:
    | "yield_stablecoin"
    | "tokenized_mmf"
    | "treasury_etf"
    | "short_bond_etf"
    | "synthetic_yield";
  label: string;
  shortLabel: string;
  description: string;
  badgeClass: string;
}

export function getUsdProductClassMeta(
  code: ProductClassMeta["code"],
  locale: Locale
): ProductClassMeta {
  const table: Record<
    ProductClassMeta["code"],
    {
      zh: [string, string, string];
      en: [string, string, string];
      fr: [string, string, string];
      badgeClass: string;
    }
  > = {
    yield_stablecoin: {
      zh: [
        "生息稳定币",
        "生息稳定币",
        "持币自动派息或净值每日递增，像普通稳定币一样 7×24h 自由流通（如 USDG / USDY / sUSDS）",
      ],
      en: [
        "Yield-Bearing Stablecoin",
        "Yield Stablecoin",
        "Holds or accrues yield directly in-token with 24/7 liquid transferability (e.g. USDG / USDY / sUSDS)",
      ],
      fr: [
        "Stablecoin rémunéré",
        "Stablecoin rémunéré",
        "Génère des intérêts directement par détention ou croissance de VL, transférable 24/7 (USDG / USDY / sUSDS)",
      ],
      badgeClass: "bg-cyan-500/15 text-cyan-300 border-cyan-500/35",
    },
    tokenized_mmf: {
      zh: [
        "申购型 MMF 货币基金代币",
        "申购型 MMF",
        "合规货币市场基金（MMF）份额上链，底层 100% 短期美债与逆回购，通常需 KYC/白名单申购赎回（如 BUIDL / STBT / USYC / OUSG）",
      ],
      en: [
        "Tokenized MMF (Subscribable)",
        "MMF Token",
        "On-chain shares of regulated Treasury Money Market Funds (100% T-Bills & repo), subscribed/redeemed via issuer or whitelist",
      ],
      fr: [
        "Fonds monétaire tokenisé (MMF)",
        "Token MMF",
        "Parts on-chain de fonds monétaires régulés (100% Bons du Trésor US & repo), souscription/rachat via émetteur",
      ],
      badgeClass: "bg-violet-500/15 text-violet-300 border-violet-500/35",
    },
    treasury_etf: {
      zh: [
        "场内纯美债 ETF",
        "美债 ETF",
        "美国 SEC 注册场内 ETF，底层为 0–12 个月美国国库券、浮息美债或箱式期权短债（如 SGOV / BIL / SHV / USFR / BOXX）",
      ],
      en: [
        "US Treasury ETF (Listed)",
        "Treasury ETF",
        "SEC-registered exchange-traded funds holding short-term US T-Bills, FRNs, or box-spread equivalents",
      ],
      fr: [
        "ETF Bons du Trésor US (coté)",
        "ETF Trésor US",
        "ETF cotés régulés SEC investis en Bons du Trésor US court terme, FRN ou équivalent Box Spread",
      ],
      badgeClass: "bg-amber-500/15 text-amber-300 border-amber-500/35",
    },
    short_bond_etf: {
      zh: [
        "超短信用债 / 现金增强 ETF",
        "超短债 ETF",
        "主动管理超短期投资级债券 ETF，配置高评级企业短债与商票，收益略高于纯国债（如 MINT / JPST / ICSH）",
      ],
      en: [
        "Ultra-Short Bond ETF",
        "Short Bond ETF",
        "Actively managed investment-grade ultra-short bond ETFs with corporate paper & slightly higher yield",
      ],
      fr: [
        "ETF Oblig. ultra-courtes (IG)",
        "ETF Oblig. courtes",
        "ETF actifs d'obligations Investment Grade ultra-courtes offrant un léger supplément de rendement",
      ],
      badgeClass: "bg-sky-500/15 text-sky-300 border-sky-500/35",
    },
    synthetic_yield: {
      zh: [
        "合成对冲生息美元（非美债）",
        "合成对冲美元",
        "非美债资产，依靠加密现货多头 + 永续合约空头资金费率套利产生收益（如 Ethena sUSDe）",
      ],
      en: [
        "Synthetic Yield USD (Non-Treasury)",
        "Synthetic USD",
        "Non-Treasury crypto delta-neutral funding-rate yield token (e.g. Ethena sUSDe)",
      ],
      fr: [
        "USD synthétique (Hors Trésor)",
        "USD synthétique",
        "Stratégie crypto delta-neutre sur taux de financement perpétuels, non adossée au Trésor (ex. sUSDe)",
      ],
      badgeClass: "bg-rose-500/15 text-rose-300 border-rose-500/35",
    },
  };

  const entry = table[code];
  const [label, shortLabel, description] = entry[locale];
  return {
    code,
    label,
    shortLabel,
    description,
    badgeClass: entry.badgeClass,
  };
}

export function getCexEarnClassMeta(
  productType: "flexible" | "locked" | "onchain",
  locale: Locale
): { label: string; badgeClass: string; tooltip: string } {
  if (productType === "flexible") {
    return {
      label:
        locale === "zh"
          ? "活期借贷"
          : locale === "en"
          ? "CEX Flexible"
          : "Flexible CEX",
      badgeClass: "bg-emerald-500/10 text-emerald-300 border-emerald-500/25",
      tooltip:
        locale === "zh"
          ? "交易所活期理财：底层撮合杠杆借币需求，支持随时申赎"
          : locale === "en"
          ? "Exchange flexible lending pool matched with margin borrowers; instant redemption"
          : "Prêt flexible sur plateforme adossé à la demande sur marge ; retrait instantané",
    };
  }
  if (productType === "locked") {
    return {
      label:
        locale === "zh"
          ? "定期锁仓"
          : locale === "en"
          ? "Fixed Lockup"
          : "Bloqué fixe",
      badgeClass: "bg-sky-500/10 text-sky-300 border-sky-500/25",
      tooltip:
        locale === "zh"
          ? "交易所定期锁仓产品：锁定固定天数获取较高年化"
          : locale === "en"
          ? "Fixed-term locked deposit earning higher APR over a set duration"
          : "Dépôt bloqué à terme fixe offrant un rendement supérieur sur durée définie",
    };
  }
  return {
    label:
      locale === "zh"
        ? "链上代投"
        : locale === "en"
        ? "On-Chain Vault"
        : "Vault On-Chain",
    badgeClass: "bg-violet-500/10 text-violet-300 border-violet-500/25",
    tooltip:
      locale === "zh"
        ? "交易所代理申购的链上质押或 DeFi 收益协议"
        : locale === "en"
        ? "Exchange-routed on-chain staking or DeFi yield strategy"
        : "Staking on-chain ou protocole DeFi accessible via la plateforme",
  };
}
