"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowDownUp,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Landmark,
  Layers,
  Radar,
  RefreshCw,
  Search,
  Sparkles,
  XCircle,
} from "lucide-react";
import {
  EarnApiResponse,
  EarnProduct,
  ExchangeId,
  EXCHANGE_META,
  isCoreAsset,
  ProductType,
  STABLECOINS,
} from "@/lib/types";
import { TradFiApiResponse } from "@/lib/tradfi";
import {
  EXCHANGE_RATINGS,
  getEarnProductRating,
  getEtfRating,
  getRwaRating,
  RATING_LEGEND,
} from "@/lib/ratings";
import { ExchangeBadge } from "@/components/ExchangeBadge";
import { RatingBadge } from "@/components/RatingBadge";
import { ComparisonMatrix } from "@/components/ComparisonMatrix";
import { TradFiCashSection } from "@/components/TradFiCashSection";
import { YieldCalculator } from "@/components/YieldCalculator";
import { AssetDetailDrawer } from "@/components/AssetDetailDrawer";

type AssetGroup = "core" | "stable" | "btc_eth" | "all";
type SortKey = "baseApr" | "apr" | "asset" | "duration";

const ALL_EXCHANGES: ExchangeId[] = ["binance", "okx", "bybit", "gate"];

interface EarnDashboardProps {
  initialData: EarnApiResponse | null;
  initialTradFi: TradFiApiResponse | null;
}

export function EarnDashboard({
  initialData,
  initialTradFi,
}: EarnDashboardProps) {
  const [data, setData] = useState<EarnApiResponse | null>(initialData);
  const [tradfi, setTradfi] = useState<TradFiApiResponse | null>(initialTradFi);
  const [loading, setLoading] = useState(!initialData);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [countdown, setCountdown] = useState(60);

  // Global view mode
  const [rateMode, setRateMode] = useState<"base" | "max">("base");
  const [matrixFlexibleOnly, setMatrixFlexibleOnly] = useState(true);

  // Table filters — default to core assets (Stablecoins + BTC + ETH); other coins collapsed
  const [search, setSearch] = useState("");
  const [assetGroup, setAssetGroup] = useState<AssetGroup>("core");
  const [selectedExchanges, setSelectedExchanges] =
    useState<ExchangeId[]>(ALL_EXCHANGES);
  const [productType, setProductType] = useState<"all" | ProductType>("all");
  const [hideSoldOut, setHideSoldOut] = useState(true);
  const [sortKey, setSortKey] = useState<SortKey>("baseApr");
  const [sortDir, setSortDir] = useState<"desc" | "asc">("desc");
  const [visibleCount, setVisibleCount] = useState(40);

  // Detail drawer & rating legend
  const [selectedAsset, setSelectedAsset] = useState<string | null>(null);
  const [showRatingLegend, setShowRatingLegend] = useState(false);

  const fetchData = useCallback(async (force = false) => {
    setRefreshing(true);
    setError(null);
    try {
      const [res, tradfiRes] = await Promise.all([
        fetch(`/api/earn${force ? "?refresh=1" : ""}`, { cache: "no-store" }),
        fetch(`/api/tradfi${force ? "?refresh=1" : ""}`, { cache: "no-store" }).catch(
          () => null
        ),
      ]);
      if (!res.ok) {
        throw new Error(`API HTTP ${res.status}`);
      }
      const json = (await res.json()) as EarnApiResponse;
      setData(json);
      if (tradfiRes && tradfiRes.ok) {
        const tradfiJson = (await tradfiRes.json()) as TradFiApiResponse;
        setTradfi(tradfiJson);
      }
      setCountdown(60);
    } catch (err) {
      setError(err instanceof Error ? err.message : "加载实时数据失败");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!initialData) {
      fetchData(false);
    }
  }, [initialData, fetchData]);

  useEffect(() => {
    if (!autoRefresh) return;
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          fetchData(true);
          return 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [autoRefresh, fetchData]);

  const products = useMemo(() => data?.products ?? [], [data]);

  const bestCryptoUsdtFlex = useMemo(() => {
    let best: EarnProduct | null = null;
    for (const p of products) {
      if (
        p.asset === "USDT" &&
        p.productType === "flexible" &&
        p.status === "available"
      ) {
        if (!best || p.baseApr > best.baseApr) best = p;
      }
    }
    return best;
  }, [products]);

  // Top KPI highlights — focused on Stablecoins, US Treasury / RWA USD, BTC, and ETH
  const highlights = useMemo(() => {
    const available = products.filter(
      (p) =>
        p.status === "available" &&
        (!matrixFlexibleOnly || p.productType === "flexible")
    );

    const pickBest = (predicate: (p: EarnProduct) => boolean) => {
      let best: EarnProduct | null = null;
      for (const p of available) {
        if (!predicate(p)) continue;
        const r = rateMode === "base" ? p.baseApr : p.apr;
        const bestR = best ? (rateMode === "base" ? best.baseApr : best.apr) : -1;
        if (r > bestR) best = p;
      }
      return best;
    };

    const bestEtf = tradfi?.etfs?.[0] ?? null;
    const bestTreasuryRwa =
      tradfi?.rwaProducts?.find((r) => r.isTreasuryBacked) ?? null;
    const useRwaOverEtf =
      bestTreasuryRwa &&
      (!bestEtf || bestTreasuryRwa.apy > bestEtf.return1Y);

    return {
      cryptoCards: [
        {
          title: "最优稳定币 (USDT/USDC)",
          product: pickBest((p) => p.asset === "USDT" || p.asset === "USDC"),
          accent: "from-emerald-500/20 to-teal-500/5 border-emerald-500/30",
        },
        {
          title: "最优 BTC 收益",
          product: pickBest((p) => p.asset === "BTC"),
          accent: "from-amber-500/20 to-orange-500/5 border-amber-500/30",
        },
        {
          title: "最优 ETH 收益",
          product: pickBest((p) => p.asset === "ETH"),
          accent: "from-sky-500/20 to-indigo-500/5 border-sky-500/30",
        },
      ],
      treasuryCard: useRwaOverEtf
        ? {
            rate: bestTreasuryRwa.apy,
            symbol: bestTreasuryRwa.symbol,
            badge: bestTreasuryRwa.issuer,
            label: bestTreasuryRwa.spotVenues[0] || "美债 RWA",
            rating: getRwaRating(bestTreasuryRwa),
            url:
              bestTreasuryRwa.subscribeLinks?.[0]?.url ||
              bestTreasuryRwa.sourceUrl,
          }
        : bestEtf
        ? {
            rate: bestEtf.return1Y,
            symbol: bestEtf.symbol,
            badge: "Binance 精选 ETF",
            label: bestEtf.category,
            rating: getEtfRating(bestEtf),
            url: bestEtf.sourceUrl,
          }
        : null,
    };
  }, [products, tradfi, rateMode, matrixFlexibleOnly]);

  const hiddenNonCoreCount = useMemo(() => {
    const exSet = new Set(selectedExchanges);
    let count = 0;
    for (const p of products) {
      if (!exSet.has(p.exchange)) continue;
      if (hideSoldOut && p.status === "sold_out") continue;
      if (productType !== "all" && p.productType !== productType) continue;
      if (!isCoreAsset(p.asset)) count++;
    }
    return count;
  }, [products, selectedExchanges, hideSoldOut, productType]);

  // Filtered & sorted full table
  const filteredProducts = useMemo(() => {
    const q = search.trim().toUpperCase();
    const exSet = new Set(selectedExchanges);

    const list = products.filter((p) => {
      if (!exSet.has(p.exchange)) return false;
      if (hideSoldOut && p.status === "sold_out") return false;
      if (productType !== "all" && p.productType !== productType) return false;
      // When user explicitly types a search query, search across all assets so nothing is missed
      if (!q) {
        if (assetGroup === "core" && !isCoreAsset(p.asset)) return false;
        if (assetGroup === "stable" && !STABLECOINS.has(p.asset)) return false;
        if (assetGroup === "btc_eth" && p.asset !== "BTC" && p.asset !== "ETH") {
          return false;
        }
      } else if (
        !p.asset.includes(q) &&
        !p.categoryLabel.toUpperCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    const mult = sortDir === "desc" ? -1 : 1;
    list.sort((a, b) => {
      if (sortKey === "asset") return a.asset.localeCompare(b.asset) * mult;
      if (sortKey === "duration") {
        return ((a.durationDays ?? 0) - (b.durationDays ?? 0)) * mult;
      }
      if (sortKey === "apr") return (a.apr - b.apr) * mult;
      return (a.baseApr - b.baseApr) * mult;
    });

    return list;
  }, [
    products,
    search,
    selectedExchanges,
    hideSoldOut,
    productType,
    assetGroup,
    sortKey,
    sortDir,
  ]);

  const toggleExchange = (ex: ExchangeId) => {
    setSelectedExchanges((prev) => {
      if (prev.includes(ex)) {
        if (prev.length === 1) return prev; // keep at least one
        return prev.filter((item) => item !== ex);
      }
      return [...prev, ex];
    });
    setVisibleCount(40);
  };

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "desc" ? "asc" : "desc"));
    } else {
      setSortKey(key);
      setSortDir(key === "asset" ? "asc" : "desc");
    }
  };

  const formattedUpdatedAt = data?.updatedAt
    ? new Date(data.updatedAt).toLocaleTimeString("zh-CN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    : "--:--:--";

  return (
    <div className="min-h-screen flex flex-col">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#070b14]/85 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 text-slate-950 shadow-lg shadow-emerald-500/20">
              <Radar className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold tracking-tight text-white">
                  EarnRadar
                </h1>
                <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 uppercase tracking-wider">
                  Live
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Binance · OKX · Bybit · Gate.io 实时理财收益聚合看板
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Rate mode switcher */}
            <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900/90 p-1 text-xs">
              <button
                type="button"
                onClick={() => {
                  setRateMode("base");
                  setSortKey("baseApr");
                }}
                className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
                  rateMode === "base"
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                基础年化
              </button>
              <button
                type="button"
                onClick={() => {
                  setRateMode("max");
                  setSortKey("apr");
                }}
                className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
                  rateMode === "max"
                    ? "bg-amber-500/20 text-amber-300"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                最高阶梯
              </button>
            </div>

            {/* Auto refresh toggle */}
            <button
              type="button"
              onClick={() => setAutoRefresh((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium tabular-nums transition-colors ${
                autoRefresh
                  ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
                  : "border-slate-800 bg-slate-900/80 text-slate-400"
              }`}
              title="切换自动刷新"
            >
              <Clock className="h-3.5 w-3.5" />
              {autoRefresh ? `${countdown}s` : "已暂停"}
            </button>

            {/* Manual refresh */}
            <button
              type="button"
              onClick={() => fetchData(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60 transition-colors cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
              立即刷新
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6">
        {/* Live Exchange Telemetry Bar */}
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800/80 bg-slate-900/45 px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 text-slate-400 font-medium mr-1">
              <Activity className="h-3.5 w-3.5 text-emerald-400" />
              数据源状态
            </span>
            {(data?.exchanges ?? []).map((ex) => (
              <div
                key={ex.exchange}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950/60 px-2.5 py-1 tabular-nums"
                title={ex.error || `上次拉取耗时 ${ex.latencyMs}ms`}
              >
                {ex.ok ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <XCircle className="h-3.5 w-3.5 text-rose-400" />
                )}
                <span className="font-medium text-slate-200">{ex.name}</span>
                <RatingBadge rating={EXCHANGE_RATINGS[ex.exchange]} size="xs" />
                <span className="text-slate-400">{ex.count}项</span>
                <span className="text-[10px] text-slate-500">{ex.latencyMs}ms</span>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setShowRatingLegend((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-900/80 px-2.5 py-1 text-[11px] text-slate-300 hover:border-cyan-500/40 hover:text-cyan-300 transition-colors cursor-pointer"
            >
              评级说明
              {showRatingLegend ? (
                <ChevronUp className="h-3 w-3" />
              ) : (
                <ChevronDown className="h-3 w-3" />
              )}
            </button>
            <div
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-[11px] text-indigo-200"
              title="BIT.com（原 Matrixport）美债 STBT 已实时接入下方美元现金管理专区；Balance+ 活期与定期固收需登录官网查看实时报价"
            >
              <span className="font-semibold text-indigo-300">BIT.com</span>
              <a
                href="https://www.bit.com/invest/flexisaving"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 underline decoration-indigo-400/50 underline-offset-2 hover:text-white"
              >
                Balance+
                <ExternalLink className="h-2.5 w-2.5" />
              </a>
              <span className="text-indigo-500">·</span>
              <a
                href="https://www.bit.com/invest/fixed-income"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 underline decoration-indigo-400/50 underline-offset-2 hover:text-white"
              >
                定期
                <ExternalLink className="h-2.5 w-2.5" />
              </a>
            </div>
          </div>

          <div className="flex items-center gap-3 text-slate-400 tabular-nums">
            <span>
              共 <strong className="text-slate-200">{data?.totalProducts ?? 0}</strong> 个产品 ·{" "}
              <strong className="text-slate-200">{data?.uniqueAssets ?? 0}</strong> 币种
            </span>
            <span className="text-slate-600">|</span>
            <span>更新于 {formattedUpdatedAt}</span>
          </div>
        </section>

        {showRatingLegend && (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-2xl border border-slate-800/80 bg-slate-900/55 p-4 text-xs">
            {RATING_LEGEND.map((item) => (
              <div
                key={item.grade}
                className="rounded-xl border border-slate-800/80 bg-slate-950/50 p-3 space-y-1.5"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${item.toneClass}`}
                  >
                    {item.grade}
                  </span>
                  <span className="font-medium text-slate-200">{item.risk}</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </section>
        )}

        {error && (
          <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            实时拉取遇到错误：{error}（可点击右上角「立即刷新」重试）
          </div>
        )}

        {/* KPI Highlight Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {highlights.cryptoCards.slice(0, 1).map((card) => {
            const prod = card.product;
            const rate = prod
              ? rateMode === "base"
                ? prod.baseApr
                : prod.apr
              : null;

            return (
              <div
                key={card.title}
                onClick={() => prod && setSelectedAsset(prod.asset)}
                className={`rounded-2xl border bg-gradient-to-br p-4 transition-transform hover:-translate-y-0.5 ${
                  prod ? "cursor-pointer" : ""
                } ${card.accent}`}
              >
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>{card.title}</span>
                  <Sparkles className="h-3.5 w-3.5 text-emerald-300/80" />
                </div>

                {loading ? (
                  <div className="mt-3 h-10 w-28 animate-pulse rounded-lg bg-slate-800/80" />
                ) : prod && rate !== null ? (
                  <>
                    <div className="mt-2.5 flex items-baseline gap-2 tabular-nums">
                      <span className="text-3xl font-bold tracking-tight text-white">
                        {rate.toFixed(2)}%
                      </span>
                      <span className="text-xs font-medium text-slate-300">
                        {prod.asset}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <ExchangeBadge exchange={prod.exchange} size="sm" />
                        <RatingBadge
                          rating={getEarnProductRating(prod)}
                          size="xs"
                        />
                      </div>
                      <a
                        href={prod.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-300 hover:text-emerald-200"
                      >
                        去认购
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </>
                ) : (
                  <div className="mt-4 text-sm text-slate-500">暂无数据</div>
                )}
              </div>
            );
          })}

          {/* US Treasury ETF / RWA USD Highlight Card */}
          <div className="rounded-2xl border bg-gradient-to-br from-amber-500/20 to-yellow-500/5 border-amber-500/35 p-4">
            <div className="flex items-center justify-between text-xs text-amber-200">
              <span>最优美债 ETF / RWA 美元</span>
              <Landmark className="h-3.5 w-3.5 text-amber-300" />
            </div>
            {highlights.treasuryCard ? (
              <>
                <div className="mt-2.5 flex items-baseline gap-2 tabular-nums">
                  <span className="text-3xl font-bold tracking-tight text-amber-300">
                    {highlights.treasuryCard.rate.toFixed(2)}%
                  </span>
                  <span className="text-xs font-medium text-slate-200">
                    {highlights.treasuryCard.symbol}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="inline-flex items-center rounded-md border border-amber-500/35 bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-300 truncate">
                      {highlights.treasuryCard.badge}
                    </span>
                    <RatingBadge
                      rating={highlights.treasuryCard.rating}
                      size="xs"
                    />
                  </div>
                  <a
                    href={highlights.treasuryCard.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-300 hover:text-amber-200 shrink-0"
                  >
                    去认购
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </>
            ) : (
              <div className="mt-4 text-sm text-slate-500">加载中...</div>
            )}
          </div>

          {highlights.cryptoCards.slice(1).map((card) => {
            const prod = card.product;
            const rate = prod
              ? rateMode === "base"
                ? prod.baseApr
                : prod.apr
              : null;

            return (
              <div
                key={card.title}
                onClick={() => prod && setSelectedAsset(prod.asset)}
                className={`rounded-2xl border bg-gradient-to-br p-4 transition-transform hover:-translate-y-0.5 ${
                  prod ? "cursor-pointer" : ""
                } ${card.accent}`}
              >
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>{card.title}</span>
                  <Sparkles className="h-3.5 w-3.5 text-emerald-300/80" />
                </div>

                {loading ? (
                  <div className="mt-3 h-10 w-28 animate-pulse rounded-lg bg-slate-800/80" />
                ) : prod && rate !== null ? (
                  <>
                    <div className="mt-2.5 flex items-baseline gap-2 tabular-nums">
                      <span className="text-3xl font-bold tracking-tight text-white">
                        {rate.toFixed(2)}%
                      </span>
                      <span className="text-xs font-medium text-slate-300">
                        {prod.asset}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <ExchangeBadge exchange={prod.exchange} size="sm" />
                        <RatingBadge
                          rating={getEarnProductRating(prod)}
                          size="xs"
                        />
                      </div>
                      <a
                        href={prod.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-300 hover:text-emerald-200"
                      >
                        去认购
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </>
                ) : (
                  <div className="mt-4 text-sm text-slate-500">暂无数据</div>
                )}
              </div>
            );
          })}
        </section>

        {/* Scope toggle + Cross-Exchange Comparison Matrix */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="text-xs text-slate-400">
              提示：<strong className="text-slate-200">基础年化</strong> 过滤小额加息噱头，适合真实资金对比；
              <strong className="text-slate-200"> 最高阶梯</strong> 展示含小额加息的最高标称年化。
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={matrixFlexibleOnly}
                onChange={(e) => setMatrixFlexibleOnly(e.target.checked)}
                className="rounded border-slate-700 bg-slate-950 text-emerald-500 focus:ring-emerald-500/40"
              />
              KPI 与矩阵仅对比活期产品
            </label>
          </div>

          <ComparisonMatrix
            products={products}
            rateMode={rateMode}
            flexibleOnly={matrixFlexibleOnly}
            onSelectAsset={setSelectedAsset}
          />
        </div>

        {/* TradFi Short-Term US Treasury & Cash Management ETFs */}
        <TradFiCashSection
          tradfi={tradfi}
          bestCryptoUsdtApr={bestCryptoUsdtFlex?.baseApr ?? null}
          bestCryptoUsdtExchange={
            bestCryptoUsdtFlex
              ? `${EXCHANGE_META[bestCryptoUsdtFlex.exchange].name} ${bestCryptoUsdtFlex.categoryLabel}`
              : undefined
          }
        />

        {/* Smart Tiered Yield Calculator */}
        <YieldCalculator
          products={products}
          tradfiEtfs={tradfi?.etfs}
          rwaProducts={tradfi?.rwaProducts}
          onSelectAsset={setSelectedAsset}
        />

        {/* Full Market Leaderboard */}
        <section className="rounded-2xl border border-slate-800/90 bg-slate-900/55 backdrop-blur-md overflow-hidden">
          <div className="border-b border-slate-800/80 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-white">
                  全市场实时 Earn 收益排行榜
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  共筛选出{" "}
                  <span className="text-slate-200 font-semibold tabular-nums">
                    {filteredProducts.length}
                  </span>{" "}
                  个产品，点击任意行可查看跨所明细与历史曲线
                </p>
              </div>

              {/* Search box */}
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setVisibleCount(40);
                  }}
                  placeholder="搜索币种，如 USDT、BTC、SOL..."
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-950/75 pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-emerald-500/60 focus:outline-none"
                />
              </div>
            </div>

            {/* Filter Toolbar */}
            <div className="flex flex-wrap items-center gap-3 text-xs">
              {/* Asset Group */}
              <div className="inline-flex flex-wrap rounded-xl border border-slate-800 bg-slate-950/70 p-1">
                {(
                  [
                    ["core", "核心关注（稳定币 / BTC / ETH）"],
                    ["stable", "仅稳定币"],
                    ["btc_eth", "仅 BTC / ETH"],
                    ["all", `展开全部币种 (+${hiddenNonCoreCount})`],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setAssetGroup(key);
                      setVisibleCount(40);
                    }}
                    className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
                      assetGroup === key
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Product Type */}
              <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950/70 p-1">
                {(
                  [
                    ["all", "全部期限"],
                    ["flexible", "活期"],
                    ["locked", "定期"],
                    ["onchain", "链上质押"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setProductType(key);
                      setVisibleCount(40);
                    }}
                    className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
                      productType === key
                        ? "bg-cyan-500/20 text-cyan-300"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Exchanges multi-select */}
              <div className="flex flex-wrap items-center gap-1.5">
                {ALL_EXCHANGES.map((ex) => {
                  const active = selectedExchanges.includes(ex);
                  return (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => toggleExchange(ex)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-medium transition-colors ${
                        active
                          ? `${EXCHANGE_META[ex].bgClass} ${EXCHANGE_META[ex].textClass} ${EXCHANGE_META[ex].borderClass}`
                          : "border-slate-800 bg-slate-950/40 text-slate-500 hover:text-slate-300"
                      }`}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{
                          backgroundColor: active
                            ? EXCHANGE_META[ex].color
                            : "#475569",
                        }}
                      />
                      {EXCHANGE_META[ex].name}
                    </button>
                  );
                })}
              </div>

              <label className="ml-auto inline-flex items-center gap-1.5 text-slate-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={hideSoldOut}
                  onChange={(e) => setHideSoldOut(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-950 text-emerald-500"
                />
                隐藏已售罄
              </label>
            </div>
          </div>

          {/* Data Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800/80 bg-slate-950/45 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="py-3 pl-5 pr-3 font-medium">
                    <button
                      type="button"
                      onClick={() => toggleSort("asset")}
                      className="inline-flex items-center gap-1 hover:text-white"
                    >
                      币种
                      <ArrowDownUp className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="py-3 px-3 font-medium">交易所</th>
                  <th className="py-3 px-3 font-medium">评级</th>
                  <th className="py-3 px-3 font-medium">产品类型</th>
                  <th className="py-3 px-3 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => toggleSort("baseApr")}
                      className="inline-flex items-center gap-1 hover:text-white"
                    >
                      基础年化
                      <ArrowDownUp className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="py-3 px-3 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => toggleSort("apr")}
                      className="inline-flex items-center gap-1 hover:text-white"
                    >
                      最高年化
                      <ArrowDownUp className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="py-3 px-3 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => toggleSort("duration")}
                      className="inline-flex items-center gap-1 hover:text-white"
                    >
                      起息 / 流动性
                      <ArrowDownUp className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="py-3 px-3 font-medium hidden xl:table-cell">
                    备注 / 阶梯说明
                  </th>
                  <th className="py-3 pl-3 pr-5 font-medium text-right">认购</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm">
                {loading ? (
                  Array.from({ length: 8 }).map((_, i) => (
                    <tr key={i}>
                      <td colSpan={9} className="py-4 px-5">
                        <div className="h-5 w-full animate-pulse rounded bg-slate-800/70" />
                      </td>
                    </tr>
                  ))
                ) : filteredProducts.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="py-12 text-center text-sm text-slate-400"
                    >
                      没有匹配条件的 Earn 产品，试试清空搜索词或放宽筛选条件。
                    </td>
                  </tr>
                ) : (
                  filteredProducts.slice(0, visibleCount).map((p) => (
                    <tr
                      key={p.id}
                      onClick={() => setSelectedAsset(p.asset)}
                      className="cursor-pointer transition-colors hover:bg-slate-800/45"
                    >
                      <td className="py-3.5 pl-5 pr-3 font-semibold text-white whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span>{p.asset}</span>
                          {STABLECOINS.has(p.asset) && (
                            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300">
                              稳定币
                            </span>
                          )}
                          {p.status === "sold_out" && (
                            <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-medium text-rose-300">
                              售罄
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <ExchangeBadge exchange={p.exchange} size="sm" />
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <RatingBadge
                          rating={getEarnProductRating(p)}
                          size="xs"
                        />
                      </td>

                      <td className="py-3.5 px-3 text-xs text-slate-300 whitespace-nowrap">
                        {p.categoryLabel}
                      </td>

                      <td className="py-3.5 px-3 text-right font-semibold tabular-nums whitespace-nowrap">
                        <span
                          className={
                            p.baseApr >= 5
                              ? "text-emerald-300"
                              : p.baseApr >= 2
                              ? "text-cyan-300"
                              : "text-slate-100"
                          }
                        >
                          {p.baseApr.toFixed(2)}%
                        </span>
                      </td>

                      <td className="py-3.5 px-3 text-right tabular-nums whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          {p.hasTieredApr && p.apr > p.baseApr && (
                            <Layers className="h-3.5 w-3.5 text-amber-400" />
                          )}
                          <span
                            className={
                              p.hasTieredApr && p.apr > p.baseApr
                                ? "font-semibold text-amber-300"
                                : "text-slate-400"
                            }
                          >
                            {p.apr.toFixed(2)}%
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 text-right text-xs whitespace-nowrap">
                        <div className="inline-flex flex-col items-end gap-0.5">
                          <span
                            className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${
                              p.liquidityTier === "instant"
                                ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/25"
                                : p.liquidityTier === "short"
                                ? "bg-amber-500/10 text-amber-300 border-amber-500/25"
                                : "bg-rose-500/10 text-rose-300 border-rose-500/25"
                            }`}
                          >
                            {p.liquidity}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {p.accrualStart}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 text-xs text-slate-400 max-w-xs truncate hidden xl:table-cell">
                        {p.extraNote || (p.minAmount ? `起投 ${p.minAmount} ${p.asset}` : "—")}
                      </td>

                      <td
                        className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <a
                          href={p.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20 hover:text-white transition-colors"
                        >
                          去认购
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {filteredProducts.length > visibleCount && (
            <div className="border-t border-slate-800/80 p-4 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + 60)}
                className="rounded-xl border border-slate-700 bg-slate-800/80 px-5 py-2 text-xs font-medium text-slate-200 hover:border-emerald-500/50 hover:text-emerald-300 transition-colors"
              >
                加载更多（剩余 {filteredProducts.length - visibleCount} 条）
              </button>
            </div>
          )}

          {!search.trim() && assetGroup !== "all" && hiddenNonCoreCount > 0 && (
            <div className="border-t border-slate-800/70 bg-slate-950/35 px-5 py-3 flex items-center justify-center">
              <button
                type="button"
                onClick={() => {
                  setAssetGroup("all");
                  setVisibleCount(40);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium text-slate-400 hover:bg-slate-800/80 hover:text-slate-200 transition-colors cursor-pointer"
              >
                <ChevronDown className="h-3.5 w-3.5" />
                已默认折叠其余 {hiddenNonCoreCount} 个非核心币种产品 · 点击展开全市场
              </button>
            </div>
          )}

          {!search.trim() && assetGroup === "all" && (
            <div className="border-t border-slate-800/70 bg-slate-950/35 px-5 py-3 flex items-center justify-center">
              <button
                type="button"
                onClick={() => {
                  setAssetGroup("core");
                  setVisibleCount(40);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium text-slate-400 hover:bg-slate-800/80 hover:text-slate-200 transition-colors cursor-pointer"
              >
                <ChevronUp className="h-3.5 w-3.5" />
                收起其他币种（恢复仅看稳定币 / BTC / ETH）
              </button>
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/70 py-6 mt-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            EarnRadar · 数据直连 Binance / OKX / Bybit / Gate.io 公开实时接口，仅供行情对比参考，不构成投资建议。
          </p>
          <p>利率随借贷供需实时波动，申购前请以各交易所官网实际页面为准。</p>
        </div>
      </footer>

      {/* Asset Detail Slide-over Drawer */}
      <AssetDetailDrawer
        asset={selectedAsset}
        products={products}
        onClose={() => setSelectedAsset(null)}
      />
    </div>
  );
}
