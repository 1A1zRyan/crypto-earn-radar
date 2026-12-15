"use client";

import { RatingInfo } from "@/lib/ratings";
import { localizeRating } from "@/lib/i18n";
import { useI18n } from "@/components/I18nProvider";

interface RatingBadgeProps {
  rating: RatingInfo;
  showRiskLabel?: boolean;
  size?: "xs" | "sm";
}

const TONE_STYLES: Record<RatingInfo["tone"], string> = {
  emerald: "bg-emerald-500/15 text-emerald-300 border-emerald-500/35",
  cyan: "bg-cyan-500/15 text-cyan-300 border-cyan-500/35",
  sky: "bg-sky-500/15 text-sky-300 border-sky-500/35",
  amber: "bg-amber-500/15 text-amber-300 border-amber-500/35",
  rose: "bg-rose-500/15 text-rose-300 border-rose-500/35",
};

export function RatingBadge({
  rating,
  showRiskLabel = false,
  size = "sm",
}: RatingBadgeProps) {
  const { locale } = useI18n();
  const loc = localizeRating(rating, locale);

  const sizeClass =
    size === "xs"
      ? "px-1.5 py-0.5 text-[10px] gap-1"
      : "px-2 py-0.5 text-[11px] gap-1.5";

  return (
    <span
      title={`${loc.grade} (${loc.riskLabel}): ${loc.summary}`}
      className={`inline-flex items-center rounded-md border font-semibold tracking-tight whitespace-nowrap cursor-help ${sizeClass} ${TONE_STYLES[loc.tone]}`}
    >
      <span>{loc.grade}</span>
      {showRiskLabel && (
        <span className="font-normal opacity-85">· {loc.riskLabel}</span>
      )}
    </span>
  );
}
