import type { KitProps } from "../../shared/types";
import { KitFrame } from "../../shared/KitFrame";
import { parseTitle, eyebrow } from "../../shared/types";

// Disco Sphère — affiche 1080×1920 — sphère miroir + photo circle
export default function DiscoSphere(p: KitProps) {
  const t = parseTitle(p.title);
  const c = p.palette;
  return (
    <KitFrame kind="affiche" style={{ background: c.ink }}>
      {/* Radial sphere bg */}
      <div style={{
        position: "absolute", inset: 0,
        background: `radial-gradient(circle at 50% 38%, ${c.primary}55 0%, ${c.ink} 60%)`,
      }} />

      {/* Top eyebrow */}
      <div style={{
        position: "absolute", top: 80, left: 0, right: 0, textAlign: "center",
        fontFamily: "Inter, sans-serif", fontSize: 22, letterSpacing: 8, color: c.accent, fontWeight: 600,
      }}>{eyebrow(p.dateLabel, p.location, "•")}</div>

      {/* Disco sphere = circle photo with facet grid overlay */}
      <div style={{
        position: "absolute", top: 200, left: 140, width: 800, height: 800,
        borderRadius: "50%", overflow: "hidden",
        boxShadow: `0 0 120px ${c.primary}AA, inset 0 0 80px rgba(0,0,0,0.5)`,
        border: `4px solid ${c.accent}`,
      }}>
        <img src={p.coverUri} alt=""
          style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.85 }} />
        {/* Facet grid */}
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", mixBlendMode: "overlay" }} viewBox="0 0 100 100" preserveAspectRatio="none">
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={`v${i}`} x1={i * 8.33} y1="0" x2={i * 8.33} y2="100" stroke="white" strokeWidth="0.2" opacity="0.5"/>
          ))}
          {Array.from({ length: 12 }).map((_, i) => (
            <ellipse key={`h${i}`} cx="50" cy="50" rx="50" ry={50 - i * 4} fill="none" stroke="white" strokeWidth="0.2" opacity="0.4"/>
          ))}
        </svg>
        {/* Highlight */}
        <div style={{
          position: "absolute", top: "10%", left: "15%", width: "30%", height: "30%",
          background: "radial-gradient(circle, rgba(255,255,255,0.5) 0%, transparent 70%)",
          borderRadius: "50%",
        }} />
      </div>

      {/* Title */}
      <div style={{
        position: "absolute", bottom: 320, left: 60, right: 60, textAlign: "center",
        fontFamily: "'Bebas Neue', Impact, sans-serif", color: c.surface,
        fontSize: 120, lineHeight: 0.95, letterSpacing: 4,
      }}>{(t.single ?? p.title).toUpperCase()}</div>

      {p.subtitle && (
        <div style={{
          position: "absolute", bottom: 240, left: 0, right: 0, textAlign: "center",
          fontFamily: "Inter, sans-serif", fontSize: 32, color: c.accent, fontStyle: "italic",
        }}>{p.subtitle}</div>
      )}

      {/* Footer */}
      <div style={{
        position: "absolute", bottom: 100, left: 80, right: 80, textAlign: "center",
        color: c.surface, fontFamily: "Inter, sans-serif", fontSize: 22, letterSpacing: 3, opacity: 0.8,
      }}>{p.locationAddress} — {p.organizer}</div>
    </KitFrame>
  );
}
