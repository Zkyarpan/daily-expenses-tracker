import { Inbox, type LucideIcon } from "lucide-react";

import { Illustration, type IllustrationName } from "@/components/illustrations/Illustrations";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  /** Buttons/links that resolve the empty state (primary first). */
  actions?: React.ReactNode;
  className?: string;
  description?: React.ReactNode;
  /** Heading element; keep the document outline correct for where it is used. */
  headingLevel?: "h2" | "h3";
  icon?: LucideIcon;
  /** A 3D illustration instead of the icon tile (preferred for page-level empty states). */
  illustration?: IllustrationName;
  title: string;
  /** "card" draws its own dashed container; "plain" sits inside an existing card or table. */
  variant?: "card" | "plain";
}

/** Centred icon + heading + guidance + next action. */
export function EmptyState({
  actions,
  className,
  description,
  headingLevel: Heading = "h3",
  icon: Icon = Inbox,
  illustration,
  title,
  variant = "card",
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center px-6 text-center",
        variant === "card" ? "bg-card rounded-3xl py-12 shadow-md sm:py-14" : "py-10",
        className,
      )}
    >
      {illustration ? (
        <Illustration name={illustration} className="mb-5 h-28 w-auto sm:h-32" />
      ) : (
        <div className="bg-muted text-muted-foreground ring-border mb-4 flex size-12 items-center justify-center rounded-2xl ring-1">
          <Icon aria-hidden className="size-5" />
        </div>
      )}
      <Heading className="text-lg font-semibold tracking-tight">{title}</Heading>
      {description && (
        <p className="text-muted-foreground mt-1.5 max-w-md text-sm leading-6">
          {description}
        </p>
      )}
      {actions && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
}
