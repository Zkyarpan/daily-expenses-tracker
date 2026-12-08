"use client";

import { useId } from "react";

import { cn } from "@/lib/utils";

export interface SegmentOption<T extends string> {
  icon?: React.ReactNode;
  label: string;
  value: T;
}

interface SegmentedControlProps<T extends string> {
  /** Accessible name for the group. */
  ariaLabel: string;
  className?: string;
  onChange: (value: T) => void;
  options: SegmentOption<T>[];
  size?: "md" | "lg";
  value: T;
}

/**
 * iOS-style segmented control: equal-width segments and a thumb that slides
 * to the selected one (pure CSS transform, so it is cheap and respects
 * reduced motion). A radio group for assistive technology; arrow keys move.
 */
export function SegmentedControl<T extends string>({
  ariaLabel,
  className,
  onChange,
  options,
  size = "md",
  value,
}: SegmentedControlProps<T>) {
  const name = useId();
  const index = Math.max(0, options.findIndex((o) => o.value === value));

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn("bg-surface-raised relative grid rounded-2xl p-1 shadow-[inset_0_1px_2px_rgb(0_0_0/0.06)] dark:bg-black/30", className)}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      onKeyDown={(e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        const next = (index + (e.key === "ArrowRight" ? 1 : -1) + options.length) % options.length;
        onChange(options[next].value);
        (e.currentTarget.querySelectorAll("button")[next] as HTMLButtonElement | undefined)?.focus();
      }}
    >
      <span
        aria-hidden
        className="bg-card absolute inset-y-1 left-1 rounded-xl shadow-sm dark:bg-[oklch(0.32_0.02_165)] transition-transform duration-300 ease-[var(--ease-out-quart)]"
        style={{ transform: `translateX(${index * 100}%)`, width: `calc((100% - 0.5rem) / ${options.length})` }}
      />
      {options.map((option, i) => {
        const selected = i === index;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            name={name}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(option.value)}
            className={cn(
              "focus-visible:ring-ring relative z-10 flex items-center justify-center gap-1.5 rounded-xl font-semibold transition-colors focus-visible:ring-2 focus-visible:outline-none",
              size === "lg" ? "h-11 text-sm" : "h-9 text-[13px]",
              selected ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {option.icon}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
