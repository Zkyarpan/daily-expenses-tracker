"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import {
  AUTH_INPUT_CLASS,
  AUTH_LABEL_CLASS,
  AUTH_LINK_CLASS,
  AuthError,
  AuthHeading,
  AuthShell,
  AuthSubmit,
  FieldError,
  PasswordInput,
} from "@/components/auth/AuthShell";
import { startRouteProgress } from "@/components/layout/RouteProgress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { friendlyAuthError } from "@/lib/authMessages";
import { getIsDemoMode } from "@/lib/supabase";
import { createClient } from "@/utils/supabase/client";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/";
  const urlError = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(urlError);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    const errors = {
      email: !email.trim()
        ? "Enter your email address."
        : !EMAIL_PATTERN.test(email.trim())
          ? "That doesn’t look like an email address."
          : undefined,
      password: !password ? "Enter your password." : undefined,
    };
    setFieldErrors(errors);
    if (errors.email || errors.password) {
      document.getElementById(errors.email ? "email" : "password")?.focus();
      return;
    }
    setLoading(true);

    const supabase = createClient();
    if (!supabase) {
      toast.error("Sign-in isn’t available", { description: "Authentication is not configured on this server." });
      setLoading(false);
      return;
    }

    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (authError) {
      const { description, title } = friendlyAuthError("sign-in", authError.message);
      toast.error(title, { description });
      setLoading(false);
      return;
    }

    const fullName = data.user?.user_metadata?.full_name;
    const firstName = typeof fullName === "string" ? fullName.trim().split(/\s+/)[0] : "";
    toast.success(firstName ? `Welcome back, ${firstName}` : "Welcome back", { description: "You’re signed in." });
    startRouteProgress();
    router.push(next);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {error && <AuthError>{error}</AuthError>}

      <div className="space-y-2">
        <Label htmlFor="email" className={AUTH_LABEL_CLASS}>
          Email address
        </Label>
        <Input
          id="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (fieldErrors.email) setFieldErrors((f) => ({ ...f, email: undefined }));
          }}
          disabled={loading}
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={fieldErrors.email ? "email-error" : undefined}
          className={AUTH_INPUT_CLASS}
        />
        <FieldError id="email-error">{fieldErrors.email}</FieldError>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="password" className={AUTH_LABEL_CLASS}>
            Password
          </Label>
          <Link href="/forgot-password" className={`-my-2 py-2 text-xs ${AUTH_LINK_CLASS}`}>
            Forgot password?
          </Link>
        </div>
        <PasswordInput
          id="password"
          placeholder="••••••••"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (fieldErrors.password) setFieldErrors((f) => ({ ...f, password: undefined }));
          }}
          disabled={loading}
          aria-invalid={Boolean(fieldErrors.password)}
          aria-describedby={fieldErrors.password ? "password-error" : undefined}
        />
        <FieldError id="password-error">{fieldErrors.password}</FieldError>
      </div>

      <AuthSubmit loading={loading} loadingText="Signing in…">
        Sign in
      </AuthSubmit>
    </form>
  );
}

export default function LoginPage() {
  return (
    <AuthShell
      heroTitle="Know where your money goes."
      heroText="Record spending in seconds, set budgets that warn you before you overspend, and watch your savings grow."
      features={["Expenses in seconds", "Budget alerts at 80%", "Savings goals", "Plain-English insights"]}
    >
      <AuthHeading title="Welcome back" subtitle="Sign in to see your spending, budgets and goals." />

      {getIsDemoMode() && (
        <div className="bg-highlight/35 text-foreground mb-6 rounded-2xl px-4 py-3.5 text-sm leading-6 ring-1 ring-[color-mix(in_oklch,var(--highlight)_70%,black_10%)]">
          <strong className="font-semibold">Demo mode.</strong> Sign-in isn’t configured on this server, so you can{" "}
          <Link href="/" className="font-semibold underline underline-offset-4">
            explore the app with sample data
          </Link>
          .
        </div>
      )}

      {/* useSearchParams needs a Suspense boundary for static rendering. */}
      <Suspense fallback={<div className="h-[248px]" aria-hidden />}>
        <LoginForm />
      </Suspense>

      <p className="text-muted-foreground mt-6 text-center text-sm">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className={AUTH_LINK_CLASS}>
          Create one →
        </Link>
      </p>
    </AuthShell>
  );
}
