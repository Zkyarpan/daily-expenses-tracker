"use client";

import { useMemo } from "react";
import { Info, TrendDown, TrendUp, Warning } from "@phosphor-icons/react";

import { ChartIllustration } from "@/components/illustrations/Illustrations";
import { Panel } from "@/components/shared/Panel";
import type { AnalyticsResult } from "@/lib/analytics";
import { analyticsHighlights, type HighlightTone } from "@/lib/analyticsHighlights";
import { cn, formatCurrency } from "@/lib/utils";

const TONE: Record<HighlightTone, { className: string; icon: typeof Info; label: string }> = {
  down: { className: "bg-success/12 text-success", icon: TrendDown, label: "Lower" },
  neutral: { className: "bg-primary/10 text-primary", icon: Info, label: "Fact" },
  up: { className: "bg-warning/14 text-warning", icon: TrendUp, label: "Higher" },
  warning: { className: "bg-destructive/10 text-destructive", icon: Warning, label: "Attention" },
};

interface AnalyticsHighlightsProps {
  data: AnalyticsResult;
  periodLabel: string;
  /** e.g. "2024" or "Nov 2025": what the period is compared with. */
  previousLabel: string;
}

/**
 * "In plain words": a short, factual reading of the charts below. The
 * sentences come from `analyticsHighlights`, which uses the same figures as
 * the charts and omits anything the data cannot support.
 */
export default function AnalyticsHighlights({ data, periodLabel, previousLabel }: AnalyticsHighlightsProps) {
  const highlights = useMemo(
    () => analyticsHighlights(data, formatCurrency, periodLabel, previousLabel),
    [data, periodLabel, previousLabel],
  );
  if (highlights.length === 0) return null;

  return (
    <Panel
      title="In plain words"
      description="What your numbers say for this period, calculated from your own records."
      className="relative overflow-hidden"
    >
      <ChartIllustration
        still
        className="pointer-events-none absolute -top-2 right-4 hidden w-28 opacity-90 lg:block"
      />
      <ul className="grid gap-2.5 md:grid-cols-2 lg:pr-32">
        {highlights.map((h) => {
          const tone = TONE[h.tone];
          const Icon = tone.icon;
          return (
            <li key={h.id} className="bg-surface-raised flex items-start gap-3 rounded-2xl p-3.5">
              <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-xl", tone.className)}>
                <Icon size={16} weight="bold" aria-hidden />
                <span className="sr-only">{tone.label}:</span>
              </span>
              <p className="text-sm leading-6 text-pretty">{h.text}</p>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
