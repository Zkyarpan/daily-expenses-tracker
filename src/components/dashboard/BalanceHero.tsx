"use client";

import { ArrowDownRight, ArrowUpRight, Camera, Minus, Plus, UploadSimple } from "@phosphor-icons/react";
import Link from "next/link";

import { WalletIllustration } from "@/components/illustrations/Illustrations";
import { AnimatedMoney } from "@/components/shared/AnimatedMoney";
import { Money } from "@/components/shared/Money";
import { TiltCard } from "@/components/shared/TiltCard";
import type { MonthOverview } from "@/lib/dashboard/overview";
import { cn } from "@/lib/utils";

/** Change chip for the dark hero: arrow + sign + words, never colour alone. */
function HeroDelta({ value }: { value: number | null }) {
  if (value === null) return <span className="text-white/60">No earlier month to compare</span>;
  const rounded = Math.round(value);
  const Icon = rounded > 0 ? ArrowUpRight : rounded < 0 ? ArrowDownRight : Minus;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold",
        rounded < 0 ? "bg-[#C9F36B] text-[#15251E]" : rounded > 0 ? "bg-white/15 text-white" : "bg-white/10 text-white/80",
      )}
    >
      <Icon size={13} weight="bold" aria-hidden />
      {Math.abs(rounded)}% {rounded < 0 ? "less" : rounded > 0 ? "more" : "same"}
    </span>
  );
}

function HeroStat({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-white/60">{label}</dt>
      <dd className="figure mt-0.5 truncate text-base font-semibold text-white">{children}</dd>
    </div>
  );
}

interface BalanceHeroProps {
  greeting: string;
  /** Monthly income from the profile, when set. Enables "left this month". */
  income: number | null;
  isDemo: boolean;
  monthName: string;
  onAddExpense: () => void;
  onScanReceipt: () => void;
  overview: MonthOverview;
}

/**
 * The primary balance card: a deep evergreen, gently tilting surface with the
 * month's key number (what's left of your income when it is known, otherwise
 * what you've spent), the change against last month, pace, and the two most
 * common actions. A 3D wallet sits on the right.
 */
export function BalanceHero({ greeting, income, isDemo, monthName, onAddExpense, onScanReceipt, overview }: BalanceHeroProps) {
  const left = income === null ? null : Math.round((income - overview.spent) * 100) / 100;
  const period = overview.isCurrentMonth ? `${monthName} so far` : `${monthName} ${overview.year}`;

  return (
    <TiltCard
      max={3}
      data-tour="balance"
      className="relative overflow-hidden rounded-[28px] bg-[linear-gradient(150deg,#1B8C61_0%,#0F5E40_48%,#0A3727_100%)] text-white shadow-xl"
    >
      <div aria-hidden className="texture-dots pointer-events-none absolute inset-0 opacity-20 invert" />
      <div aria-hidden className="pointer-events-none absolute -top-24 right-10 size-72 rounded-full bg-[#C9F36B]/25 blur-3xl" />

      <div className="relative grid gap-6 p-6 sm:p-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 pr-24 text-xs font-semibold md:pr-0">
            <span className="rounded-full bg-white/12 px-2.5 py-1 ring-1 ring-white/15">{period}</span>
            {isDemo && <span className="rounded-full bg-[#C9F36B] px-2.5 py-1 text-[#15251E]">Demo data</span>}
          </div>
          <h1 className="mt-4 pr-24 text-xl font-medium text-white/85 sm:text-2xl md:pr-0">{greeting}</h1>

          <p className="mt-5 text-sm text-white/70">
            {left === null ? `Spent in ${period}` : left >= 0 ? "Left from your income" : "Over your income by"}
          </p>
          <p className="mt-1 text-[2.75rem] leading-none font-semibold sm:text-6xl">
            <AnimatedMoney amount={left === null ? overview.spent : Math.abs(left)} />
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-2 text-xs">
            <HeroDelta value={overview.changePct} />
            {overview.changePct !== null && (
              <span className="text-white/60">{overview.isCurrentMonth ? "than this point last month" : "than the month before"}</span>
            )}
          </div>

          <dl className="mt-6 grid max-w-md grid-cols-3 gap-4 border-t border-white/12 pt-5">
            {left !== null ? (
              <HeroStat label="Spent">
                <Money amount={overview.spent} />
              </HeroStat>
            ) : (
              <HeroStat label="Payments">{overview.transactionCount}</HeroStat>
            )}
            <HeroStat label="Daily average">
              <Money amount={overview.dailyAverage} />
            </HeroStat>
            {overview.projected !== null ? (
              <HeroStat label="On pace for">
                <Money amount={overview.projected} />
              </HeroStat>
            ) : (
              <HeroStat label="Top category">{overview.categories[0]?.name ?? "—"}</HeroStat>
            )}
          </dl>

          <div className="mt-6 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onAddExpense}
              className="flex h-11 items-center gap-2 rounded-full bg-[#C9F36B] px-5 text-sm font-semibold text-[#15251E] shadow-[0_8px_20px_-8px_rgb(201_243_107/0.7)] transition-transform hover:-translate-y-px focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none active:translate-y-0"
            >
              <Plus size={16} weight="bold" aria-hidden />
              Add expense
            </button>
            {isDemo ? (
              <Link
                href="/import-expenses"
                className="flex h-11 items-center gap-2 rounded-full bg-white/10 px-5 text-sm font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
              >
                <UploadSimple size={16} weight="bold" aria-hidden />
                Import statement
              </Link>
            ) : (
              <button
                type="button"
                onClick={onScanReceipt}
                className="flex h-11 items-center gap-2 rounded-full bg-white/10 px-5 text-sm font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
              >
                <Camera size={16} weight="bold" aria-hidden />
                Scan receipt
              </button>
            )}
          </div>
        </div>

        <WalletIllustration className="pointer-events-none absolute top-3 -right-4 w-32 sm:w-44 md:relative md:top-auto md:right-auto md:-mr-4 md:w-[min(15rem,20vw)] xl:w-[min(17rem,20vw)] md:opacity-100 md:drop-shadow-[0_30px_40px_rgb(0_0_0/0.35)]" />
      </div>
    </TiltCard>
  );
}
