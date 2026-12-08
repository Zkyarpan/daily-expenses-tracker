"use client";

import { useLayoutEffect, useRef, useSyncExternalStore } from "react";

import { DEFAULT_CURRENCY } from "@/lib/currency";
import { cn, formatCurrency } from "@/lib/utils";

const noopSubscribe = () => () => {};

const serverFormat = (amount: number) =>
  new Intl.NumberFormat("en-GB", { currency: DEFAULT_CURRENCY, currencyDisplay: "narrowSymbol", style: "currency" }).format(amount);

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

interface AnimatedMoneyProps extends Omit<React.ComponentProps<"span">, "children"> {
  amount: number;
  /** Tween length in ms. */
  duration?: number;
}

/**
 * A currency total that counts to its value on first show and glides between
 * values when it changes (e.g. after adding an expense). The symbol is part of
 * the formatted text, so it always matches the chosen currency. Renders the
 * final value for screen readers and on the server; motion is skipped when
 * the user prefers reduced motion.
 */
export function AnimatedMoney({ amount, className, duration = 900, ...props }: AnimatedMoneyProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !hydrated) return;
    const from = shown.current;
    const to = amount;
    if (reducedMotion() || from === to) {
      el.textContent = formatCurrency(to);
      shown.current = to;
      return;
    }
    let raf = 0;
    let start: number | null = null;
    const step = (ts: number) => {
      start ??= ts;
      const p = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      const value = from + (to - from) * eased;
      el.textContent = formatCurrency(value);
      shown.current = value;
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [amount, duration, hydrated]);

  return (
    <span className={cn("figure", className)} {...props}>
      <span ref={ref} aria-hidden>
        {hydrated ? formatCurrency(amount) : serverFormat(amount)}
      </span>
      <span className="sr-only">{hydrated ? formatCurrency(amount) : serverFormat(amount)}</span>
    </span>
  );
}
