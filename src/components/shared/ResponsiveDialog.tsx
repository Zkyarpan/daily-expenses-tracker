"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

interface ResponsiveDialogProps {
  children: React.ReactNode;
  className?: string;
  description?: React.ReactNode;
  /** Hide the visual title (it is still announced). */
  hideHeader?: boolean;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  title: React.ReactNode;
}

/**
 * A centred spring dialog on tablets and desktops, a bottom sheet with a grab
 * handle on phones — the same content and focus handling in both.
 */
export function ResponsiveDialog({
  children,
  className,
  description,
  hideHeader,
  onOpenChange,
  open,
  title,
}: ResponsiveDialogProps) {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="bottom" className={cn("gap-0 overflow-y-auto px-5 pt-3", className)}>
          <span aria-hidden className="bg-border mx-auto mb-3 h-1.5 w-10 shrink-0 rounded-full" />
          <SheetHeader className={cn("p-0 pb-4 text-left", hideHeader && "sr-only")}>
            <SheetTitle className="text-lg font-semibold tracking-tight">{title}</SheetTitle>
            {description ? <SheetDescription>{description}</SheetDescription> : null}
          </SheetHeader>
          <div className="pb-5">{children}</div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn("sm:max-w-lg", className)}>
        <DialogHeader className={cn(hideHeader && "sr-only")}>
          <DialogTitle className="text-xl font-semibold tracking-tight">{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
