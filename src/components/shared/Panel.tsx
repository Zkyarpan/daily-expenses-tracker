import { cn } from "@/lib/utils";

interface PanelProps extends Omit<React.ComponentProps<"section">, "title"> {
  /** Right-aligned control in the header (a link or small button). */
  action?: React.ReactNode;
  description?: React.ReactNode;
  /** Decorative tile left of the title (e.g. a <CategoryIcon size="sm" />). */
  icon?: React.ReactNode;
  /** Remove inner padding (for edge-to-edge lists and charts). */
  flush?: boolean;
  title?: React.ReactNode;
  /** Heading element for the title. */
  titleAs?: "h2" | "h3";
}

/**
 * The bento tile used across the app: a white surface with the layered
 * shadow-md elevation, a 24px radius and a consistent header (icon, title,
 * description, action). Every dashboard, insights and goals card uses it so
 * spacing and type match everywhere.
 */
export function Panel({
  action,
  children,
  className,
  description,
  flush,
  icon,
  title,
  titleAs: Title = "h2",
  ...props
}: PanelProps) {
  return (
    <section className={cn("bg-card min-w-0 rounded-3xl shadow-md", !flush && "p-5 sm:p-6", className)} {...props}>
      {(title || action) && (
        <header className={cn("mb-4 flex items-start justify-between gap-3", flush && "px-5 pt-5 sm:px-6 sm:pt-6")}>
          <div className="flex min-w-0 items-center gap-3">
            {icon}
            <div className="min-w-0">
              {title && <Title className="truncate text-[15px] font-semibold tracking-tight">{title}</Title>}
              {description && <p className="text-muted-foreground mt-0.5 text-xs leading-5">{description}</p>}
            </div>
          </div>
          {action && <div className="-mt-1 -mr-1.5 shrink-0">{action}</div>}
        </header>
      )}
      {children}
    </section>
  );
}
