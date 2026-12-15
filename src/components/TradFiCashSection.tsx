"use client";

import { useMemo, useState } from "react";
import {
  Building2,
  Coins,
  ExternalLink,
  Landmark,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { RwaYieldItem, TradFiApiResponse, TradFiEtfItem } from "@/lib/tradfi";
import { getEtfRating, getRwaRating } from "@/lib/ratings";
import { RatingBadge } from "@/components/RatingBadge";

interface TradFiCashSectionProps {
  tradfi: TradFiApiResponse | null;
  bestCryptoUsdtApr: number | null;
  bestCryptoUsdtExchange?: string;
}

type RouteTab = "all" | "etf" | "cex_rwa" | "onchain_rwa";

function formatTvl(tvl: number | null): string {
  if (tvl === null || !Number.isFinite(tvl)) return "—";
  if (tvl >= 1_000_000_000) return `$${(tvl / 1_000_000_000).toFixed(2)}B`;
  if (tvl >= 1_000_000) return `$${(tvl / 1_000_000).toFixed(0)}M`;
  return `$${tvl.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

export function TradFiCashSection({
  tradfi,
  bestCryptoUsdtApr,
  bestCryptoUsdtExchange,
}: TradFiCashSectionProps) {
  const [routeTab, setRouteTab] = useState<RouteTab>("all");

  const etfs = useMemo(() => tradfi?.etfs ?? [], [tradfi]);
  const rwaProducts = useMemo(() => tradfi?.rwaProducts ?? [], [tradfi]);

  const cexRwa = useMemo(
    () => rwaProducts.filter((r) => r.route === "cex_yield_dollar"),
    [rwaProducts]
  );
  const onchainRwa = useMemo(
    () => rwaProducts.filter((r) => r.route === "onchain_rwa"),
    [rwaProducts]
  );

  const sgov = etfs.find((e) => e.symbol === "SGOV") ?? etfs[0] ?? null;
  const topEtf = etfs[0] ?? null;
  const topTreasuryRwa = useMemo(() => {
    const treasuryOnly = rwaProducts.filter((r) => r.isTreasuryBacked);
    return treasuryOnly[0] ?? null;
  }, [rwaProducts]);

  const bestUsdAlternative = Math.max(
    sgov?.return1Y ?? 0,
    topEtf?.return1Y ?? 0,
    topTreasuryRwa?.apy ?? 0
  );

  const spreadVsUsdt =
    bestUsdAlternative > 0 && bestCryptoUsdtApr !== null
      ? Number((bestUsdAlternative - bestCryptoUsdtApr).toFixed(2))
      : null;

  function etfBadgeClass(cat: TradFiEtfItem["category"]): string {
    switch (cat) {
      case "纯美债 T-Bills":
        return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
      case "浮息美债":
        return "bg-cyan-500/15 text-cyan-300 border-cyan-500/30";
      case "期权合成短债":
        return "bg-violet-500/15 text-violet-300 border-violet-500/30";
      default:
        return "bg-sky-500/15 text-sky-300 border-sky-500/30";
    }
  }

  function rwaRiskBadgeClass(item: RwaYieldItem): string {
    if (!item.isTreasuryBacked) {
      return "bg-rose-500/15 text-rose-300 border-rose-500/30";
    }
    if (item.riskTag === "去中心化储蓄") {
      return "bg-cyan-500/15 text-cyan-300 border-cyan-500/30";
    }
    return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
  }

  const showEtfs = routeTab === "all" || routeTab === "etf";
  const showCexRwa = routeTab === "all" || routeTab === "cex_rwa";
  const showOnchainRwa = routeTab === "all" || routeTab === "onchain_rwa";

  const renderRwaTable = (
    items: RwaYieldItem[],
    title: string,
    subtitle: string,
    badgeText: string,
    badgeClass: string
  ) => (
    <div className="border-t border-slate-800/80">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-950/35 px-5 py-3 border-b border-slate-800/60">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${badgeClass}`}
          >
            {badgeText}
          </span>
          <h3 className="text-sm font-semibold text-white">{title}</h3>
        </div>
        <span className="text-[11px] text-slate-400">{subtitle}</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800/70 bg-slate-950/45 text-[11px] uppercase tracking-wider text-slate-400">
              <th className="py-2.5 pl-5 pr-3 font-medium">标的 / 发行方</th>
              <th className="py-2.5 px-3 font-medium">评级</th>
              <th className="py-2.5 px-3 font-medium">起息 / 流动性</th>
              <th className="py-2.5 px-3 font-medium text-right">实时年化</th>
              <th className="py-2.5 px-3 font-medium text-right">较 USDT 活期</th>
              <th className="py-2.5 px-3 font-medium text-right hidden lg:table-cell">现货价 / TVL</th>
              <th className="py-2.5 pl-3 pr-5 font-medium text-right">直达认购</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-sm">
            {items.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="py-6 text-center text-xs text-slate-400"
                >
                  正在加载实时年化...
                </td>
              </tr>
            ) : (
              items.map((item) => {
                const diff =
                  bestCryptoUsdtApr !== null
                    ? item.apy - bestCryptoUsdtApr
                    : null;
                const rating = getRwaRating(item);

                return (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-slate-800/40"
                  >
                    <td className="py-3.5 pl-5 pr-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`inline-flex h-8 w-14 items-center justify-center rounded-lg border text-xs font-bold shrink-0 ${
                            item.isTreasuryBacked
                              ? "bg-slate-800 border-slate-700/80 text-cyan-300"
                              : "bg-rose-950/50 border-rose-500/30 text-rose-300"
                          }`}
                        >
                          {item.symbol}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-semibold text-white text-xs sm:text-sm">
                              {item.name}
                            </span>
                            <span
                              className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium whitespace-nowrap ${rwaRiskBadgeClass(
                                item
                              )}`}
                            >
                              {item.riskTag}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {item.issuer} · {item.cnSummary}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <RatingBadge rating={rating} showRiskLabel size="xs" />
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="space-y-1">
                        <div className="text-[11px] font-medium text-emerald-300">
                          {item.liquidity}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          起息：{item.accrualStart}
                        </div>
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {item.spotVenues.map((v) => (
                            <span
                              key={v}
                              className="rounded bg-slate-800/90 border border-slate-700/70 px-1.5 py-0.5 text-[10px] text-slate-300 whitespace-nowrap"
                            >
                              {v}
                            </span>
                          ))}
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 text-right tabular-nums whitespace-nowrap">
                      <span
                        className={`text-base font-bold ${
                          item.isTreasuryBacked
                            ? "text-cyan-300"
                            : "text-rose-300"
                        }`}
                      >
                        {item.apy.toFixed(2)}%
                      </span>
                      <div className="text-[10px] text-slate-400">实时 APY</div>
                    </td>

                    <td className="py-3.5 px-3 text-right tabular-nums whitespace-nowrap">
                      {diff !== null ? (
                        <span
                          className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold ${
                            diff >= 0
                              ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/25"
                              : "bg-rose-500/15 text-rose-300 border border-rose-500/25"
                          }`}
                        >
                          {diff >= 0 ? "+" : ""}
                          {diff.toFixed(2)}%
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>

                    <td className="py-3.5 px-3 text-right tabular-nums whitespace-nowrap hidden lg:table-cell">
                      {item.spotPrice !== null && (
                        <div className="text-xs font-semibold text-slate-100">
                          ${item.spotPrice.toFixed(4)}
                        </div>
                      )}
                      <div className="text-[11px] text-slate-400">
                        {item.tvlUsd !== null
                          ? `TVL ${formatTvl(item.tvlUsd)}`
                          : "1:1 美元稳定币"}
                      </div>
                    </td>

                    <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        {(item.subscribeLinks?.length
                          ? item.subscribeLinks
                          : [{ label: "去认购", url: item.sourceUrl }]
                        ).map((link) => (
                          <a
                            key={link.url}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 hover:text-white transition-colors"
                          >
                            {link.label}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <section className="rounded-2xl border border-slate-800/90 bg-slate-900/55 backdrop-blur-md overflow-hidden">
      {/* Section Header */}
      <div className="border-b border-slate-800/80 p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <Landmark className="h-4 w-4 text-amber-400" />
                美元现金管理全景：美债 ETF · 交易所生息美元 · 链上 RWA
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/25 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                <ShieldCheck className="h-3 w-3" />
                3 大路线同屏对比
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              覆盖 ① 币安券商直连真美债 ETF、② OKX / Bybit / Gate / BIT.com 7×24h 生息美元与美债代币、③ 贝莱德 / Sky / Circle / Ondo 链上美债 RWA
            </p>
          </div>

          {/* Official US Treasury Benchmark Pill */}
          {tradfi?.benchmark && (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs tabular-nums">
              <span className="text-slate-400">美国财政部基准：</span>
              {tradfi.benchmark.tbill1m !== null && (
                <span className="text-slate-200">
                  1M{" "}
                  <strong className="text-amber-300">
                    {tradfi.benchmark.tbill1m.toFixed(2)}%
                  </strong>
                </span>
              )}
              {tradfi.benchmark.tbill3m !== null && (
                <>
                  <span className="text-slate-700">|</span>
                  <span className="text-slate-200">
                    3M{" "}
                    <strong className="text-amber-300">
                      {tradfi.benchmark.tbill3m.toFixed(2)}%
                    </strong>
                  </span>
                </>
              )}
              {tradfi.benchmark.tbill6m !== null && (
                <>
                  <span className="text-slate-700">|</span>
                  <span className="text-slate-200">
                    6M{" "}
                    <strong className="text-amber-300">
                      {tradfi.benchmark.tbill6m.toFixed(2)}%
                    </strong>
                  </span>
                </>
              )}
            </div>
          )}
        </div>

        {/* 3-Way Spread Banner */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl border border-slate-800/90 bg-slate-950/55 px-4 py-3">
            <div className="text-[11px] text-slate-400">
              交易所最优 USDT 活期（基础）
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2 tabular-nums">
              <span className="text-xl font-bold text-slate-100">
                {bestCryptoUsdtApr !== null
                  ? `${bestCryptoUsdtApr.toFixed(2)}%`
                  : "—"}
              </span>
              <span className="text-[11px] text-slate-400 truncate">
                {bestCryptoUsdtExchange || "4 所最优"}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-amber-500/30 bg-amber-500/[0.06] px-4 py-3">
            <div className="text-[11px] text-amber-200/80">
              ① 真实美债 ETF（币安）
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2 tabular-nums">
              <span className="text-xl font-bold text-amber-300">
                {sgov ? `${sgov.return1Y.toFixed(2)}%` : "—"}
              </span>
              <span className="text-[11px] text-slate-400 truncate">
                SGOV · 最高 {topEtf ? `${topEtf.symbol} ${topEtf.return1Y.toFixed(2)}%` : "—"}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/[0.06] px-4 py-3">
            <div className="text-[11px] text-cyan-200/80">
              ②/③ 生息美元 & 美债 RWA
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2 tabular-nums">
              <span className="text-xl font-bold text-cyan-300">
                {topTreasuryRwa ? `${topTreasuryRwa.apy.toFixed(2)}%` : "—"}
              </span>
              <span className="text-[11px] text-slate-400 truncate">
                {topTreasuryRwa
                  ? `${topTreasuryRwa.symbol} (${topTreasuryRwa.issuer})`
                  : "—"}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.06] px-4 py-3">
            <div className="text-[11px] text-emerald-200/80">
              美债渠道较 USDT 活期最高超额
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2 tabular-nums">
              <span className="text-xl font-bold text-emerald-300 inline-flex items-center gap-1">
                <TrendingUp className="h-4 w-4" />
                {spreadVsUsdt !== null
                  ? `${spreadVsUsdt >= 0 ? "+" : ""}${spreadVsUsdt.toFixed(2)}%`
                  : "—"}
              </span>
              <span className="text-[11px] text-emerald-300/80">
                {spreadVsUsdt !== null && spreadVsUsdt > 0
                  ? "美债显著占优"
                  : "USDT 占优"}
              </span>
            </div>
          </div>
        </div>

        {/* Route Switcher Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="inline-flex flex-wrap rounded-xl border border-slate-800 bg-slate-950/70 p-1 gap-1">
            {(
              [
                ["all", `全部 3 路线 (${etfs.length + rwaProducts.length})`],
                ["etf", `① 币安真美债 ETF (${etfs.length})`],
                ["cex_rwa", `② 交易所 7×24h 生息美元 (${cexRwa.length})`],
                ["onchain_rwa", `③ 链上美债 RWA (${onchainRwa.length})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setRouteTab(key)}
                className={`rounded-lg px-2.5 py-1.5 font-medium transition-colors ${
                  routeTab === key
                    ? "bg-amber-500/20 text-amber-300"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Route 2: CEX 7x24h Yield Dollars & Tokenized Treasuries (OKX USDG / BIT.com STBT / Ondo USDY / sUSDe) */}
      {showCexRwa &&
        renderRwaTable(
          cexRwa,
          "交易所生息美元 & 代币化美债（OKX / BIT.com / Bybit / Gate.io）",
          "含 OKX USDG、BIT.com Matrixdock STBT、Ondo USDY 等",
          "路线 ②",
          "bg-cyan-500/15 text-cyan-300 border-cyan-500/30"
        )}

      {/* Route 1: Binance Real US Treasury ETFs */}
      {showEtfs && (
        <div className="border-t border-slate-800/80">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-950/35 px-5 py-3 border-b border-slate-800/60">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md border border-[#F0B90B]/30 bg-[#F0B90B]/15 px-2 py-0.5 text-[11px] font-semibold text-[#F0B90B]">
                <Building2 className="h-3 w-3" />
                路线 ①
              </span>
              <h3 className="text-sm font-semibold text-white">
                币安传统金融 · 精选短期美债 / 现金管理 ETF（券商直连真份额）
              </h3>
            </div>
            <a
              href="https://www.binance.com/zh-CN/earn"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] text-amber-300 hover:text-amber-200"
            >
              币安 App：理财 → 进阶 → 传统金融
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800/70 bg-slate-950/45 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="py-2.5 pl-5 pr-3 font-medium">ETF 标的 / 底层说明</th>
                  <th className="py-2.5 px-3 font-medium">评级</th>
                  <th className="py-2.5 px-3 font-medium">起息 / 流动性</th>
                  <th className="py-2.5 px-3 font-medium text-right">最新市价</th>
                  <th className="py-2.5 px-3 font-medium text-right">近 1 年回报</th>
                  <th className="py-2.5 px-3 font-medium text-right">较 USDT 活期</th>
                  <th className="py-2.5 px-3 font-medium text-right hidden lg:table-cell">费率 / 规模</th>
                  <th className="py-2.5 pl-3 pr-5 font-medium text-right">直达认购</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm">
                {etfs.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-6 text-center text-xs text-slate-400"
                    >
                      正在加载美债 ETF 实时行情...
                    </td>
                  </tr>
                ) : (
                  etfs.map((etf) => {
                    const diff =
                      bestCryptoUsdtApr !== null
                        ? etf.return1Y - bestCryptoUsdtApr
                        : null;
                    const rating = getEtfRating(etf);

                    return (
                      <tr
                        key={etf.symbol}
                        className="transition-colors hover:bg-slate-800/40"
                      >
                        <td className="py-3.5 pl-5 pr-3">
                          <div className="flex items-center gap-2.5">
                            <span className="inline-flex h-8 w-14 items-center justify-center rounded-lg bg-slate-800 border border-slate-700/80 text-xs font-bold text-amber-300 shrink-0">
                              {etf.symbol}
                            </span>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-semibold text-white text-xs sm:text-sm truncate max-w-[220px]">
                                  {etf.name}
                                </span>
                                <span
                                  className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium whitespace-nowrap ${etfBadgeClass(
                                    etf.category
                                  )}`}
                                >
                                  {etf.category}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-400 mt-0.5 truncate max-w-md">
                                {etf.cnSummary} · {etf.payoutFrequency}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <RatingBadge rating={rating} showRiskLabel size="xs" />
                        </td>

                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <div className="text-[11px] font-medium text-amber-200">
                            {etf.liquidity}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            {etf.accrualStart}
                          </div>
                        </td>

                        <td className="py-3.5 px-3 text-right tabular-nums whitespace-nowrap">
                          <div className="font-semibold text-slate-100">
                            ${etf.price.toFixed(2)}
                          </div>
                          <div
                            className={`text-[11px] ${
                              etf.changePct >= 0
                                ? "text-emerald-400"
                                : "text-rose-400"
                            }`}
                          >
                            {etf.changePct >= 0 ? "+" : ""}
                            {etf.changePct.toFixed(2)}%
                          </div>
                        </td>

                        <td className="py-3.5 px-3 text-right tabular-nums whitespace-nowrap">
                          <span className="text-base font-bold text-amber-300">
                            {etf.return1Y.toFixed(2)}%
                          </span>
                          <div className="text-[10px] text-slate-400">
                            {etf.dividendYield !== null
                              ? `12M派息 ${etf.dividendYield.toFixed(2)}%`
                              : "净值累积"}
                          </div>
                        </td>

                        <td className="py-3.5 px-3 text-right tabular-nums whitespace-nowrap">
                          {diff !== null ? (
                            <span
                              className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold ${
                                diff >= 0
                                  ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/25"
                                  : "bg-rose-500/15 text-rose-300 border border-rose-500/25"
                              }`}
                            >
                              {diff >= 0 ? "+" : ""}
                              {diff.toFixed(2)}%
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>

                        <td className="py-3.5 px-3 text-right tabular-nums whitespace-nowrap hidden lg:table-cell">
                          <div className="text-xs font-medium text-slate-200">
                            {etf.expenseRatio}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {etf.aum}
                          </div>
                        </td>

                        <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                          <a
                            href={etf.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={`在币安「理财 → 传统金融 → 精选 ETF」中搜索 ${etf.symbol} 认购`}
                            className="inline-flex items-center gap-1 rounded-lg border border-amber-500/35 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-200 hover:bg-amber-500/20 hover:text-white transition-colors"
                          >
                            币安购买
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Route 3: On-Chain Treasury RWA Protocols */}
      {showOnchainRwa &&
        renderRwaTable(
          onchainRwa,
          "链上美债 RWA 协议（Web3 钱包直连 / 机构级基准）",
          "数据直连 DefiLlama 链上实时收益率与 TVL",
          "路线 ③",
          "bg-violet-500/15 text-violet-300 border-violet-500/30"
        )}

      {/* Risk & Comparison Footnote */}
      <div className="border-t border-slate-800/80 bg-slate-950/45 px-5 py-3 text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5">
          <Coins className="h-3.5 w-3.5 text-amber-400 shrink-0" />
          提示：路线 ① 适合追求最纯正合规美债 ETF（BOXX 不派息规避分红税）；路线 ② 含 OKX USDG、BIT.com STBT 与 Ondo USDY；路线 ③ 中 Sky sUSDS 无 KYC 散户可用。
        </span>
        <span className="inline-flex flex-wrap items-center gap-2 text-slate-400">
          <span>BIT.com（原 Matrixport）活期/定期需登录查看报价：</span>
          <a
            href="https://www.bit.com/invest/flexisaving"
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-300 hover:text-indigo-200 underline underline-offset-2"
          >
            Balance+ 活期 ↗
          </a>
          <a
            href="https://www.bit.com/invest/fixed-income"
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-300 hover:text-indigo-200 underline underline-offset-2"
          >
            定期固收 ↗
          </a>
        </span>
      </div>
    </section>
  );
}
