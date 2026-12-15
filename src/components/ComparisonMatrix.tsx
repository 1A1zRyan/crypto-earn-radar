"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, ChevronDown, ChevronUp, Crown, ExternalLink, Layers } from "lucide-react";
import {
  CORE_MATRIX_ASSETS,
  EarnProduct,
  ExchangeId,
  EXCHANGE_META,
  EXTRA_MATRIX_ASSETS,
} from "@/lib/types";
import { EXCHANGE_RATINGS } from "@/lib/ratings";
import { RatingBadge } from "@/components/RatingBadge";

const EXCHANGES: ExchangeId[] = ["binance", "okx", "bybit", "gate"];

interface ComparisonMatrixProps {
  products: EarnProduct[];
  rateMode: "base" | "max";
  flexibleOnly: boolean;
  onSelectAsset: (asset: string) => void;
}

export function ComparisonMatrix({
  products,
  rateMode,
  flexibleOnly,
  onSelectAsset,
}: ComparisonMatrixProps) {
  const [showExtraAssets, setShowExtraAssets] = useState(false);

  const visibleAssets = useMemo(
    () =>
      showExtraAssets
        ? [...CORE_MATRIX_ASSETS, ...EXTRA_MATRIX_ASSETS]
        : CORE_MATRIX_ASSETS,
    [showExtraAssets]
  );

  const rows = useMemo(() => {
    const filtered = products.filter((p) => {
      if (p.status !== "available") return false;
      if (flexibleOnly && p.productType !== "flexible") return false;
      return true;
    });

    return visibleAssets.map((asset) => {
      const cells: Record<ExchangeId, EarnProduct | null> = {
        binance: null,
        okx: null,
        bybit: null,
        gate: null,
      };

      for (const p of filtered) {
        if (p.asset !== asset) continue;
        const current = cells[p.exchange];
        const pRate = rateMode === "base" ? p.baseApr : p.apr;
        const curRate = current
          ? rateMode === "base"
            ? current.baseApr
            : current.apr
          : -1;
        if (!current || pRate > curRate) {
          cells[p.exchange] = p;
        }
      }

      let bestExchange: ExchangeId | null = null;
      let bestRate = -1;
      let minRate = Infinity;

      for (const ex of EXCHANGES) {
        const prod = cells[ex];
        if (!prod) continue;
        const r = rateMode === "base" ? prod.baseApr : prod.apr;
        if (r > bestRate) {
          bestRate = r;
          bestExchange = ex;
        }
        if (r < minRate) {
          minRate = r;
        }
      }

      const spread =
        bestRate >= 0 && minRate < Infinity ? bestRate - minRate : 0;

      return { asset, cells, bestExchange, bestRate, spread };
    });
  }, [products, rateMode, flexibleOnly, visibleAssets]);

  return (
    <section className="rounded-2xl border border-slate-800/90 bg-slate-900/55 backdrop-blur-md overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            核心币种跨所对比矩阵
            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-300 border border-emerald-500/25">
              {rateMode === "base" ? "大额基础年化" : "最高含加息年化"}
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            默认聚焦稳定币、BTC 与 ETH · 活期起息：Binance 下一分钟、OKX/Bybit/Gate 下一整点，均支持 T+0 随时申赎
          </p>
        </div>
        <span className="text-xs text-slate-400">
          {flexibleOnly ? "仅统计活期产品" : "包含活期 / 定期 / 链上质押最优"}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800/80 text-[11px] uppercase tracking-wider text-slate-400 bg-slate-950/40">
              <th className="py-3 pl-5 pr-3 font-medium">币种</th>
              {EXCHANGES.map((ex) => (
                <th key={ex} className="py-3 px-3 font-medium text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: EXCHANGE_META[ex].color }}
                    />
                    <span>{EXCHANGE_META[ex].name}</span>
                    <RatingBadge rating={EXCHANGE_RATINGS[ex]} size="xs" />
                  </div>
                </th>
              ))}
              <th className="py-3 pl-3 pr-5 font-medium text-right">跨所利差</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-sm">
            {rows.map((row) => (
              <tr
                key={row.asset}
                onClick={() => onSelectAsset(row.asset)}
                className="group cursor-pointer transition-colors hover:bg-slate-800/45"
              >
                <td className="py-3.5 pl-5 pr-3 font-semibold text-white whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-slate-800 border border-slate-700/80 text-xs font-bold text-slate-200 group-hover:border-emerald-500/40 group-hover:text-emerald-300 transition-colors">
                      {row.asset.slice(0, 3)}
                    </span>
                    <span>{row.asset}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </td>

                {EXCHANGES.map((ex) => {
                  const prod = row.cells[ex];
                  const isBest = row.bestExchange === ex && prod !== null;
                  if (!prod) {
                    return (
                      <td
                        key={ex}
                        className="py-3.5 px-3 text-right text-slate-600 tabular-nums"
                      >
                        —
                      </td>
                    );
                  }
                  const displayRate =
                    rateMode === "base" ? prod.baseApr : prod.apr;
                  const altRate =
                    rateMode === "base" ? prod.apr : prod.baseApr;
                  const tierTooltipParts = [
                    `起息：${prod.accrualStart}`,
                    `流动性：${prod.liquidity}`,
                    ...(prod.tiers?.length
                      ? prod.tiers.map(
                          (t) => `${t.label}: ${t.apr.toFixed(2)}%`
                        )
                      : prod.extraNote
                      ? [prod.extraNote]
                      : []),
                  ];
                  const tierTooltip = tierTooltipParts.join(" | ");

                  return (
                    <td
                      key={ex}
                      className="py-3.5 px-3 text-right tabular-nums"
                      title={tierTooltip}
                    >
                      <div
                        className={`inline-flex flex-col items-end rounded-lg px-2.5 py-1 ${
                          isBest
                            ? "bg-emerald-500/15 ring-1 ring-emerald-500/35"
                            : ""
                        }`}
                      >
                        <div className="flex items-center gap-1">
                          {isBest && (
                            <Crown className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                          )}
                          <span
                            className={`font-semibold ${
                              isBest ? "text-emerald-300" : "text-slate-100"
                            }`}
                          >
                            {displayRate.toFixed(2)}%
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mt-0.5">
                          {prod.durationDays ? (
                            <span className="text-sky-400">
                              {prod.durationDays}天定期
                            </span>
                          ) : prod.productType === "onchain" ? (
                            <span className="text-violet-400">链上</span>
                          ) : prod.hasTieredApr && altRate !== displayRate ? (
                            <span className="inline-flex items-center gap-0.5 text-amber-300/90">
                              <Layers className="h-2.5 w-2.5" />
                              {rateMode === "base"
                                ? `最高 ${altRate.toFixed(2)}%`
                                : `基础 ${altRate.toFixed(2)}%`}
                            </span>
                          ) : (
                            <span>活期</span>
                          )}
                          <a
                            href={prod.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            title={`前往 ${EXCHANGE_META[ex].name} 认购 ${row.asset}`}
                            className="inline-flex items-center gap-0.5 text-cyan-400/80 hover:text-cyan-300 transition-colors"
                          >
                            认购
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        </div>
                      </div>
                    </td>
                  );
                })}

                <td className="py-3.5 pl-3 pr-5 text-right tabular-nums whitespace-nowrap">
                  {row.spread > 0.01 ? (
                    <span className="inline-flex items-center rounded-md bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 text-xs font-medium text-cyan-300">
                      +{row.spread.toFixed(2)}%
                    </span>
                  ) : (
                    <span className="text-xs text-slate-500">0.00%</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Collapsible bar for non-core altcoins */}
      <div className="border-t border-slate-800/70 bg-slate-950/35 px-5 py-2.5 flex items-center justify-center">
        <button
          type="button"
          onClick={() => setShowExtraAssets((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium text-slate-400 hover:bg-slate-800/80 hover:text-slate-200 transition-colors cursor-pointer"
        >
          {showExtraAssets ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              收起其他币种（仅看稳定币 / BTC / ETH）
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              展开其他 {EXTRA_MATRIX_ASSETS.length} 个币种（SOL / BNB / XRP / DOGE 等）
            </>
          )}
        </button>
      </div>
    </section>
  );
}
