"use client";

import { useMemo, useState } from "react";
import {
  Building2,
  ExternalLink,
  Landmark,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { TradFiApiResponse, TradFiEtfItem } from "@/lib/tradfi";

interface TradFiCashSectionProps {
  tradfi: TradFiApiResponse | null;
  bestCryptoUsdtApr: number | null;
  bestCryptoUsdtExchange?: string;
}

type CategoryFilter = "all" | "tbill" | "other_gov" | "credit";

export function TradFiCashSection({
  tradfi,
  bestCryptoUsdtApr,
  bestCryptoUsdtExchange,
}: TradFiCashSectionProps) {
  const [filter, setFilter] = useState<CategoryFilter>("all");

  const etfs = useMemo(() => tradfi?.etfs ?? [], [tradfi]);

  const filteredEtfs = useMemo(() => {
    return etfs.filter((item) => {
      if (filter === "all") return true;
      if (filter === "tbill") return item.category === "纯美债 T-Bills";
      if (filter === "other_gov") {
        return (
          item.category === "浮息美债" || item.category === "期权合成短债"
        );
      }
      return item.category === "超短投资级债";
    });
  }, [etfs, filter]);

  const topEtf = etfs[0] ?? null;
  const sgov = etfs.find((e) => e.symbol === "SGOV") ?? etfs[0] ?? null;

  const spreadVsUsdt =
    sgov && bestCryptoUsdtApr !== null
      ? Number((sgov.return1Y - bestCryptoUsdtApr).toFixed(2))
      : null;

  function categoryBadgeClass(cat: TradFiEtfItem["category"]): string {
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

  return (
    <section className="rounded-2xl border border-slate-800/90 bg-slate-900/55 backdrop-blur-md overflow-hidden">
      {/* Section Header */}
      <div className="border-b border-slate-800/80 p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <Landmark className="h-4 w-4 text-amber-400" />
                美元现金管理 / 短期美债 ETF 专区
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F0B90B]/15 border border-[#F0B90B]/30 px-2 py-0.5 text-[11px] font-medium text-[#F0B90B]">
                <Building2 className="h-3 w-3" />
                Binance 传统金融 · 精选 ETF
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/25 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                <ShieldCheck className="h-3 w-3" />
                低风险现金管理
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              覆盖币安「理财 → 传统金融 → 现金管理」精选 8 只超短期美债与投资级短债 ETF，直接与交易所 USDT 活期基础年化做利差对比
            </p>
          </div>

          {/* Official US Treasury Benchmark Pill */}
          {tradfi?.benchmark && (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs tabular-nums">
              <span className="text-slate-400">美国财政部基准：</span>
              {tradfi.benchmark.tbill1m !== null && (
                <span className="text-slate-200">
                  1M <strong className="text-amber-300">{tradfi.benchmark.tbill1m.toFixed(2)}%</strong>
                </span>
              )}
              {tradfi.benchmark.tbill3m !== null && (
                <>
                  <span className="text-slate-700">|</span>
                  <span className="text-slate-200">
                    3M <strong className="text-amber-300">{tradfi.benchmark.tbill3m.toFixed(2)}%</strong>
                  </span>
                </>
              )}
              {tradfi.benchmark.tbill6m !== null && (
                <>
                  <span className="text-slate-700">|</span>
                  <span className="text-slate-200">
                    6M <strong className="text-amber-300">{tradfi.benchmark.tbill6m.toFixed(2)}%</strong>
                  </span>
                </>
              )}
            </div>
          )}
        </div>

        {/* Spread Comparison Banner */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="rounded-xl border border-slate-800/90 bg-slate-950/55 px-4 py-3 flex items-center justify-between">
            <div>
              <div className="text-[11px] text-slate-400">
                交易所最优 USDT 活期（基础年化）
              </div>
              <div className="text-lg font-bold text-slate-100 tabular-nums mt-0.5">
                {bestCryptoUsdtApr !== null ? `${bestCryptoUsdtApr.toFixed(2)}%` : "—"}
              </div>
            </div>
            <span className="text-[11px] text-slate-400">
              {bestCryptoUsdtExchange || "4 所最优"}
            </span>
          </div>

          <div className="rounded-xl border border-amber-500/30 bg-amber-500/[0.06] px-4 py-3 flex items-center justify-between">
            <div>
              <div className="text-[11px] text-amber-200/80">
                纯美债 ETF 代表（{sgov?.symbol || "SGOV"} 近 1 年回报）
              </div>
              <div className="text-lg font-bold text-amber-300 tabular-nums mt-0.5">
                {sgov ? `${sgov.return1Y.toFixed(2)}%` : "—"}
              </div>
            </div>
            <div className="text-right text-[11px] text-slate-400">
              <div>最高 {topEtf ? `${topEtf.symbol} ${topEtf.return1Y.toFixed(2)}%` : "—"}</div>
              <div>费率 {sgov?.expenseRatio ?? "—"}</div>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.06] px-4 py-3 flex items-center justify-between">
            <div>
              <div className="text-[11px] text-emerald-200/80">
                美债 ETF 较 USDT 活期超额收益
              </div>
              <div className="text-lg font-bold text-emerald-300 tabular-nums mt-0.5 flex items-center gap-1">
                <TrendingUp className="h-4 w-4" />
                {spreadVsUsdt !== null
                  ? `${spreadVsUsdt >= 0 ? "+" : ""}${spreadVsUsdt.toFixed(2)}%`
                  : "—"}
              </div>
            </div>
            <span className="text-[11px] text-emerald-300/80">
              {spreadVsUsdt !== null && spreadVsUsdt > 0 ? "美债占优" : "USDT 占优"}
            </span>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950/70 p-1">
            {(
              [
                ["all", `全部 (${etfs.length})`],
                ["tbill", "纯美债 T-Bills"],
                ["other_gov", "期权 & 浮息美债"],
                ["credit", "超短投资级债"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
                  filter === key
                    ? "bg-amber-500/20 text-amber-300"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <a
            href="https://www.binance.com/zh-CN/earn"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-200 font-medium"
          >
            前往币安「理财 → 传统金融」
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* ETF Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800/80 bg-slate-950/45 text-[11px] uppercase tracking-wider text-slate-400">
              <th className="py-3 pl-5 pr-3 font-medium">ETF 标的 / 底层说明</th>
              <th className="py-3 px-3 font-medium text-right">最新市价</th>
              <th className="py-3 px-3 font-medium text-right">近 1 年回报</th>
              <th className="py-3 px-3 font-medium text-right">近 12 月派息率</th>
              <th className="py-3 px-3 font-medium text-right">较 USDT 活期</th>
              <th className="py-3 px-3 font-medium text-right">费率 / 规模</th>
              <th className="py-3 pl-3 pr-5 font-medium text-right hidden md:table-cell">
                派息方式
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-sm">
            {filteredEtfs.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="py-8 text-center text-xs text-slate-400"
                >
                  正在加载美债 ETF 实时行情...
                </td>
              </tr>
            ) : (
              filteredEtfs.map((etf) => {
                const diff =
                  bestCryptoUsdtApr !== null
                    ? etf.return1Y - bestCryptoUsdtApr
                    : null;

                return (
                  <tr
                    key={etf.symbol}
                    className="transition-colors hover:bg-slate-800/40"
                  >
                    <td className="py-3.5 pl-5 pr-3">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex h-8 w-12 items-center justify-center rounded-lg bg-slate-800 border border-slate-700/80 text-xs font-bold text-amber-300 shrink-0">
                          {etf.symbol}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-semibold text-white text-xs sm:text-sm truncate max-w-[240px]">
                              {etf.name}
                            </span>
                            <span
                              className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium whitespace-nowrap ${categoryBadgeClass(
                                etf.category
                              )}`}
                            >
                              {etf.category}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5 truncate max-w-md">
                            {etf.cnSummary}
                          </p>
                        </div>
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
                      {etf.returnYtd !== null && (
                        <div className="text-[10px] text-slate-400">
                          YTD {etf.returnYtd.toFixed(2)}%
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-3 text-right tabular-nums whitespace-nowrap">
                      {etf.dividendYield !== null ? (
                        <span className="font-medium text-slate-200">
                          {etf.dividendYield.toFixed(2)}%
                        </span>
                      ) : (
                        <span className="text-xs text-violet-300">
                          净值累积
                        </span>
                      )}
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

                    <td className="py-3.5 px-3 text-right tabular-nums whitespace-nowrap">
                      <div className="text-xs font-medium text-slate-200">
                        {etf.expenseRatio}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {etf.aum}
                      </div>
                    </td>

                    <td className="py-3.5 pl-3 pr-5 text-right text-xs text-slate-300 whitespace-nowrap hidden md:table-cell">
                      {etf.payoutFrequency}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Risk & Tax Note */}
      <div className="border-t border-slate-800/80 bg-slate-950/45 px-5 py-3 text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2">
        <span>
          说明：美债 ETF 属于二级市场交易的证券资产（非保本固定存款），收益随美联储利率周期浮动；派息型 ETF（如 SGOV/BIL）现金分红可能涉及预扣税，BOXX 则通过期权策略滚存至净值。
        </span>
        <span className="text-slate-500">
          购买路径：币安 App 理财 → 进阶 → 传统金融 → 精选 ETF
        </span>
      </div>
    </section>
  );
}
