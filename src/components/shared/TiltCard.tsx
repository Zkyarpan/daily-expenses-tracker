"use client";

import { useRef } from "react";

import { cn } from "@/lib/utils";

interface TiltCardProps extends React.ComponentProps<"div"> {
  /** Maximum tilt in degrees. Keep small: content must stay readable. */
  max?: number;
}

const canTilt = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(pointer: fine) and (hover: hover)").matches &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Gentle pointer-driven depth for hero cards on desktop. Writes CSS variables
 * straight to the element (no React re-render per mouse move). Touch screens
 * and reduced-motion users get a flat card. A soft light follows the pointer.
 */
export function TiltCard({ children, className, max = 4, onPointerLeave, onPointerMove, style, ...props }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={ref}
      className={cn("tilt-card relative", className)}
      style={style}
      onPointerMove={(e) => {
        onPointerMove?.(e);
        const el = ref.current;
        if (!el || e.pointerType !== "mouse" || !canTilt()) return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        el.style.setProperty("--tilt-x", `${(0.5 - y) * max}deg`);
        el.style.setProperty("--tilt-y", `${(x - 0.5) * max}deg`);
        el.style.setProperty("--glow-x", `${x * 100}%`);
        el.style.setProperty("--glow-y", `${y * 100}%`);
        el.dataset.tilting = "true";
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        const el = ref.current;
        if (!el) return;
        el.style.setProperty("--tilt-x", "0deg");
        el.style.setProperty("--tilt-y", "0deg");
        delete el.dataset.tilting;
      }}
      {...props}
    >
      {children}
    </div>
  );
}
