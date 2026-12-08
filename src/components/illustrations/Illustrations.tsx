"use client";

/**
 * Original dimensional illustrations for the app's 3D visual system: wallet,
 * coins, payment cards, savings jar, target, receipt, piggy bank, trophy,
 * isometric chart, budget gauge, bell and magnifier.
 *
 * All are plain SVG (no WebGL, no images): layered gradients give a soft
 * material look, an offset darker copy gives thickness, and a blurred ellipse
 * grounds each object. Floating parts use the .float-* classes, which stop
 * under prefers-reduced-motion. Every illustration is decorative (aria-hidden).
 *
 * Palette: evergreen #167D56, lime #C9F36B, ink #15251E, warm gold coins.
 */

import { useId } from "react";

import { cn } from "@/lib/utils";

export interface IllustrationProps {
  className?: string;
  /** Turn off the idle float animation (e.g. in dense lists). */
  still?: boolean;
}

/** Unique, CSS-safe ids for gradients inside one SVG instance. */
function useIds<const T extends readonly string[]>(...names: T): Record<T[number], string> {
  const base = useId().replace(/[^a-zA-Z0-9]/g, "");
  return Object.fromEntries(names.map((n) => [n, `${n}-${base}`])) as Record<T[number], string>;
}

const url = (id: string) => `url(#${id})`;

/** transform-box lets CSS animations move an SVG group around its own box. */
const floatStyle = { transformBox: "fill-box", transformOrigin: "center" } as React.CSSProperties;

function Svg({
  children,
  className,
  viewBox,
}: {
  children: React.ReactNode;
  className?: string;
  viewBox: string;
}) {
  return (
    <svg
      aria-hidden
      className={cn("pointer-events-none overflow-visible select-none", className)}
      fill="none"
      focusable="false"
      viewBox={viewBox}
      xmlns="http://www.w3.org/2000/svg"
    >
      {children}
    </svg>
  );
}

/** Soft contact shadow under an object. */
function Ground({ cx, cy, id, opacity = 0.16, rx, ry = 7 }: { cx: number; cy: number; id: string; opacity?: number; rx: number; ry?: number }) {
  return (
    <>
      <defs>
        <filter id={id} x="-50%" y="-200%" width="200%" height="500%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#0B1410" opacity={opacity} filter={url(id)} />
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Coin (also used inside other scenes)
// ─────────────────────────────────────────────────────────────────────────────

function CoinShape({ cx, cy, ids, r }: { cx: number; cy: number; ids: { edge: string; face: string }; r: number }) {
  const t = Math.max(2.5, r * 0.22);
  return (
    <g>
      <circle cx={cx} cy={cy + t} r={r} fill={url(ids.edge)} />
      <circle cx={cx} cy={cy} r={r} fill={url(ids.face)} />
      <circle cx={cx} cy={cy} r={r * 0.72} stroke="#C98A12" strokeOpacity="0.55" strokeWidth={Math.max(1, r * 0.08)} />
      {/* Embossed growth mark */}
      <path
        d={`M${cx - r * 0.3} ${cy + r * 0.18} L${cx - r * 0.05} ${cy - r * 0.08} L${cx + r * 0.1} ${cy + r * 0.06} L${cx + r * 0.32} ${cy - r * 0.2}`}
        stroke="#B57A0C"
        strokeOpacity="0.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={Math.max(1.2, r * 0.12)}
      />
      <path
        d={`M${cx - r * 0.62} ${cy - r * 0.35} A ${r * 0.75} ${r * 0.75} 0 0 1 ${cx - r * 0.1} ${cy - r * 0.72}`}
        stroke="white"
        strokeOpacity="0.75"
        strokeLinecap="round"
        strokeWidth={Math.max(1, r * 0.1)}
      />
    </g>
  );
}

function CoinDefs({ ids }: { ids: { edge: string; face: string } }) {
  return (
    <defs>
      <linearGradient id={ids.face} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#FFF1B8" />
        <stop offset="0.45" stopColor="#F9CF5A" />
        <stop offset="1" stopColor="#E9A92A" />
      </linearGradient>
      <linearGradient id={ids.edge} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#D2901A" />
        <stop offset="1" stopColor="#A86A08" />
      </linearGradient>
    </defs>
  );
}

/** A small stack of floating coins. */
export function CoinsIllustration({ className, still }: IllustrationProps) {
  const ids = useIds("face", "edge", "shadow");
  const coin = { edge: ids.edge, face: ids.face };
  return (
    <Svg className={className} viewBox="0 0 160 150">
      <CoinDefs ids={coin} />
      <Ground cx={80} cy={136} id={ids.shadow} rx={46} />
      {/* Stack */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <ellipse cx={74} cy={118 - i * 10 + 5} rx={34} ry={11} fill={url(ids.edge)} />
          <ellipse cx={74} cy={118 - i * 10} rx={34} ry={11} fill={url(ids.face)} />
          <ellipse cx={74} cy={118 - i * 10} rx={24} ry={7} stroke="#C98A12" strokeOpacity="0.45" strokeWidth="2" />
        </g>
      ))}
      <g className={cn(!still && "float-a")} style={floatStyle}>
        <CoinShape cx={118} cy={50} ids={coin} r={20} />
      </g>
      <g className={cn(!still && "float-c")} style={floatStyle}>
        <CoinShape cx={40} cy={36} ids={coin} r={13} />
      </g>
    </Svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Wallet
// ─────────────────────────────────────────────────────────────────────────────

export function WalletIllustration({ className, still }: IllustrationProps) {
  const ids = useIds("body", "back", "flap", "gloss", "lime", "ink", "button", "face", "edge", "shadow");
  const coin = { edge: ids.edge, face: ids.face };
  return (
    <Svg className={className} viewBox="0 0 220 190">
      <defs>
        <linearGradient id={ids.body} x1="0" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#34C08B" />
          <stop offset="0.5" stopColor="#1A8A5F" />
          <stop offset="1" stopColor="#0F5E40" />
        </linearGradient>
        <linearGradient id={ids.back} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0E5239" />
          <stop offset="1" stopColor="#0A3B29" />
        </linearGradient>
        <linearGradient id={ids.flap} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1C7A56" />
          <stop offset="1" stopColor="#0C4A33" />
        </linearGradient>
        <linearGradient id={ids.gloss} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="white" stopOpacity="0.35" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={ids.lime} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E6FFA6" />
          <stop offset="1" stopColor="#A9E33C" />
        </linearGradient>
        <linearGradient id={ids.ink} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3A5649" />
          <stop offset="1" stopColor="#15251E" />
        </linearGradient>
        <radialGradient id={ids.button} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#F4FFD6" />
          <stop offset="1" stopColor="#B4E64A" />
        </radialGradient>
      </defs>
      <CoinDefs ids={coin} />
      <Ground cx={112} cy={176} id={ids.shadow} rx={84} ry={8} />

      {/* Cards tucked in the wallet */}
      <g transform="rotate(-9 100 70)">
        <rect x="52" y="28" width="112" height="70" rx="12" fill={url(ids.ink)} />
        <rect x="64" y="44" width="18" height="13" rx="3" fill="#E9C35A" opacity="0.9" />
      </g>
      <g transform="rotate(5 120 70)">
        <rect x="66" y="34" width="112" height="70" rx="12" fill={url(ids.lime)} />
        <rect x="66" y="34" width="112" height="70" rx="12" stroke="white" strokeOpacity="0.6" />
        <circle cx="160" cy="52" r="8" fill="#15251E" opacity="0.12" />
        <circle cx="150" cy="52" r="8" fill="#15251E" opacity="0.12" />
        <rect x="78" y="80" width="46" height="5" rx="2.5" fill="#15251E" opacity="0.18" />
      </g>

      {/* Wallet thickness, then body */}
      <rect x="30" y="72" width="164" height="98" rx="24" fill={url(ids.back)} />
      <rect x="24" y="64" width="164" height="98" rx="24" fill={url(ids.body)} />
      <rect x="24" y="64" width="164" height="50" rx="24" fill={url(ids.gloss)} />
      <rect x="34" y="74" width="144" height="78" rx="17" stroke="white" strokeOpacity="0.28" strokeDasharray="4 5" strokeWidth="1.5" />

      {/* Clasp */}
      <rect x="132" y="92" width="66" height="44" rx="16" fill={url(ids.flap)} />
      <rect x="132" y="92" width="66" height="44" rx="16" stroke="white" strokeOpacity="0.14" />
      <rect x="138" y="98" width="54" height="32" rx="11" stroke="#C9F36B" strokeOpacity="0.55" strokeDasharray="3 4" strokeWidth="1.3" />
      <circle cx="176" cy="114" r="9" fill={url(ids.button)} />
      <circle cx="173" cy="111" r="3" fill="white" opacity="0.8" />

      {/* Floating coins */}
      <g className={cn(!still && "float-a")} style={floatStyle}>
        <CoinShape cx={36} cy={44} ids={coin} r={15} />
      </g>
      <g className={cn(!still && "float-c")} style={floatStyle}>
        <CoinShape cx={198} cy={30} ids={coin} r={11} />
      </g>
    </Svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Stacked payment cards
// ─────────────────────────────────────────────────────────────────────────────

export function CardsIllustration({ className, still }: IllustrationProps) {
  const ids = useIds("green", "ink", "lime", "chip", "gloss", "shadow");
  return (
    <Svg className={className} viewBox="0 0 220 170">
      <defs>
        <linearGradient id={ids.green} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#38C58F" />
          <stop offset="0.55" stopColor="#167D56" />
          <stop offset="1" stopColor="#0D5139" />
        </linearGradient>
        <linearGradient id={ids.ink} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3D5A4C" />
          <stop offset="1" stopColor="#15251E" />
        </linearGradient>
        <linearGradient id={ids.lime} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#EEFFC2" />
          <stop offset="1" stopColor="#B5EA4C" />
        </linearGradient>
        <linearGradient id={ids.chip} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFE9A3" />
          <stop offset="1" stopColor="#D9A532" />
        </linearGradient>
        <linearGradient id={ids.gloss} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="white" stopOpacity="0.32" />
          <stop offset="0.5" stopColor="white" stopOpacity="0" />
        </linearGradient>
      </defs>
      <Ground cx={112} cy={158} id={ids.shadow} rx={80} ry={7} />
      <g className={cn(!still && "float-b")} style={floatStyle}>
        <g transform="rotate(-14 110 80)">
          <rect x="44" y="34" width="140" height="88" rx="16" fill={url(ids.lime)} />
        </g>
        <g transform="rotate(-5 110 84)">
          <rect x="40" y="42" width="140" height="88" rx="16" fill={url(ids.ink)} />
          <rect x="40" y="42" width="140" height="88" rx="16" fill={url(ids.gloss)} />
        </g>
        <g transform="rotate(5 110 92)">
          <rect x="38" y="52" width="140" height="88" rx="16" fill={url(ids.green)} />
          <rect x="38" y="52" width="140" height="88" rx="16" fill={url(ids.gloss)} />
          <rect x="38.5" y="52.5" width="139" height="87" rx="15.5" stroke="white" strokeOpacity="0.22" />
          <rect x="54" y="72" width="24" height="18" rx="4" fill={url(ids.chip)} />
          <path d="M54 81h24M66 72v18" stroke="#A97A12" strokeOpacity="0.45" />
          {/* Contactless */}
          <path d="M150 74a8 8 0 0 1 0 12M155 70a14 14 0 0 1 0 20" stroke="white" strokeOpacity="0.75" strokeLinecap="round" strokeWidth="2" />
          {[0, 1, 2, 3].map((g) => (
            <g key={g}>
              {[0, 1, 2, 3].map((d) => (
                <circle key={d} cx={56 + g * 26 + d * 5} cy="110" r="1.6" fill="white" opacity="0.8" />
              ))}
            </g>
          ))}
          <circle cx="152" cy="124" r="7" fill="#C9F36B" />
          <circle cx="162" cy="124" r="7" fill="white" opacity="0.55" />
        </g>
      </g>
    </Svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Savings jar
// ─────────────────────────────────────────────────────────────────────────────

export function JarIllustration({ className, still }: IllustrationProps) {
  const ids = useIds("glass", "lid", "label", "face", "edge", "shadow");
  const coin = { edge: ids.edge, face: ids.face };
  return (
    <Svg className={className} viewBox="0 0 170 190">
      <defs>
        <linearGradient id={ids.glass} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#E9F7EE" stopOpacity="0.9" />
          <stop offset="0.5" stopColor="#D2EEDD" stopOpacity="0.55" />
          <stop offset="1" stopColor="#B7E2C8" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id={ids.lid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2DB07F" />
          <stop offset="1" stopColor="#0F5E40" />
        </linearGradient>
        <linearGradient id={ids.label} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ECFFB8" />
          <stop offset="1" stopColor="#BDEB5A" />
        </linearGradient>
      </defs>
      <CoinDefs ids={coin} />
      <Ground cx={85} cy={178} id={ids.shadow} rx={56} />
      {/* Coins inside (drawn first, glass over them) */}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <ellipse cx={85 + (i % 2 ? 6 : -4)} cy={160 - i * 9 + 4} rx={36} ry={10} fill={url(ids.edge)} />
          <ellipse cx={85 + (i % 2 ? 6 : -4)} cy={160 - i * 9} rx={36} ry={10} fill={url(ids.face)} />
        </g>
      ))}
      {/* Jar glass */}
      <path
        d="M52 46h66v10c0 4 6 8 12 14 8 8 10 18 10 30v52c0 14-10 24-24 24H54c-14 0-24-10-24-24v-52c0-12 2-22 10-30 6-6 12-10 12-14z"
        fill={url(ids.glass)}
      />
      <path
        d="M52 46h66v10c0 4 6 8 12 14 8 8 10 18 10 30v52c0 14-10 24-24 24H54c-14 0-24-10-24-24v-52c0-12 2-22 10-30 6-6 12-10 12-14z"
        stroke="#7CC9A0"
        strokeOpacity="0.6"
        strokeWidth="1.5"
      />
      <path d="M44 92c-2 10-2 40 0 60" stroke="white" strokeOpacity="0.9" strokeLinecap="round" strokeWidth="5" />
      <path d="M52 80c-1 3-2 6-2 8" stroke="white" strokeOpacity="0.8" strokeLinecap="round" strokeWidth="3" />
      {/* Label */}
      <rect x="58" y="98" width="54" height="34" rx="9" fill={url(ids.label)} />
      <path d="M85 124v-12m0 0c-5-1-8-4-8-9 5 0 8 3 8 9zm0 0c5-1 8-4 8-9-5 0-8 3-8 9z" stroke="#15251E" strokeOpacity="0.7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
      {/* Lid */}
      <rect x="48" y="32" width="74" height="20" rx="7" fill={url(ids.lid)} />
      <path d="M58 36v12M68 36v12M78 36v12M88 36v12M98 36v12M108 36v12" stroke="white" strokeOpacity="0.18" strokeWidth="2" />
      <rect x="72" y="34" width="26" height="4" rx="2" fill="#0A3B29" />
      {/* Coin dropping in */}
      <g className={cn(!still && "float-a")} style={floatStyle}>
        <CoinShape cx={85} cy={12} ids={coin} r={11} />
      </g>
    </Svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Target (financial goals)
// ─────────────────────────────────────────────────────────────────────────────

export function TargetIllustration({ className, still }: IllustrationProps) {
  const ids = useIds("edge", "ring", "lime", "shadow");
  return (
    <Svg className={className} viewBox="0 0 180 180">
      <defs>
        <linearGradient id={ids.edge} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0F5E40" />
          <stop offset="1" stopColor="#0A3B29" />
        </linearGradient>
        <linearGradient id={ids.ring} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3CC793" />
          <stop offset="1" stopColor="#167D56" />
        </linearGradient>
        <radialGradient id={ids.lime} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#F2FFCC" />
          <stop offset="1" stopColor="#ADE53F" />
        </radialGradient>
      </defs>
      <Ground cx={86} cy={168} id={ids.shadow} rx={62} />
      <circle cx="84" cy="98" r="64" fill={url(ids.edge)} />
      <circle cx="84" cy="90" r="64" fill={url(ids.ring)} />
      <circle cx="84" cy="90" r="49" fill="white" />
      <circle cx="84" cy="90" r="36" fill={url(ids.ring)} />
      <circle cx="84" cy="90" r="23" fill="white" />
      <circle cx="84" cy="90" r="13" fill={url(ids.lime)} />
      <path d="M40 52a58 58 0 0 1 34-24" stroke="white" strokeOpacity="0.5" strokeLinecap="round" strokeWidth="4" />
      {/* Arrow */}
      <g className={cn(!still && "float-c")} style={floatStyle}>
        <path d="M88 86 150 28" stroke="#15251E" strokeLinecap="round" strokeWidth="5" />
        <path d="M150 28l6-18 6 6-6 6 18-6-6 6-6 6z" fill="#C9F36B" stroke="#15251E" strokeLinejoin="round" strokeWidth="2.5" />
        <circle cx="88" cy="86" r="4" fill="#15251E" />
      </g>
    </Svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Receipt
// ─────────────────────────────────────────────────────────────────────────────

export function ReceiptIllustration({ className, still }: IllustrationProps) {
  const ids = useIds("paper", "badge", "shadow");
  // Torn bottom edge: nine teeth running right to left.
  const torn = `M38 20h90v140 ${Array.from({ length: 9 }, () => "l-5 7 l-5 -7").join(" ")}z`;
  return (
    <Svg className={className} viewBox="0 0 170 190">
      <defs>
        <linearGradient id={ids.paper} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#EEF2EA" />
        </linearGradient>
        <radialGradient id={ids.badge} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#F2FFCC" />
          <stop offset="1" stopColor="#ADE53F" />
        </radialGradient>
      </defs>
      <Ground cx={84} cy={178} id={ids.shadow} rx={50} />
      <g transform="rotate(-5 84 96)">
        <path d={torn} fill="#D7DED2" transform="translate(4 6)" />
        <path d={torn} fill={url(ids.paper)} />
        <rect x="52" y="36" width="40" height="7" rx="3.5" fill="#15251E" opacity="0.8" />
        {[58, 72, 86, 100].map((y, i) => (
          <g key={y}>
            <rect x="52" y={y} width={[44, 36, 50, 30][i]} height="5" rx="2.5" fill="#15251E" opacity="0.14" />
            <rect x={98 + (i % 2) * 4} y={y} width={[16, 12, 16, 12][i]} height="5" rx="2.5" fill="#15251E" opacity="0.2" />
          </g>
        ))}
        <path d="M52 118h62" stroke="#15251E" strokeOpacity="0.25" strokeDasharray="3 4" strokeWidth="1.5" />
        <rect x="52" y="128" width="28" height="8" rx="4" fill="#15251E" opacity="0.75" />
        <rect x="90" y="128" width="24" height="8" rx="4" fill="#167D56" />
      </g>
      <g className={cn(!still && "float-a")} style={floatStyle}>
        <circle cx="132" cy="34" r="18" fill={url(ids.badge)} />
        <circle cx="132" cy="34" r="18" stroke="white" strokeOpacity="0.8" strokeWidth="2" />
        <path d="M124 34l6 6 10-11" stroke="#15251E" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.5" />
      </g>
    </Svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Piggy bank
// ─────────────────────────────────────────────────────────────────────────────

export function PiggyIllustration({ className, still }: IllustrationProps) {
  const ids = useIds("body", "dark", "snout", "gloss", "face", "edge", "shadow");
  const coin = { edge: ids.edge, face: ids.face };
  return (
    <Svg className={className} viewBox="0 0 210 180">
      <defs>
        <linearGradient id={ids.body} x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="#9EEBC3" />
          <stop offset="0.55" stopColor="#4CC795" />
          <stop offset="1" stopColor="#24966A" />
        </linearGradient>
        <linearGradient id={ids.dark} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1F8A60" />
          <stop offset="1" stopColor="#136B49" />
        </linearGradient>
        <linearGradient id={ids.snout} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#B8F2D2" />
          <stop offset="1" stopColor="#5BCB9C" />
        </linearGradient>
        <radialGradient id={ids.gloss} cx="0.35" cy="0.2" r="0.6">
          <stop offset="0" stopColor="white" stopOpacity="0.65" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
      </defs>
      <CoinDefs ids={coin} />
      <Ground cx={104} cy={170} id={ids.shadow} rx={70} />
      {/* Legs */}
      <rect x="58" y="128" width="20" height="34" rx="9" fill={url(ids.dark)} />
      <rect x="126" y="128" width="20" height="34" rx="9" fill={url(ids.dark)} />
      {/* Tail */}
      <path d="M170 100c12-2 16 8 9 12-6 3-8-6 0-8" stroke="#24966A" strokeLinecap="round" strokeWidth="5" />
      {/* Body */}
      <ellipse cx="104" cy="104" rx="70" ry="54" fill={url(ids.body)} />
      <ellipse cx="104" cy="104" rx="70" ry="54" fill={url(ids.gloss)} />
      {/* Front legs over body */}
      <rect x="72" y="134" width="20" height="30" rx="9" fill={url(ids.body)} />
      <rect x="114" y="134" width="20" height="30" rx="9" fill={url(ids.body)} />
      {/* Ear */}
      <path d="M62 62c-6-18 4-28 18-26 4 10 2 20-6 30z" fill={url(ids.dark)} />
      {/* Snout */}
      <ellipse cx="38" cy="108" rx="16" ry="20" fill={url(ids.snout)} />
      <ellipse cx="34" cy="102" rx="3" ry="4.5" fill="#136B49" />
      <ellipse cx="34" cy="114" rx="3" ry="4.5" fill="#136B49" />
      {/* Eye */}
      <circle cx="64" cy="88" r="5" fill="#15251E" />
      <circle cx="62.5" cy="86.5" r="1.6" fill="white" />
      {/* Coin slot */}
      <rect x="92" y="54" width="34" height="7" rx="3.5" fill="#136B49" />
      <g className={cn(!still && "float-a")} style={floatStyle}>
        <CoinShape cx={109} cy={24} ids={coin} r={14} />
      </g>
    </Svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Trophy (goal complete)
// ─────────────────────────────────────────────────────────────────────────────

export function TrophyIllustration({ className, still }: IllustrationProps) {
  const ids = useIds("gold", "goldDark", "base", "shadow");
  const confetti = [
    { c: "#C9F36B", r: 20, x: 22, y: 40 },
    { c: "#167D56", r: -30, x: 150, y: 30 },
    { c: "#F9CF5A", r: 45, x: 140, y: 80 },
    { c: "#167D56", r: 10, x: 28, y: 96 },
    { c: "#C9F36B", r: -15, x: 120, y: 12 },
    { c: "#F9CF5A", r: 60, x: 46, y: 14 },
  ];
  return (
    <Svg className={className} viewBox="0 0 170 190">
      <defs>
        <linearGradient id={ids.gold} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFF1B8" />
          <stop offset="0.45" stopColor="#F9CF5A" />
          <stop offset="1" stopColor="#DB9A1E" />
        </linearGradient>
        <linearGradient id={ids.goldDark} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#D2901A" />
          <stop offset="1" stopColor="#A86A08" />
        </linearGradient>
        <linearGradient id={ids.base} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2A4437" />
          <stop offset="1" stopColor="#15251E" />
        </linearGradient>
      </defs>
      <Ground cx={86} cy={178} id={ids.shadow} rx={48} />
      {/* Handles */}
      <path d="M50 50c-22 0-24 34 4 40M120 50c22 0 24 34-4 40" stroke={url(ids.goldDark)} strokeLinecap="round" strokeWidth="8" />
      {/* Cup */}
      <path d="M44 34h82v30c0 26-18 44-41 44S44 90 44 64z" fill={url(ids.gold)} />
      <ellipse cx="85" cy="34" rx="41" ry="8" fill={url(ids.goldDark)} />
      <ellipse cx="85" cy="33" rx="36" ry="5.5" fill="#B87B10" />
      <path d="M58 46c0 20 6 36 18 44" stroke="white" strokeOpacity="0.55" strokeLinecap="round" strokeWidth="5" />
      <path d="M85 52l5.6 11.4 12.6 1.8-9.1 8.9 2.1 12.5L85 80.7l-11.2 5.9 2.1-12.5-9.1-8.9 12.6-1.8z" fill="white" opacity="0.85" />
      {/* Stem + base */}
      <rect x="77" y="106" width="16" height="22" rx="4" fill={url(ids.goldDark)} />
      <rect x="56" y="128" width="58" height="14" rx="6" fill={url(ids.gold)} />
      <rect x="48" y="144" width="74" height="26" rx="8" fill={url(ids.base)} />
      <rect x="64" y="152" width="42" height="9" rx="4.5" fill="#C9F36B" opacity="0.9" />
      <g className={cn(!still && "float-c")} style={floatStyle}>
        {confetti.map((p) => (
          <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width="9" height="5" rx="2" fill={p.c} transform={`rotate(${p.r} ${p.x + 4} ${p.y + 2})`} />
        ))}
      </g>
    </Svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Isometric chart (insights)
// ─────────────────────────────────────────────────────────────────────────────

function IsoBar({ fill, h, side, top, x, base }: { base: number; fill: string; h: number; side: string; top: string; x: number }) {
  const w = 26;
  const dx = 14;
  const dy = -9;
  const y = base - h;
  return (
    <g>
      <polygon points={`${x + w},${y} ${x + w + dx},${y + dy} ${x + w + dx},${base + dy} ${x + w},${base}`} fill={side} />
      <polygon points={`${x},${y} ${x + dx},${y + dy} ${x + w + dx},${y + dy} ${x + w},${y}`} fill={top} />
      <rect x={x} y={y} width={w} height={h} fill={fill} />
    </g>
  );
}

export function ChartIllustration({ className, still }: IllustrationProps) {
  const ids = useIds("front", "lime", "plate", "shadow");
  const base = 140;
  return (
    <Svg className={className} viewBox="0 0 220 180">
      <defs>
        <linearGradient id={ids.front} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2DB07F" />
          <stop offset="1" stopColor="#146E4C" />
        </linearGradient>
        <linearGradient id={ids.lime} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E3FF9E" />
          <stop offset="1" stopColor="#A8DE3C" />
        </linearGradient>
        <linearGradient id={ids.plate} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#E6ECE3" />
        </linearGradient>
      </defs>
      <Ground cx={112} cy={166} id={ids.shadow} rx={88} ry={8} />
      {/* Plate */}
      <polygon points="18,150 40,132 206,132 184,150" fill={url(ids.plate)} />
      <polygon points="18,150 184,150 184,158 18,158" fill="#CBD5C6" />
      <polygon points="184,150 206,132 206,140 184,158" fill="#B4C0AE" />
      <IsoBar base={base} fill={url(ids.front)} h={34} side="#0D5139" top="#4FD3A1" x={36} />
      <IsoBar base={base} fill={url(ids.front)} h={56} side="#0D5139" top="#4FD3A1" x={74} />
      <IsoBar base={base} fill={url(ids.front)} h={44} side="#0D5139" top="#4FD3A1" x={112} />
      <IsoBar base={base} fill={url(ids.lime)} h={86} side="#8FC22B" top="#F1FFC9" x={150} />
      <g className={cn(!still && "float-a")} style={floatStyle}>
        <path d="M46 84 84 62 122 74 168 30" stroke="#15251E" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.5" />
        {[
          [46, 84],
          [84, 62],
          [122, 74],
        ].map(([cx, cy]) => (
          <circle key={cx} cx={cx} cy={cy} r="5" fill="white" stroke="#15251E" strokeWidth="3" />
        ))}
        <circle cx="168" cy="30" r="9" fill="#C9F36B" stroke="#15251E" strokeWidth="3" />
      </g>
    </Svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Budget gauge
// ─────────────────────────────────────────────────────────────────────────────

export function GaugeIllustration({ className, still }: IllustrationProps) {
  const ids = useIds("arc", "shadow");
  return (
    <Svg className={className} viewBox="0 0 200 140">
      <defs>
        <linearGradient id={ids.arc} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#167D56" />
          <stop offset="0.6" stopColor="#7DD95A" />
          <stop offset="1" stopColor="#C9F36B" />
        </linearGradient>
      </defs>
      <Ground cx={100} cy={128} id={ids.shadow} rx={74} />
      <path d="M26 112a74 74 0 0 1 148 0" stroke="#0D5139" strokeOpacity="0.35" strokeLinecap="round" strokeWidth="24" transform="translate(0 6)" />
      <path d="M26 112a74 74 0 0 1 148 0" className="stroke-muted" strokeLinecap="round" strokeWidth="24" />
      <path d="M26 112a74 74 0 0 1 118-59" stroke={url(ids.arc)} strokeLinecap="round" strokeWidth="24" />
      <path d="M34 92a68 68 0 0 1 30-42" stroke="white" strokeOpacity="0.55" strokeLinecap="round" strokeWidth="4" />
      <g className={cn(!still && "float-c")} style={{ ...floatStyle, transformOrigin: "100px 112px" }}>
        <path d="M100 112 138 70" stroke="#15251E" strokeLinecap="round" strokeWidth="6" />
      </g>
      <circle cx="100" cy="112" r="12" fill="#15251E" />
      <circle cx="96" cy="108" r="3.5" fill="white" opacity="0.6" />
    </Svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Bell (notifications)
// ─────────────────────────────────────────────────────────────────────────────

export function BellIllustration({ className, still }: IllustrationProps) {
  const ids = useIds("bell", "gloss", "shadow");
  return (
    <Svg className={className} viewBox="0 0 170 170">
      <defs>
        <linearGradient id={ids.bell} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3CC793" />
          <stop offset="0.6" stopColor="#167D56" />
          <stop offset="1" stopColor="#0D5139" />
        </linearGradient>
        <radialGradient id={ids.gloss} cx="0.3" cy="0.25" r="0.55">
          <stop offset="0" stopColor="white" stopOpacity="0.5" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
      </defs>
      <Ground cx={84} cy={158} id={ids.shadow} rx={50} />
      <g className={cn(!still && "float-b")} style={floatStyle}>
        <circle cx="84" cy="132" r="12" fill="#F9CF5A" />
        <path d="M84 22c-28 0-44 22-44 48v26l-12 18h112l-12-18V70c0-26-16-48-44-48z" fill={url(ids.bell)} />
        <path d="M84 22c-28 0-44 22-44 48v26l-12 18h112l-12-18V70c0-26-16-48-44-48z" fill={url(ids.gloss)} />
        <rect x="24" y="110" width="120" height="12" rx="6" fill="#0D5139" />
        <circle cx="84" cy="20" r="7" fill="#0D5139" />
        <circle cx="128" cy="34" r="15" fill="#C9F36B" stroke="white" strokeWidth="3" />
      </g>
    </Svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Magnifier (no search results)
// ─────────────────────────────────────────────────────────────────────────────

export function SearchIllustration({ className, still }: IllustrationProps) {
  const ids = useIds("glass", "rim", "shadow");
  return (
    <Svg className={className} viewBox="0 0 170 170">
      <defs>
        <radialGradient id={ids.glass} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="1" stopColor="#CDEBD9" stopOpacity="0.7" />
        </radialGradient>
        <linearGradient id={ids.rim} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3CC793" />
          <stop offset="1" stopColor="#0D5139" />
        </linearGradient>
      </defs>
      <Ground cx={86} cy={158} id={ids.shadow} rx={52} />
      <g className={cn(!still && "float-a")} style={floatStyle}>
        <path d="M112 108l34 34" stroke="#15251E" strokeLinecap="round" strokeWidth="16" />
        <path d="M112 108l14 14" stroke="#C9F36B" strokeLinecap="round" strokeWidth="16" />
        <circle cx="76" cy="72" r="46" fill={url(ids.rim)} />
        <circle cx="76" cy="72" r="35" fill={url(ids.glass)} />
        <path d="M54 58a26 26 0 0 1 18-16" stroke="white" strokeLinecap="round" strokeWidth="5" />
      </g>
    </Svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Registry, so data (goal kinds, empty states) can name an illustration.
// ─────────────────────────────────────────────────────────────────────────────

export const ILLUSTRATIONS = {
  bell: BellIllustration,
  cards: CardsIllustration,
  chart: ChartIllustration,
  coins: CoinsIllustration,
  gauge: GaugeIllustration,
  jar: JarIllustration,
  piggy: PiggyIllustration,
  receipt: ReceiptIllustration,
  search: SearchIllustration,
  target: TargetIllustration,
  trophy: TrophyIllustration,
  wallet: WalletIllustration,
} as const;

export type IllustrationName = keyof typeof ILLUSTRATIONS;

export function Illustration({ name, ...props }: IllustrationProps & { name: IllustrationName }) {
  const Component = ILLUSTRATIONS[name];
  return <Component {...props} />;
}
