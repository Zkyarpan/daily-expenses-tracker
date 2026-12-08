"use client";

import { useState } from "react";
import {
  BellRinging,
  Check,
  CircleNotch,
  Eye,
  EyeSlash,
  ShoppingCart,
  Sparkle,
  WarningCircle,
} from "@phosphor-icons/react";
import Link from "next/link";

import { LogoMark } from "@/components/brand/Logo";
import { CoinsIllustration, WalletIllustration } from "@/components/illustrations/Illustrations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export const AUTH_INPUT_CLASS =
  // 16px text on phones: anything smaller makes iPhones zoom in on tap.
  "h-12 rounded-2xl px-4 text-base md:text-[15px]";

export const AUTH_LABEL_CLASS = "text-sm font-semibold";

export const AUTH_LINK_CLASS =
  "font-semibold text-primary underline-offset-4 transition-colors hover:underline";

interface AuthShellProps {
  children: React.ReactNode;
  /** Short benefit chips under the brand-panel headline. */
  features?: string[];
  /** Supporting line under the brand-panel headline. */
  heroText: string;
  /** Large headline in the brand panel. */
  heroTitle: string;
}

/** Frosted floating UI chip inside the 3D scene (illustrative, not real data). */
function SceneChip({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "absolute flex items-center gap-3 rounded-2xl border border-white/15 bg-white/12 px-3.5 py-3 text-white shadow-[0_20px_40px_-16px_rgb(0_0_0/0.5)] backdrop-blur-md",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** The large dimensional scene on the right of the desktop auth screens. */
function AuthScene() {
  return (
    <div aria-hidden className="relative mx-auto aspect-square w-full max-w-[520px]">
      {/* Halo */}
      <div className="absolute inset-[12%] rounded-full bg-[#C9F36B]/25 blur-3xl" />
      <WalletIllustration className="absolute inset-x-[6%] top-[14%] w-[88%] drop-shadow-[0_40px_50px_rgb(0_0_0/0.35)]" />
      <CoinsIllustration className="absolute bottom-[2%] left-[0%] w-[30%]" />

      <SceneChip className="float-b top-[12%] left-[2%]">
        <span className="flex size-9 items-center justify-center rounded-xl bg-[#C9F36B] text-[#15251E]">
          <ShoppingCart size={18} weight="duotone" />
        </span>
        <span className="w-32">
          <span className="block text-xs font-semibold">Groceries budget</span>
          <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-white/20">
            <span className="block h-full w-[64%] rounded-full bg-[#C9F36B]" />
          </span>
          <span className="mt-1 block text-[10px] text-white/70">On track · 64% used</span>
        </span>
      </SceneChip>

      <SceneChip className="float-c right-[0%] bottom-[16%]">
        <span className="flex size-9 items-center justify-center rounded-xl bg-white/90 text-[#B7791F]">
          <BellRinging size={18} weight="duotone" />
        </span>
        <span>
          <span className="block text-xs font-semibold">Heads up at 80%</span>
          <span className="block text-[10px] text-white/70">Alerts before you overspend</span>
        </span>
      </SceneChip>
    </div>
  );
}

/**
 * Shared layout for every auth screen (sign in, sign up, forgot password,
 * set new password). Desktop: a calm form column on the left and a deep
 * evergreen stage with an original 3D wallet scene on the right. Phones: one
 * column with a compact illustration, comfortable inputs and a full-width
 * primary action. No horizontal overflow at 320px.
 */
export function AuthShell({ children, features = [], heroText, heroTitle }: AuthShellProps) {
  return (
    <div className="bg-background app-backdrop flex min-h-svh overflow-x-clip lg:p-3">
      {/* Form column */}
      <div className="flex min-w-0 flex-1 flex-col px-5 py-6 sm:px-10 lg:px-14 lg:py-8">
        <Link
          href="/login"
          className="focus-visible:ring-ring flex w-fit items-center gap-2.5 rounded-xl focus-visible:ring-2 focus-visible:outline-none"
        >
          <LogoMark className="size-9" />
          <span className="text-[15px] font-semibold tracking-tight">
            Daily<span className="text-muted-foreground font-medium"> Expenses</span>
          </span>
        </Link>

        <main className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-8 lg:py-12">
          {/* Phones and tablets: a compact version of the scene */}
          <div aria-hidden className="relative mb-7 flex h-36 items-end justify-center overflow-hidden rounded-[28px] bg-[linear-gradient(160deg,#1E9466,#0F5E40_60%,#0B3A28)] lg:hidden">
            <div className="texture-dots absolute inset-0 opacity-20 invert" />
            <div className="absolute -top-10 -right-6 size-40 rounded-full bg-[#C9F36B]/30 blur-2xl" />
            <WalletIllustration className="relative -mb-3 h-36 w-auto" />
          </div>
          {children}
        </main>

        <p className="text-muted-foreground text-center text-xs lg:text-left">
          Private by design — your records are only visible to your account.
        </p>
      </div>

      {/* Brand stage (desktop) */}
      <div className="relative hidden w-[52%] max-w-[860px] flex-col overflow-hidden rounded-[32px] bg-[linear-gradient(155deg,#1A8A5F_0%,#0F5E40_45%,#0A3324_100%)] p-12 text-white lg:flex xl:p-14">
        <div aria-hidden className="texture-dots pointer-events-none absolute inset-0 opacity-25 invert" />
        <div aria-hidden className="pointer-events-none absolute -top-32 -right-24 size-[28rem] rounded-full bg-[#C9F36B]/20 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-40 -left-20 size-[26rem] rounded-full bg-[#36C08C]/25 blur-3xl" />

        <div className="relative z-10 max-w-md">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#E4FFB0] ring-1 ring-white/15">
            <Sparkle size={12} weight="fill" aria-hidden />
            Smart budget alerts built in
          </p>
          <h2 className="mt-5 text-[2.6rem] leading-[1.05] font-semibold text-white xl:text-5xl" style={{ letterSpacing: "-0.045em" }}>
            {heroTitle}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-white/75">{heroText}</p>
          {features.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2">
              {features.map((feature) => (
                <li key={feature} className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90 ring-1 ring-white/10">
                  <Check size={12} weight="bold" className="text-[#C9F36B]" aria-hidden />
                  {feature}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="relative z-10 mt-auto pt-8">
          <AuthScene />
        </div>
      </div>
    </div>
  );
}

/** Page heading above the form. */
export function AuthHeading({ subtitle, title }: { subtitle: React.ReactNode; title: string }) {
  return (
    <div className="mb-7">
      <h1 className="text-[1.85rem] leading-tight font-semibold sm:text-[2.1rem]" style={{ letterSpacing: "-0.045em" }}>
        {title}
      </h1>
      <p className="text-muted-foreground mt-2 text-[15px] leading-6">{subtitle}</p>
    </div>
  );
}

/** Inline message under a field; linked with aria-describedby. */
export function FieldError({ children, id }: { children?: React.ReactNode; id: string }) {
  if (!children) return null;
  return (
    <p id={id} className="text-destructive flex items-center gap-1.5 text-[13px] font-medium">
      <WarningCircle size={14} weight="fill" aria-hidden />
      {children}
    </p>
  );
}

/** Form-level error message. */
export function AuthError({ children }: { children: React.ReactNode }) {
  return (
    <div
      role="alert"
      className="border-destructive/20 bg-destructive/8 text-destructive flex items-start gap-2.5 rounded-2xl border px-4 py-3.5 text-sm font-medium"
    >
      <WarningCircle size={18} weight="fill" className="mt-px shrink-0" aria-hidden />
      <span>{children}</span>
    </div>
  );
}

/** Full-width primary submit button with a loading state. */
export function AuthSubmit({
  children,
  loading,
  loadingText,
}: {
  children: React.ReactNode;
  loading: boolean;
  loadingText: string;
}) {
  return (
    <Button
      type="submit"
      className="h-12 w-full rounded-2xl text-[15px] font-semibold"
      disabled={loading}
      aria-busy={loading}
      size="lg"
    >
      {loading ? (
        <>
          <CircleNotch size={16} weight="bold" className="animate-spin" />
          {loadingText}
        </>
      ) : (
        children
      )}
    </Button>
  );
}

/** Password input with a show/hide toggle. */
export function PasswordInput({
  className,
  hideLabel = "Hide password",
  showLabel = "Show password",
  ...props
}: React.ComponentProps<typeof Input> & { hideLabel?: string; showLabel?: string }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Input
        {...props}
        type={visible ? "text" : "password"}
        className={cn(AUTH_INPUT_CLASS, "pr-12", className)}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="text-muted-foreground hover:text-foreground absolute top-1/2 right-1.5 flex size-10 -translate-y-1/2 items-center justify-center rounded-xl transition-colors"
        aria-label={visible ? hideLabel : showLabel}
      >
        {visible ? <EyeSlash size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}

/**
 * Live checklist for new passwords (length and match). Neutral colours: a
 * met rule turns from muted to foreground with a filled tick.
 */
export function PasswordChecklist({ confirm, password }: { confirm: string; password: string }) {
  const rules = [
    { met: password.length >= 8, text: "At least 8 characters" },
    { met: password.length > 0 && password === confirm, text: "Passwords match" },
  ];

  return (
    <ul className="space-y-1.5" aria-label="Password requirements">
      {rules.map((rule) => (
        <li
          key={rule.text}
          className={cn(
            "flex items-center gap-2 text-xs transition-colors",
            rule.met ? "text-foreground" : "text-muted-foreground",
          )}
        >
          <span
            aria-hidden
            className={cn(
              "flex size-4 items-center justify-center rounded-full transition-colors",
              rule.met ? "bg-foreground text-background" : "bg-muted",
            )}
          >
            {rule.met && <Check size={10} weight="bold" />}
          </span>
          {rule.text}
          <span className="sr-only">{rule.met ? "(met)" : "(not met)"}</span>
        </li>
      ))}
    </ul>
  );
}

/** Confirmation screen shown after an email has been sent. */
export function AuthNotice({
  children,
  icon,
  title,
}: {
  children: React.ReactNode;
  icon: React.ReactNode;
  title: string;
}) {
  return (
    <div role="status">
      <span className="cat-tile mb-6 flex size-16 items-center justify-center rounded-[20px]" style={{ "--cat": "oklch(0.52 0.115 160)" } as React.CSSProperties}>
        {icon}
      </span>
      <h1 className="text-3xl font-semibold" style={{ letterSpacing: "-0.045em" }}>
        {title}
      </h1>
      <div className="text-muted-foreground mt-3 space-y-2 text-sm leading-relaxed">{children}</div>
    </div>
  );
}
