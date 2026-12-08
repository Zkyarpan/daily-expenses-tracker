"use client";

import { Moon, Sun } from "@phosphor-icons/react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { BAR_ICON_BUTTON } from "./styles";

/**
 * One-click light/dark switch for the top bar. "System" is still available
 * from ⌘K and Profile → Preferences.
 */
export function ModeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Button
      variant="ghost"
      size="icon"
      className={cn(BAR_ICON_BUTTON, className)}
      aria-label="Switch between light and dark theme"
      title="Light / dark"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      {/* Both icons render; CSS shows the right one, so server and client markup match. */}
      <Sun size={18} weight="bold" className="scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" aria-hidden />
      <Moon size={18} weight="bold" className="absolute scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" aria-hidden />
    </Button>
  );
}

/**
 * Sidebar theme control: a light/dark pill switch, or an icon button when the
 * sidebar is collapsed. CSS decides which state shows, so markup is identical
 * on server and client.
 */
export function ThemeSwitch({ compact = false }: { compact?: boolean }) {
  const { resolvedTheme, setTheme } = useTheme();
  const toggle = () => setTheme(resolvedTheme === "dark" ? "light" : "dark");

  if (compact) return <ModeToggle className="size-11 rounded-xl" />;

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch between light and dark theme"
      className="text-muted-foreground hover:bg-sidebar-accent hover:text-foreground flex h-10 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors"
    >
      <Sun size={18} className="dark:hidden" aria-hidden />
      <Moon size={18} className="hidden dark:block" aria-hidden />
      <span className="dark:hidden">Light mode</span>
      <span className="hidden dark:inline">Dark mode</span>
      <span aria-hidden className="bg-muted relative ml-auto h-5 w-9 rounded-full shadow-[inset_0_1px_2px_rgb(0_0_0/0.12)] dark:bg-primary">
        <span className="bg-card absolute top-0.5 left-0.5 size-4 rounded-full shadow-sm transition-transform dark:translate-x-4" />
      </span>
    </button>
  );
}
