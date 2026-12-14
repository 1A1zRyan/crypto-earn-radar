"use client";

import { ExchangeId, EXCHANGE_META } from "@/lib/types";

interface ExchangeBadgeProps {
  exchange: ExchangeId;
  size?: "sm" | "md";
}

export function ExchangeBadge({ exchange, size = "md" }: ExchangeBadgeProps) {
  const meta = EXCHANGE_META[exchange];
  const sizeClass =
    size === "sm"
      ? "px-2 py-0.5 text-[11px] gap-1.5"
      : "px-2.5 py-1 text-xs gap-1.5";

  return (
    <span
      className={`inline-flex items-center rounded-md border font-medium tracking-tight ${sizeClass} ${meta.bgClass} ${meta.textClass} ${meta.borderClass}`}
    >
      <span
        className="h-1.5 w-1.5 rounded-full shrink-0"
        style={{ backgroundColor: meta.color }}
      />
      {meta.name}
    </span>
  );
}
