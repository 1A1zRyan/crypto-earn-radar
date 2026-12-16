"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ExternalLink,
  Layers,
  Loader2,
  TrendingUp,
  X,
} from "lucide-react";
import {
  EarnProduct,
  HistoryApiResponse,
  HistoryPoint,
} from "@/lib/types";
import {
  getCexEarnClassMeta,
  getIntlLocale,
  localizeAccrual,
  localizeCategoryLabel,
  localizeExtraNote,
  localizeLiquidity,
  localizeTierLabel,
} from "@/lib/i18n";
import { useI18n } from "@/components/I18nProvider";
import { ExchangeBadge } from "@/components/ExchangeBadge";
import { RatingBadge } from "@/components/RatingBadge";
import { getEarnProductRating } from "@/lib/ratings";

interface AssetDetailDrawerProps {
  asset: string | null;
  products: EarnProduct[];
  onClose: () => void;
}

export function AssetDetailDrawer({
  asset,
  products,
  onClose,
}: AssetDetailDrawerProps) {
  const { locale, t } = useI18n();
  const intlLocale = getIntlLocale(locale);

  const [history, setHistory] = useState<HistoryPoint[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const assetProducts = useMemo(() => {
    if (!asset) return [];
    return products
      .filter((p) => p.asset === asset)
      .sort((a, b) => b.baseApr - a.baseApr);
  }, [asset, products]);

  useEffect(() => {
    if (!asset) return;
    let cancelled = false;
    setLoadingHistory(true);
    setHistory([]);
    setHoverIndex(null);

    fetch(`/api/earn/history?asset=${encodeURIComponent(asset)}`)
      .then((res) => res.json() as Promise<HistoryApiResponse>)
      .then((data) => {
        if (!cancelled && Array.isArray(data.points)) {
          setHistory(data.points);
        }
      })
      .catch(() => {
        if (!cancelled) setHistory([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingHistory(false);
      });

    return () => {
      cancelled = true;
    };
  }, [asset]);

  useEffect(() => {
    if (!asset) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [asset, onClose]);

  if (!asset) return null;

  const chartStats = (() => {
    if (history.length < 2) return null;
    const getVal = (p: HistoryPoint) =>
      p.lendingRate > 0 ? p.lendingRate : p.rate;
    const values = history.map(getVal);
    const minVal = Math.min(...values);
    const maxVal = Math.max(...values);
    const pad = Math.max(0.1, (maxVal - minVal) * 0.18);
    const yMin = Math.max(0, minVal - pad);
    const yMax = maxVal + pad;
    const width = 520;
    const height = 150;

    const coords = history.map((pt, i) => {
      const val = getVal(pt);
      const x = (i / (history.length - 1)) * width;
      const y =
        height - ((val - yMin) / Math.max(0.0001, yMax - yMin)) * height;
      return { x, y, pt, val };
    });

    const linePath = coords
      .map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(" ");
    const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;

    return { width, height, minVal, maxVal, coords, linePath, areaPath };
  })();

  const activePoint =
    hoverIndex !== null && chartStats ? chartStats.coords[hoverIndex] : null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-xs"
        onClick={onClose}
      />

      <aside className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-slate-800 bg-[#0b1120] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-sm font-bold text-emerald-300">
              {asset.slice(0, 4)}
            </span>
            <div>
              <h3 className="text-lg font-bold text-white">
                {t.drawerTitle(asset)}
              </h3>
              <p className="text-xs text-slate-400">
                {t.drawerCount(assetProducts.length)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
            aria-label={t.drawerClose}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* 48h Rate History Chart (OKX Market Reference) */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="flex items-center justify-between mb-3 gap-2">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-200">
                <TrendingUp className="h-4 w-4 text-cyan-400 shrink-0" />
                {t.drawerHistoryTitle}
              </div>
              {activePoint ? (
                <div className="text-xs tabular-nums text-cyan-300 font-semibold">
                  {activePoint.val.toFixed(2)}%{" "}
                  <span className="text-slate-400 font-normal">
                    (
                    {new Date(activePoint.pt.ts).toLocaleString(intlLocale, {
                      month: "2-digit",
                      day: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                    )
                  </span>
                </div>
              ) : chartStats ? (
                <div className="text-[11px] tabular-nums text-slate-400">
                  {t.drawerRangePrefix} {chartStats.minVal.toFixed(2)}% –{" "}
                  {chartStats.maxVal.toFixed(2)}%
                </div>
              ) : null}
            </div>

            {loadingHistory ? (
              <div className="flex h-36 items-center justify-center gap-2 text-xs text-slate-400">
                <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
                {t.drawerHistoryLoading}
              </div>
            ) : !chartStats ? (
              <div className="flex h-28 items-center justify-center text-xs text-slate-500">
                {t.drawerHistoryEmpty(asset)}
              </div>
            ) : (
              <div className="relative">
                <svg
                  viewBox={`0 0 ${chartStats.width} ${chartStats.height}`}
                  className="w-full h-36 overflow-visible"
                  onMouseLeave={() => setHoverIndex(null)}
                >
                  <defs>
                    <linearGradient id="okxAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.32" />
                      <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  <path d={chartStats.areaPath} fill="url(#okxAreaGrad)" />
                  <path
                    d={chartStats.linePath}
                    fill="none"
                    stroke="#22d3ee"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {activePoint && (
                    <>
                      <line
                        x1={activePoint.x}
                        y1={0}
                        x2={activePoint.x}
                        y2={chartStats.height}
                        stroke="rgba(148,163,184,0.35)"
                        strokeDasharray="3 3"
                      />
                      <circle
                        cx={activePoint.x}
                        cy={activePoint.y}
                        r="4.5"
                        fill="#22d3ee"
                        stroke="#0b1120"
                        strokeWidth="2"
                      />
                    </>
                  )}

                  {chartStats.coords.map((c, i) => {
                    const sliceW = chartStats.width / chartStats.coords.length;
                    return (
                      <rect
                        key={c.pt.ts}
                        x={Math.max(0, c.x - sliceW / 2)}
                        y={0}
                        width={sliceW}
                        height={chartStats.height}
                        fill="transparent"
                        onMouseEnter={() => setHoverIndex(i)}
                      />
                    );
                  })}
                </svg>
                <div className="mt-1.5 flex justify-between text-[10px] text-slate-500 tabular-nums">
                  <span>
                    {new Date(history[0].ts).toLocaleString(intlLocale, {
                      month: "2-digit",
                      day: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                  <span>
                    {new Date(history[history.length - 1].ts).toLocaleString(
                      intlLocale,
                      {
                        month: "2-digit",
                        day: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                      }
                    )}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* All products list */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {t.drawerListHeading}
            </h4>

            {assetProducts.map((p) => (
              <div
                key={p.id}
                className="rounded-xl border border-slate-800/90 bg-slate-900/50 p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <ExchangeBadge exchange={p.exchange} />
                      <RatingBadge
                        rating={getEarnProductRating(p)}
                        showRiskLabel
                        size="xs"
                      />
                      {(() => {
                        const cls = getCexEarnClassMeta(p.productType, locale);
                        return (
                          <span
                            title={cls.tooltip}
                            className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium cursor-help ${cls.badgeClass}`}
                          >
                            {cls.label}
                          </span>
                        );
                      })()}
                      <span className="text-xs font-medium text-slate-200">
                        {localizeCategoryLabel(p.categoryLabel, locale)}
                      </span>
                      {p.status === "sold_out" && (
                        <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px] text-rose-300 border border-rose-500/25">
                          {t.soldOutTag}
                        </span>
                      )}
                    </div>
                    {p.extraNote && (
                      <p className="text-[11px] text-slate-400">
                        {localizeExtraNote(p.extraNote, locale)}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[10px]">
                      <span className="rounded bg-slate-800/90 border border-slate-700/70 px-1.5 py-0.5 text-slate-300">
                        {t.accrualPrefix}
                        {localizeAccrual(p.accrualStart, locale)}
                      </span>
                      <span
                        className={`rounded border px-1.5 py-0.5 font-medium ${
                          p.liquidityTier === "instant"
                            ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/25"
                            : p.liquidityTier === "short"
                            ? "bg-amber-500/10 text-amber-300 border-amber-500/25"
                            : "bg-rose-500/10 text-rose-300 border-rose-500/25"
                        }`}
                      >
                        {t.drawerLiquidityPrefix}
                        {localizeLiquidity(p.liquidity, locale)}
                      </span>
                    </div>
                  </div>

                  <div className="text-right tabular-nums shrink-0">
                    <div className="text-lg font-bold text-emerald-300">
                      {p.baseApr.toFixed(2)}%
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {p.hasTieredApr && p.apr !== p.baseApr
                        ? t.drawerMaxTiered(p.apr.toFixed(2))
                        : t.drawerBaseLabel}
                    </div>
                  </div>
                </div>

                {p.hasTieredApr && p.tiers && (
                  <div className="rounded-lg bg-slate-950/60 border border-slate-800/80 p-2.5 space-y-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-amber-300">
                      <Layers className="h-3 w-3" />
                      {t.drawerTierDetails}
                    </div>
                    {p.tiers.map((tier, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between text-xs tabular-nums"
                      >
                        <span className="text-slate-400">
                          {localizeTierLabel(tier.label, locale)}
                        </span>
                        <span className="font-semibold text-slate-200">
                          {tier.apr.toFixed(2)}%
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between pt-1 text-[11px] text-slate-400">
                  <span>
                    {p.minAmount
                      ? `${t.minAmountPrefix} ${p.minAmount} ${p.asset}`
                      : t.drawerNoMin}
                  </span>
                  <a
                    href={p.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1 font-medium text-emerald-300 hover:bg-emerald-500/20 hover:text-white transition-colors"
                  >
                    {t.drawerGoSubscribe}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
