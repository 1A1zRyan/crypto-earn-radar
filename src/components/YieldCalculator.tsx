"use client";

import { useMemo, useState } from "react";
import {
  Calculator,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Landmark,
  Sparkles,
} from "lucide-react";
import { EarnProduct, ExchangeId } from "@/lib/types";
import { RwaYieldItem, TradFiEtfItem } from "@/lib/tradfi";
import { getEarnProductRating, getEtfRating, getRwaRating } from "@/lib/ratings";
import { simulateProductYield } from "@/lib/calculator";
import {
  localizeAccrual,
  localizeCategoryLabel,
  localizeLiquidity,
  localizeSubscribeLabel,
  localizeTierLabel,
} from "@/lib/i18n";
import { useI18n } from "@/components/I18nProvider";
import { ExchangeBadge } from "@/components/ExchangeBadge";
import { RatingBadge } from "@/components/RatingBadge";

const QUICK_ASSETS = ["USDT", "USDC", "BTC", "ETH"];
const QUICK_DAYS = [7, 30, 90, 365];
const REFERENCE_ETFS = ["SGOV", "BIL", "BOXX"];
const REFERENCE_RWAS = ["USDG", "STBT", "USDY", "sUSDS"];

interface YieldCalculatorProps {
  products: EarnProduct[];
  tradfiEtfs?: TradFiEtfItem[];
  rwaProducts?: RwaYieldItem[];
  onSelectAsset: (asset: string) => void;
}

export function YieldCalculator({
  products,
  tradfiEtfs = [],
  rwaProducts = [],
  onSelectAsset,
}: YieldCalculatorProps) {
  const { locale, t } = useI18n();
  const [asset, setAsset] = useState("USDT");
  const [principalStr, setPrincipalStr] = useState("10000");
  const [days, setDays] = useState(30);
  const [flexibleOnly, setFlexibleOnly] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const principal = useMemo(() => {
    const parsed = Number.parseFloat(principalStr);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [principalStr]);

  const simulations = useMemo(() => {
    const cleanAsset = asset.trim().toUpperCase();
    const candidates = products.filter(
      (p) =>
        p.asset === cleanAsset &&
        p.status === "available" &&
        (!flexibleOnly || p.productType === "flexible")
    );

    const bestByExchange = new Map<
      ExchangeId,
      ReturnType<typeof simulateProductYield>
    >();

    for (const prod of candidates) {
      const sim = simulateProductYield(prod, principal, days);
      const prev = bestByExchange.get(prod.exchange);
      if (!prev || sim.effectiveApr > prev.effectiveApr) {
        bestByExchange.set(prod.exchange, sim);
      }
    }

    return Array.from(bestByExchange.values()).sort(
      (a, b) => b.projectedEarnings - a.projectedEarnings
    );
  }, [products, asset, principal, days, flexibleOnly]);

  const topEarnings = simulations[0]?.projectedEarnings ?? 0;

  function formatTokenAmount(val: number): string {
    if (val >= 1000) {
      return val.toLocaleString("en-US", { maximumFractionDigits: 2 });
    }
    if (val >= 1) return val.toFixed(4);
    if (val >= 0.0001) return val.toFixed(6);
    return val.toFixed(8);
  }

  return (
    <section className="rounded-2xl border border-slate-800/90 bg-slate-900/55 backdrop-blur-md p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
        <div>
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            <Calculator className="h-4 w-4 text-emerald-400" />
            {t.calcTitle}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">{t.calcSubtitle}</p>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={flexibleOnly}
            onChange={(e) => setFlexibleOnly(e.target.checked)}
            className="rounded border-slate-700 bg-slate-950 text-emerald-500 focus:ring-emerald-500/40"
          />
          {t.calcFlexOnly}
        </label>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
        {/* Coin selector */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-slate-400">
            {t.calcCoinLabel}
          </label>
          <input
            type="text"
            value={asset}
            onChange={(e) => setAsset(e.target.value.toUpperCase())}
            placeholder={t.calcCoinPlaceholder}
            className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-3.5 py-2.5 text-sm font-semibold text-white placeholder:text-slate-500 focus:border-emerald-500/60 focus:outline-none"
          />
          <div className="flex flex-wrap gap-1.5">
            {QUICK_ASSETS.map((sym) => (
              <button
                key={sym}
                type="button"
                onClick={() => {
                  setAsset(sym);
                  if (sym === "BTC") setPrincipalStr("1");
                  else if (sym === "ETH") setPrincipalStr("10");
                  else setPrincipalStr("10000");
                }}
                className={`rounded-lg px-2 py-1 text-[11px] font-medium transition-colors ${
                  asset === sym
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                    : "bg-slate-800/70 text-slate-400 border border-slate-700/50 hover:text-slate-200"
                }`}
              >
                {sym}
              </button>
            ))}
          </div>
        </div>

        {/* Principal input */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-slate-400">
            {t.calcPrincipalLabel(asset)}
          </label>
          <input
            type="number"
            min="0"
            step="any"
            value={principalStr}
            onChange={(e) => setPrincipalStr(e.target.value)}
            className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-3.5 py-2.5 text-sm font-semibold text-white tabular-nums focus:border-emerald-500/60 focus:outline-none"
          />
          <div className="flex flex-wrap gap-1.5">
            {["200", "1000", "10000", "100000"].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setPrincipalStr(amt)}
                className="rounded-lg bg-slate-800/70 border border-slate-700/50 px-2 py-1 text-[11px] text-slate-400 hover:text-slate-200 tabular-nums"
              >
                {Number(amt).toLocaleString()}
              </button>
            ))}
          </div>
        </div>

        {/* Holding days */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-slate-400">
            {t.calcDaysLabel}
          </label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="1"
              max="3650"
              value={days}
              onChange={(e) =>
                setDays(Math.max(1, Number.parseInt(e.target.value, 10) || 1))
              }
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-3.5 py-2.5 text-sm font-semibold text-white tabular-nums focus:border-emerald-500/60 focus:outline-none"
            />
            <span className="text-xs text-slate-400 shrink-0">
              {t.calcDayUnit}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_DAYS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDays(d)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-medium tabular-nums transition-colors ${
                  days === d
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
                    : "bg-slate-800/70 text-slate-400 border border-slate-700/50 hover:text-slate-200"
                }`}
              >
                {d === 365 ? t.calcOneYear : t.calcDaysChip(d)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results */}
      {simulations.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/40 py-8 text-center text-sm text-slate-400">
          {t.calcEmpty(asset)}
        </div>
      ) : (
        <div className="space-y-2.5">
          {simulations.map((sim, idx) => {
            const isWinner = idx === 0 && sim.projectedEarnings > 0;
            const barWidth =
              topEarnings > 0
                ? Math.max(4, (sim.projectedEarnings / topEarnings) * 100)
                : 0;
            const isExpanded = expandedId === sim.product.id;

            return (
              <div
                key={sim.product.id}
                className={`rounded-xl border transition-colors ${
                  isWinner
                    ? "border-emerald-500/40 bg-emerald-500/[0.07]"
                    : "border-slate-800/90 bg-slate-950/50"
                }`}
              >
                <div className="p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <ExchangeBadge exchange={sim.product.exchange} />
                        <RatingBadge
                          rating={getEarnProductRating(sim.product)}
                          size="xs"
                        />
                        <span className="text-xs text-slate-300">
                          {localizeCategoryLabel(
                            sim.product.categoryLabel,
                            locale
                          )}
                        </span>
                        {isWinner && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                            <Sparkles className="h-3 w-3" />
                            {t.calcBestBadge}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-400">
                        <span>
                          {t.accrualPrefix}
                          {localizeAccrual(sim.product.accrualStart, locale)}
                        </span>
                        <span className="text-slate-700">·</span>
                        <span
                          className={
                            sim.product.liquidityTier === "instant"
                              ? "text-emerald-400/90"
                              : sim.product.liquidityTier === "short"
                              ? "text-amber-300/90"
                              : "text-rose-300/90"
                          }
                        >
                          {localizeLiquidity(sim.product.liquidity, locale)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 tabular-nums">
                      <div className="text-right">
                        <div className="text-[11px] text-slate-400">
                          {t.calcEffectiveApr}
                        </div>
                        <div
                          className={`text-sm font-bold ${
                            isWinner ? "text-emerald-300" : "text-white"
                          }`}
                        >
                          {sim.effectiveApr.toFixed(2)}%
                        </div>
                      </div>

                      <div className="text-right min-w-[115px]">
                        <div className="text-[11px] text-slate-400">
                          {t.calcProjectedEarnings(days)}
                        </div>
                        <div
                          className={`text-sm font-bold ${
                            isWinner ? "text-emerald-300" : "text-slate-100"
                          }`}
                        >
                          +{formatTokenAmount(sim.projectedEarnings)}{" "}
                          <span className="text-xs font-normal text-slate-400">
                            {sim.product.asset}
                          </span>
                        </div>
                      </div>

                      <a
                        href={sim.product.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20 hover:text-white transition-colors"
                      >
                        {t.subscribe}
                        <ExternalLink className="h-3 w-3" />
                      </a>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : sim.product.id)
                        }
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
                        title={t.calcBreakdownTooltip}
                      >
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Relative bar */}
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800/80">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isWinner
                          ? "bg-gradient-to-r from-emerald-500 to-cyan-400"
                          : "bg-slate-500/70"
                      }`}
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-slate-800/70 bg-slate-950/60 px-4 py-3 text-xs space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-slate-400">
                      <span>
                        {t.calcDailyAvgPrefix}
                        {formatTokenAmount(sim.dailyEarnings)}{" "}
                        {sim.product.asset})
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectAsset(sim.product.asset)}
                        className="text-emerald-400 hover:text-emerald-300 underline underline-offset-2"
                      >
                        {t.calcViewAllAsset(sim.product.asset)}
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      {sim.tierBreakdown.map((tier, i) => (
                        <div
                          key={i}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-900/80 px-3 py-1.5 tabular-nums"
                        >
                          <span className="text-slate-300">
                            {localizeTierLabel(tier.label, locale)}
                          </span>
                          <span className="text-slate-400">
                            {t.calcPrincipalUsed}{" "}
                            {formatTokenAmount(tier.allocated)}{" "}
                            {sim.product.asset}
                          </span>
                          <span className="font-semibold text-emerald-300">
                            {tier.apr.toFixed(2)}% APR → +
                            {formatTokenAmount(tier.earnings)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* Reference US T-Bill ETFs & RWA Yield Dollars when simulating USD stablecoins */}
          {(asset.trim().toUpperCase() === "USDT" ||
            asset.trim().toUpperCase() === "USDC") &&
            (tradfiEtfs.length > 0 || rwaProducts.length > 0) && (
              <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/[0.05] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-amber-300">
                    <Landmark className="h-3.5 w-3.5" />
                    {t.calcRefTitle}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {t.calcRefNote}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {REFERENCE_ETFS.map((sym) => {
                    const etf = tradfiEtfs.find((e) => e.symbol === sym);
                    if (!etf) return null;
                    const estGain =
                      principal * (etf.return1Y / 100) * (days / 365);
                    return (
                      <a
                        key={`etf-${sym}`}
                        href={etf.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg border border-slate-800/90 bg-slate-950/65 px-3 py-2 flex items-center justify-between tabular-nums hover:border-amber-500/45 transition-colors group"
                      >
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-amber-300">
                              {etf.symbol}
                            </span>
                            <RatingBadge rating={getEtfRating(etf)} size="xs" />
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            {t.calcRef1Y} {etf.return1Y.toFixed(2)}%
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs font-bold text-emerald-300">
                            +{formatTokenAmount(estGain)} USD
                          </div>
                          <div className="text-[10px] text-amber-300/80 inline-flex items-center gap-0.5 group-hover:text-amber-200">
                            {t.buyOnBinance}
                            <ExternalLink className="h-2.5 w-2.5" />
                          </div>
                        </div>
                      </a>
                    );
                  })}
                  {REFERENCE_RWAS.map((sym) => {
                    const rwa = rwaProducts.find((r) => r.symbol === sym);
                    if (!rwa) return null;
                    const estGain =
                      principal * (rwa.apy / 100) * (days / 365);
                    const primaryLink =
                      rwa.subscribeLinks?.[0] ?? {
                        label: "去认购",
                        url: rwa.sourceUrl,
                      };
                    return (
                      <a
                        key={`rwa-${sym}`}
                        href={primaryLink.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg border border-slate-800/90 bg-slate-950/65 px-3 py-2 flex items-center justify-between tabular-nums hover:border-cyan-500/45 transition-colors group"
                      >
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-cyan-300">
                              {rwa.symbol}
                            </span>
                            <RatingBadge rating={getRwaRating(rwa)} size="xs" />
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            {t.calcRefApy} {rwa.apy.toFixed(2)}%
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs font-bold text-emerald-300">
                            +{formatTokenAmount(estGain)} USD
                          </div>
                          <div className="text-[10px] text-cyan-300/80 inline-flex items-center gap-0.5 group-hover:text-cyan-200">
                            {localizeSubscribeLabel(primaryLink.label, locale)}
                            <ExternalLink className="h-2.5 w-2.5" />
                          </div>
                        </div>
                      </a>
                    );
                  })}
                </div>
              </div>
            )}
        </div>
      )}
    </section>
  );
}
