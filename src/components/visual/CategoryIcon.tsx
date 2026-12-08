import type { Icon as PhosphorIcon } from "@phosphor-icons/react";

import { categoryVisual } from "@/lib/categoryVisuals";
import { cn } from "@/lib/utils";

const SIZES = {
  /** Dense lists and chips. */
  xs: { box: "size-7 rounded-[9px]", icon: 15 },
  sm: { box: "size-9 rounded-[11px]", icon: 18 },
  /** Default: transaction rows. */
  md: { box: "size-11 rounded-[14px]", icon: 22 },
  /** Feature and budget cards. */
  lg: { box: "size-14 rounded-[18px]", icon: 28 },
  /** Hero tiles and pickers (48–72px). */
  xl: { box: "size-[72px] rounded-[22px]", icon: 36 },
} as const;

interface CategoryIconProps {
  className?: string;
  /** Override the colour (any CSS colour). */
  color?: string;
  /** Override the icon. */
  icon?: PhosphorIcon;
  /** Category or concept name ("Grocery", "Savings", "Salary"…). */
  name?: string | null;
  size?: keyof typeof SIZES;
}

/**
 * A dimensional category tile: tinted glass-like surface with a top
 * highlight, a soft coloured drop and a duotone Phosphor icon. The material
 * lives in the `.cat-tile` class (globals.css) so it adapts to dark mode.
 * Decorative — pair it with a visible text label.
 */
export function CategoryIcon({ className, color, icon, name, size = "md" }: CategoryIconProps) {
  const visual = categoryVisual(name);
  const Icon = icon ?? visual.icon;
  const s = SIZES[size];
  return (
    <span
      aria-hidden
      className={cn("cat-tile relative inline-flex shrink-0 items-center justify-center", s.box, className)}
      style={{ "--cat": color ?? visual.color } as React.CSSProperties}
    >
      <Icon size={s.icon} weight="duotone" />
    </span>
  );
}
