import type { CSSProperties } from "react";
import { InvoraQR } from "./InvoraQR";

export type CardVariant =
  | "mariage"
  | "bapteme"
  | "anniversaire"
  | "religieux"
  | "gala"
  | "business"
  | "entreprise"
  | "concert"
  | "sport"
  | "foire"
  | "culturel";

type CutShape = "arch" | "soft-curve" | "angle" | "diagonal" | "motion" | "heritage" | "prestige" | "wave";

interface VariantStyle {
  kicker: string;
  fontVar: string;
  italic?: boolean;
  uppercase?: boolean;
  tracking?: string;
  weight?: number;
  gradient: string;
  topVeil?: string;
  photoFilter?: string;
  /** Accent color for hairline, QR glow & cut signature. */
  accent: string;
  /** Architectural cut signature drawn above the gradient. */
  cut: CutShape;
}

const variants: Record<CardVariant, VariantStyle> = {
  mariage: {
    kicker: "Romance Luxe",
    fontVar: "var(--font-romance)",
    italic: true,
    weight: 300,
    gradient:
      "linear-gradient(to top, oklch(0.18 0.03 40 / 0.96) 0%, oklch(0.22 0.04 40 / 0.78) 35%, transparent 70%)",
    photoFilter: "saturate(0.92) contrast(1.02)",
    accent: "oklch(0.82 0.06 25)",
    cut: "arch",
  },
  bapteme: {
    kicker: "Pureté Élégante",
    fontVar: "var(--font-purity)",
    tracking: "0.04em",
    weight: 400,
    gradient:
      "linear-gradient(to top, oklch(0.25 0.01 80 / 0.92) 0%, oklch(0.3 0.012 80 / 0.65) 40%, transparent 75%)",
    photoFilter: "brightness(1.04) saturate(0.85)",
    accent: "oklch(0.92 0.02 90)",
    cut: "soft-curve",
  },
  anniversaire: {
    kicker: "Celebration Premium",
    fontVar: "var(--font-celebration)",
    italic: true,
    weight: 500,
    gradient:
      "linear-gradient(to top, oklch(0.16 0.05 25 / 0.96) 0%, oklch(0.2 0.06 30 / 0.7) 38%, transparent 72%)",
    accent: "oklch(0.78 0.14 35)",
    cut: "wave",
  },
  religieux: {
    kicker: "Spiritualité Noble",
    fontVar: "var(--font-spiritual)",
    uppercase: true,
    tracking: "0.18em",
    weight: 400,
    gradient:
      "linear-gradient(to top, oklch(0.14 0.01 60 / 0.96) 0%, oklch(0.18 0.015 60 / 0.7) 38%, transparent 72%)",
    photoFilter: "saturate(0.85) contrast(1.05)",
    accent: "oklch(0.85 0.04 80)",
    cut: "arch",
  },
  gala: {
    kicker: "Black Tie Prestige",
    fontVar: "var(--font-blacktie)",
    weight: 500,
    tracking: "-0.005em",
    gradient:
      "linear-gradient(to top, oklch(0.1 0 0 / 0.98) 0%, oklch(0.14 0.005 60 / 0.78) 40%, transparent 74%)",
    photoFilter: "contrast(1.08) saturate(0.9)",
    accent: "oklch(0.78 0.13 80)",
    cut: "prestige",
  },
  business: {
    kicker: "Executive",
    fontVar: "var(--font-executive)",
    weight: 500,
    tracking: "-0.02em",
    gradient:
      "linear-gradient(to top, oklch(0.16 0.02 240 / 0.95) 0%, oklch(0.2 0.025 240 / 0.7) 38%, transparent 72%)",
    photoFilter: "saturate(0.8) contrast(1.05)",
    accent: "oklch(0.78 0.12 240)",
    cut: "angle",
  },
  entreprise: {
    kicker: "Corporate Prestige",
    fontVar: "var(--font-corporate)",
    weight: 400,
    gradient:
      "linear-gradient(to top, oklch(0.12 0.015 250 / 0.97) 0%, oklch(0.16 0.02 250 / 0.75) 40%, transparent 74%)",
    photoFilter: "contrast(1.06)",
    accent: "oklch(0.8 0.08 250)",
    cut: "angle",
  },
  concert: {
    kicker: "Live Experience",
    fontVar: "var(--font-live)",
    weight: 600,
    tracking: "-0.02em",
    gradient:
      "linear-gradient(to top, oklch(0.13 0.04 320 / 0.96) 0%, oklch(0.18 0.06 320 / 0.72) 38%, transparent 72%)",
    photoFilter: "saturate(1.1) contrast(1.05)",
    accent: "oklch(0.78 0.18 320)",
    cut: "diagonal",
  },
  sport: {
    kicker: "Arena",
    fontVar: "var(--font-arena)",
    uppercase: true,
    weight: 500,
    tracking: "0.04em",
    gradient:
      "linear-gradient(to top, oklch(0.12 0.03 160 / 0.97) 0%, oklch(0.16 0.04 160 / 0.75) 40%, transparent 74%)",
    photoFilter: "contrast(1.08) saturate(1.05)",
    accent: "oklch(0.8 0.16 160)",
    cut: "motion",
  },
  foire: {
    kicker: "Expo Market",
    fontVar: "var(--font-expo)",
    weight: 400,
    tracking: "0.02em",
    gradient:
      "linear-gradient(to top, oklch(0.18 0.04 40 / 0.95) 0%, oklch(0.22 0.05 40 / 0.7) 38%, transparent 72%)",
    photoFilter: "saturate(0.95)",
    accent: "oklch(0.82 0.1 60)",
    cut: "diagonal",
  },
  culturel: {
    kicker: "Heritage Culture",
    fontVar: "var(--font-heritage)",
    italic: true,
    weight: 400,
    tracking: "0.005em",
    gradient:
      "linear-gradient(to top, oklch(0.16 0.025 50 / 0.96) 0%, oklch(0.2 0.03 50 / 0.72) 40%, transparent 74%)",
    photoFilter: "saturate(0.88) sepia(0.08)",
    accent: "oklch(0.82 0.09 70)",
    cut: "heritage",
  },
};

interface OfficialCardProps {
  variant: CardVariant;
  name: string;
  date: string;
  location: string;
  photo: string;
}

/** Tiny deterministic id from string */
function uniqueId(seed: string) {
  let h = 5381;
  for (let i = 0; i < seed.length; i++) h = ((h << 5) + h + seed.charCodeAt(i)) >>> 0;
  const hex = h.toString(16).toUpperCase().padStart(8, "0").slice(0, 8);
  return `IV·${hex.slice(0, 4)}·${hex.slice(4, 8)}`;
}

/** Cut signature SVG path (drawn full-bleed; positioned just above gradient). */
function CutSignature({ shape, accent }: { shape: CutShape; accent: string }) {
  const common = {
    fill: "none",
    stroke: accent,
    strokeWidth: 0.6,
    opacity: 0.55,
    vectorEffect: "non-scaling-stroke" as const,
  };
  return (
    <svg
      className="invora-card__cut"
      viewBox="0 0 100 30"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {shape === "arch" && (
        <path d="M0 30 L0 16 C 25 -4, 75 -4, 100 16 L100 30 Z" fill={accent} opacity={0.06} />
      )}
      {shape === "arch" && <path d="M0 16 C 25 -4, 75 -4, 100 16" {...common} />}
      {shape === "soft-curve" && (
        <path d="M0 30 L0 22 Q 50 6, 100 22 L100 30 Z" fill={accent} opacity={0.05} />
      )}
      {shape === "soft-curve" && <path d="M0 22 Q 50 6, 100 22" {...common} />}
      {shape === "angle" && (
        <path d="M0 30 L0 22 L60 12 L100 22 L100 30 Z" fill={accent} opacity={0.06} />
      )}
      {shape === "angle" && <path d="M0 22 L60 12 L100 22" {...common} />}
      {shape === "diagonal" && (
        <path d="M0 30 L0 26 L100 10 L100 30 Z" fill={accent} opacity={0.08} />
      )}
      {shape === "diagonal" && <path d="M0 26 L100 10" {...common} />}
      {shape === "motion" && (
        <>
          <path d="M0 30 L0 24 L100 14 L100 30 Z" fill={accent} opacity={0.06} />
          <path d="M0 24 L100 14" {...common} />
          <path d="M0 28 L100 18" {...common} opacity={0.25} />
        </>
      )}
      {shape === "heritage" && (
        <path d="M0 30 L0 20 Q 25 10, 50 18 T 100 20 L100 30 Z" fill={accent} opacity={0.06} />
      )}
      {shape === "heritage" && <path d="M0 20 Q 25 10, 50 18 T 100 20" {...common} />}
      {shape === "prestige" && (
        <>
          <path d="M0 30 L0 20 L100 20 L100 30 Z" fill={accent} opacity={0.06} />
          <path d="M0 20 L100 20" {...common} />
          <path d="M0 17 L100 17" {...common} opacity={0.3} />
        </>
      )}
      {shape === "wave" && (
        <path d="M0 30 L0 22 Q 20 10, 40 20 T 80 20 T 120 22 L100 30 Z" fill={accent} opacity={0.06} />
      )}
      {shape === "wave" && <path d="M0 22 Q 20 10, 40 20 T 80 20 T 120 22" {...common} />}
    </svg>
  );
}

export function OfficialCard({ variant, name, date, location, photo }: OfficialCardProps) {
  const v = variants[variant];
  const id = uniqueId(`${variant}-${name}-${date}`);

  const nameStyle: CSSProperties = {
    fontFamily: v.fontVar,
    fontStyle: v.italic ? "italic" : "normal",
    fontWeight: v.weight ?? 400,
    letterSpacing: v.tracking ?? "0",
    textTransform: v.uppercase ? "uppercase" : "none",
  };

  const cardStyle = {
    "--accent": v.accent,
  } as CSSProperties;

  return (
    <article className="invora-card" style={cardStyle} aria-label={`${name} — ${v.kicker}`}>
      <img
        src={photo}
        alt=""
        loading="lazy"
        width={768}
        height={1024}
        className="invora-card__photo"
        style={{ filter: v.photoFilter }}
      />

      <div className="invora-card__veil" style={{ background: v.gradient }} />

      {/* Architectural cut signature */}
      <CutSignature shape={v.cut} accent={v.accent} />

      {/* Hairline luminous border */}
      <div className="invora-card__hairline" aria-hidden="true" />

      {/* Subtle corner glints */}
      <span className="invora-card__corner invora-card__corner--tl" aria-hidden="true" />
      <span className="invora-card__corner invora-card__corner--tr" aria-hidden="true" />
      <span className="invora-card__corner invora-card__corner--bl" aria-hidden="true" />
      <span className="invora-card__corner invora-card__corner--br" aria-hidden="true" />

      <span className="invora-card__signature">INVORA</span>

      {/* Premium QR badge — glassmorphism */}
      <div className="invora-card__qr" aria-hidden="false">
        <div className="invora-card__qr-glow" />
        <div className="invora-card__qr-inner">
          <InvoraQR seed={`${variant}-${name}`} accent={v.accent} size={72} />
        </div>
        <span className="invora-card__qr-label">INVORA · PASS</span>
      </div>

      <div className="invora-card__content">
        <span className="invora-card__kicker">{v.kicker}</span>
        <h2 className="invora-card__name" style={nameStyle}>
          {name}
        </h2>
        <div className="invora-card__meta">
          <span>{date}</span>
          <span className="invora-card__meta-sep" aria-hidden="true" />
          <span>{location}</span>
        </div>
        <div className="invora-card__serial" aria-hidden="true">
          <span>{id}</span>
          <span className="invora-card__serial-dot" />
          <span>ÉD. 2026</span>
        </div>
      </div>
    </article>
  );
}
