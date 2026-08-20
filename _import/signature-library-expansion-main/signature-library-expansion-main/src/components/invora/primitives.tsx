// INVORA — primitives visuelles partagées par toutes les familles de cartes.
import type { CSSProperties } from "react";
import type { CardModel, CardSpec, Universe } from "@/lib/invora/types";

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Variables CSS dérivées de l'univers + accent du rôle. */
export function themeVars(model: CardModel): CSSProperties {
  const u = model.universe;
  const accent = model.spec.accentShift ?? u.accent;
  return {
    "--inv-bg": u.bg,
    "--inv-surface": u.surface,
    "--inv-accent": accent,
    "--inv-accent2": u.accent2,
    "--inv-foil": u.foil,
    "--inv-text": u.text,
    "--inv-muted": u.textMuted,
    "--inv-line": u.line,
    "--inv-glow": u.glow,
  } as CSSProperties;
}

export function accentOf(model: CardModel): string {
  return model.spec.accentShift ?? model.universe.accent;
}

/** QR déterministe, intégré : modules arrondis + 3 repères de position. */
export function Qr({
  value,
  size = 84,
  color = "currentColor",
  className,
}: {
  value: string;
  size?: number;
  color?: string;
  className?: string;
}) {
  const N = 25;
  const cell = size / N;
  const seed = hashStr(value || "INVORA");
  const isFinder = (r: number, c: number) => {
    const inBox = (br: number, bc: number) =>
      r >= br && r < br + 7 && c >= bc && c < bc + 7;
    return inBox(0, 0) || inBox(0, N - 7) || inBox(N - 7, 0);
  };
  const cells: { x: number; y: number }[] = [];
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      if (isFinder(r, c)) continue;
      const v = hashStr(`${seed}:${r}:${c}`) % 100;
      if (v < 46) cells.push({ x: c, y: r });
    }
  }
  const finder = (br: number, bc: number) => (
    <g key={`${br}-${bc}`}>
      <rect
        x={bc * cell}
        y={br * cell}
        width={cell * 7}
        height={cell * 7}
        rx={cell * 1.6}
        fill={color}
      />
      <rect
        x={(bc + 1) * cell}
        y={(br + 1) * cell}
        width={cell * 5}
        height={cell * 5}
        rx={cell * 1.1}
        fill="var(--inv-qr-bg, transparent)"
      />
      <rect
        x={(bc + 2) * cell}
        y={(br + 2) * cell}
        width={cell * 3}
        height={cell * 3}
        rx={cell * 0.7}
        fill={color}
      />
    </g>
  );
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={className}
      role="img"
      aria-label="QR code"
      style={{ color }}
    >
      {cells.map((m, i) => (
        <rect
          key={i}
          x={m.x * cell + cell * 0.12}
          y={m.y * cell + cell * 0.12}
          width={cell * 0.76}
          height={cell * 0.76}
          rx={cell * 0.3}
          fill={color}
        />
      ))}
      {finder(0, 0)}
      {finder(0, N - 7)}
      {finder(N - 7, 0)}
    </svg>
  );
}

/** Code-barres déterministe (élément de sécurité). */
export function Barcode({
  value,
  width = 200,
  height = 34,
  color = "currentColor",
}: {
  value: string;
  width?: number;
  height?: number;
  color?: string;
}) {
  const seed = hashStr(value || "INVORA");
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  let i = 0;
  while (x < width) {
    const w = 1 + (hashStr(`${seed}:${i}`) % 4);
    if (i % 2 === 0) bars.push({ x, w });
    x += w + (1 + (hashStr(`${seed}:g:${i}`) % 2));
    i++;
  }
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label="barcode">
      {bars.map((b, idx) => (
        <rect key={idx} x={b.x} y={0} width={b.w} height={height} fill={color} />
      ))}
    </svg>
  );
}

/** Avatar / photo titulaire avec dégradé de repli déterministe. */
export function HolderPhoto({
  name,
  photo,
  size = 72,
  rounded = "18px",
  className,
  initialsPx,
  height,
}: {
  name?: string;
  photo?: string;
  size?: number;
  rounded?: string;
  className?: string;
  initialsPx?: number;
  height?: number;
}) {
  const initials = (name ?? "")
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <div
      className={className}
      style={{
        width: size,
        height: height ?? size,
        borderRadius: rounded,
        overflow: "hidden",
        position: "relative",
        flex: "0 0 auto",
        background:
          "linear-gradient(150deg, color-mix(in oklab, var(--inv-accent) 38%, transparent), color-mix(in oklab, var(--inv-accent2) 22%, transparent))",
        border: "1px solid var(--inv-line)",
      }}
    >
      {photo ? (
        <img src={photo} alt={name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : name ? (
        <div
          className="inv-display"
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            fontWeight: 600,
            fontSize: initialsPx ?? size * 0.32,
            color: "var(--inv-text)",
          }}
        >
          {initials}
        </div>
      ) : (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            color: "var(--inv-muted)",
          }}
        >
          <svg width={size * 0.4} height={size * 0.4} viewBox="0 0 24 24" fill="currentColor">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20c0-4 4-6 8-6s8 2 8 6" />
          </svg>
        </div>
      )}
    </div>
  );
}

/** Petite étiquette de zone d'accès. */
export function ZoneChip({ label, dim }: { label: string; dim?: boolean }) {
  return (
    <span
      className="inv-mono"
      style={{
        fontSize: 9.5,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        padding: "4px 8px",
        borderRadius: 999,
        whiteSpace: "nowrap",
        color: dim ? "var(--inv-muted)" : "var(--inv-text)",
        background: "color-mix(in oklab, var(--inv-accent) 14%, transparent)",
        border: "1px solid color-mix(in oklab, var(--inv-accent) 32%, transparent)",
      }}
    >
      {label}
    </span>
  );
}

export function Field({
  label,
  value,
  placeholder = "—",
  align = "left",
}: {
  label: string;
  value?: string;
  placeholder?: string;
  align?: "left" | "right";
}) {
  return (
    <div style={{ textAlign: align, minWidth: 0 }}>
      <div
        className="inv-mono"
        style={{
          fontSize: 8.5,
          letterSpacing: "0.16em",
          textTransform: "uppercase",
          color: "var(--inv-muted)",
        }}
      >
        {label}
      </div>
      <div
        className="inv-display"
        style={{
          fontSize: 13,
          fontWeight: 600,
          marginTop: 2,
          color: value ? "var(--inv-text)" : "var(--inv-muted)",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {value ?? placeholder}
      </div>
    </div>
  );
}

export function securityStrip(spec: CardSpec, u: Universe): string {
  return `${u.label.toUpperCase()} · ${spec.label.toUpperCase()} · ${spec.clearance ?? "—"}`;
}
