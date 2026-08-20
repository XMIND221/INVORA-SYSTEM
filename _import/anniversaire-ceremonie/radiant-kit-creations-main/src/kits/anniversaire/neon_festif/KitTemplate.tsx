import type { KitProps } from "../../shared/types";
import { KitFrame } from "../../shared/KitFrame";
import { parseTitle, eyebrow } from "../../shared/types";

// Néon Festif — story 1080×1920 — full bleed bold sans
export default function NeonFestif(p: KitProps) {
  const t = parseTitle(p.title);
  const c = p.palette;
  return (
    <KitFrame kind="story" style={{ background: c.ink }}>
      <img src={p.coverUri} alt=""
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.55 }} />
      {/* Overlay primary */}
      <div style={{
        position: "absolute", inset: 0,
        background: `linear-gradient(180deg, rgba(0,0,0,0.1) 0%, ${c.primary}88 50%, ${c.ink}EE 100%)`,
        mixBlendMode: "multiply",
      }} />
      {/* Bandeau coin */}
      <div style={{
        position: "absolute", top: 80, left: 80, padding: "14px 28px",
        border: `2px solid ${c.accent}`, color: c.accent,
        fontFamily: "Inter, sans-serif", fontSize: 22, letterSpacing: 8, fontWeight: 700,
      }}>PRIVATE · INVITED</div>

      {/* Big title */}
      <div style={{
        position: "absolute", left: 80, right: 80, bottom: 420,
        fontFamily: "'Bebas Neue', Impact, sans-serif",
        color: c.surface, fontSize: 240, lineHeight: 0.88, letterSpacing: -2,
      }}>
        {(t.single ?? p.title).split(" ").map((w, i) => (
          <div key={i}>{w.toUpperCase()}</div>
        ))}
      </div>

      {/* Slash band */}
      <div style={{
        position: "absolute", bottom: 320, left: 0, right: 0, height: 14,
        background: c.accent, transform: "skewY(-3deg)",
      }} />

      {/* Info */}
      <div style={{
        position: "absolute", bottom: 120, left: 80, right: 80,
        color: c.surface, fontFamily: "Inter, sans-serif",
      }}>
        <div style={{ fontSize: 26, letterSpacing: 4, color: c.accent, fontWeight: 600 }}>
          {eyebrow(p.dateLabel, p.location, "|")}
        </div>
        {p.subtitle && <div style={{ marginTop: 18, fontSize: 44, fontWeight: 300 }}>{p.subtitle}</div>}
        <div style={{ marginTop: 28, fontSize: 22, opacity: 0.85 }}>
          {p.locationAddress} · {p.organizer}
        </div>
      </div>
    </KitFrame>
  );
}
