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
import {
  localizeAccrual,
  localizeEtfCategory,
  localizeEtfSummary,
  localizeLiquidity,
  localizePayoutFreq,
  localizeRwaRiskTag,
  localizeRwaSummary,
  localizeSubscribeLabel,
  localizeVenue,
} from "@/lib/i18n";
import { useI18n } from "@/components/I18nProvider";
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
  const { locale, t } = useI18n();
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
              <th className="py-2.5 pl-5 pr-3 font-medium">{t.colRwaAsset}</th>
              <th className="py-2.5 px-3 font-medium">{t.colRating}</th>
              <th className="py-2.5 px-3 font-medium">
                {t.colAccrualLiquidity}
              </th>
              <th className="py-2.5 px-3 font-medium text-right">
                {t.colLiveApy}
              </th>
              <th className="py-2.5 px-3 font-medium text-right">
                {t.colVsUsdt}
              </th>
              <th className="py-2.5 px-3 font-medium text-right hidden lg:table-cell">
                {t.colSpotTvl}
              </th>
              <th className="py-2.5 pl-3 pr-5 font-medium text-right">
                {t.colDirectSubscribe}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-sm">
            {items.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="py-6 text-center text-xs text-slate-400"
                >
                  {t.loadingRwa}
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
                              {localizeRwaRiskTag(item.riskTag, locale)}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {item.issuer} ·{" "}
                            {localizeRwaSummary(
                              item.symbol,
                              item.cnSummary,
                              locale
                            )}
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
                          {localizeLiquidity(item.liquidity, locale)}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {t.accrualPrefix}
                          {localizeAccrual(item.accrualStart, locale)}
                        </div>
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {item.spotVenues.map((v) => (
                            <span
                              key={v}
                              className="rounded bg-slate-800/90 border border-slate-700/70 px-1.5 py-0.5 text-[10px] text-slate-300 whitespace-nowrap"
                            >
                              {localizeVenue(v, locale)}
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
                      <div className="text-[10px] text-slate-400">
                        {t.liveApySub}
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
                      {item.spotPrice !== null && (
                        <div className="text-xs font-semibold text-slate-100">
                          ${item.spotPrice.toFixed(4)}
                        </div>
                      )}
                      <div className="text-[11px] text-slate-400">
                        {item.tvlUsd !== null
                          ? `TVL ${formatTvl(item.tvlUsd)}`
                          : t.stable1to1}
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
                            {localizeSubscribeLabel(link.label, locale)}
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
                <Landmark className="h-4 w-4 text-amber-400 shrink-0" />
                {t.tradfiTitle}
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/25 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                <ShieldCheck className="h-3 w-3" />
                {t.tradfiBadge3Routes}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">{t.tradfiSubtitle}</p>
          </div>

          {/* Official US Treasury Benchmark Pill */}
          {tradfi?.benchmark && (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs tabular-nums">
              <span className="text-slate-400">{t.usTreasuryBenchmark}</span>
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
              {t.bannerCryptoUsdt}
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2 tabular-nums">
              <span className="text-xl font-bold text-slate-100">
                {bestCryptoUsdtApr !== null
                  ? `${bestCryptoUsdtApr.toFixed(2)}%`
                  : "—"}
              </span>
              <span className="text-[11px] text-slate-400 truncate">
                {bestCryptoUsdtExchange || t.bannerCryptoBestFallback}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-amber-500/30 bg-amber-500/[0.06] px-4 py-3">
            <div className="text-[11px] text-amber-200/80">
              {t.bannerRoute1}
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2 tabular-nums">
              <span className="text-xl font-bold text-amber-300">
                {sgov ? `${sgov.return1Y.toFixed(2)}%` : "—"}
              </span>
              <span className="text-[11px] text-slate-400 truncate">
                SGOV · {t.bannerRoute1Max}{" "}
                {topEtf ? `${topEtf.symbol} ${topEtf.return1Y.toFixed(2)}%` : "—"}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/[0.06] px-4 py-3">
            <div className="text-[11px] text-cyan-200/80">
              {t.bannerRoute23}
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
              {t.bannerSpreadTitle}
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
                  ? t.bannerTreasuryWins
                  : t.bannerUsdtWins}
              </span>
            </div>
          </div>
        </div>

        {/* Route Switcher Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="inline-flex flex-wrap rounded-xl border border-slate-800 bg-slate-950/70 p-1 gap-1">
            {(
              [
                ["all", t.tabAllRoutes(etfs.length + rwaProducts.length)],
                ["etf", t.tabRoute1(etfs.length)],
                ["cex_rwa", t.tabRoute2(cexRwa.length)],
                ["onchain_rwa", t.tabRoute3(onchainRwa.length)],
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

      {/* Route 2: CEX Yield Dollars & Tokenized Treasuries */}
      {showCexRwa &&
        renderRwaTable(
          cexRwa,
          t.route2Title,
          t.route2Sub,
          t.route2Tag,
          "bg-cyan-500/15 text-cyan-300 border-cyan-500/30"
        )}

      {/* Route 1: Binance Real US Treasury ETFs */}
      {showEtfs && (
        <div className="border-t border-slate-800/80">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-950/35 px-5 py-3 border-b border-slate-800/60">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md border border-[#F0B90B]/30 bg-[#F0B90B]/15 px-2 py-0.5 text-[11px] font-semibold text-[#F0B90B]">
                <Building2 className="h-3 w-3" />
                {t.route1Tag}
              </span>
              <h3 className="text-sm font-semibold text-white">
                {t.route1Title}
              </h3>
            </div>
            <a
              href="https://www.binance.com/zh-CN/earn"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] text-amber-300 hover:text-amber-200"
            >
              {t.route1Path}
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800/70 bg-slate-950/45 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="py-2.5 pl-5 pr-3 font-medium">
                    {t.colEtfAsset}
                  </th>
                  <th className="py-2.5 px-3 font-medium">{t.colRating}</th>
                  <th className="py-2.5 px-3 font-medium">
                    {t.colAccrualLiquidity}
                  </th>
                  <th className="py-2.5 px-3 font-medium text-right">
                    {t.colLastPrice}
                  </th>
                  <th className="py-2.5 px-3 font-medium text-right">
                    {t.colReturn1Y}
                  </th>
                  <th className="py-2.5 px-3 font-medium text-right">
                    {t.colVsUsdt}
                  </th>
                  <th className="py-2.5 px-3 font-medium text-right hidden lg:table-cell">
                    {t.colFeeAum}
                  </th>
                  <th className="py-2.5 pl-3 pr-5 font-medium text-right">
                    {t.colDirectSubscribe}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm">
                {etfs.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-6 text-center text-xs text-slate-400"
                    >
                      {t.loadingEtf}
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
                                  {localizeEtfCategory(etf.category, locale)}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-400 mt-0.5 truncate max-w-md">
                                {localizeEtfSummary(
                                  etf.symbol,
                                  etf.cnSummary,
                                  locale
                                )}{" "}
                                · {localizePayoutFreq(etf.payoutFrequency, locale)}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <RatingBadge rating={rating} showRiskLabel size="xs" />
                        </td>

                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <div className="text-[11px] font-medium text-amber-200">
                            {localizeLiquidity(etf.liquidity, locale)}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            {localizeAccrual(etf.accrualStart, locale)}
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
                              ? `${t.div12mPrefix} ${etf.dividendYield.toFixed(2)}%`
                              : t.navAccumulating}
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
                            title={`${t.route1Path} · ${etf.symbol}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-amber-500/35 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-200 hover:bg-amber-500/20 hover:text-white transition-colors"
                          >
                            {t.buyOnBinance}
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
          t.route3Title,
          t.route3Sub,
          t.route3Tag,
          "bg-violet-500/15 text-violet-300 border-violet-500/30"
        )}

      {/* Risk & Comparison Footnote */}
      <div className="border-t border-slate-800/80 bg-slate-950/45 px-5 py-3 text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5">
          <Coins className="h-3.5 w-3.5 text-amber-400 shrink-0" />
          {t.tradfiTip}
        </span>
        <span className="inline-flex flex-wrap items-center gap-2 text-slate-400">
          <span>{t.bitcomLoginNote}</span>
          <a
            href="https://www.bit.com/invest/flexisaving"
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-300 hover:text-indigo-200 underline underline-offset-2"
          >
            {t.bitcomBalancePlus}
          </a>
          <a
            href="https://www.bit.com/invest/fixed-income"
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-300 hover:text-indigo-200 underline underline-offset-2"
          >
            {t.bitcomFixedIncome}
          </a>
        </span>
      </div>
    </section>
  );
}
