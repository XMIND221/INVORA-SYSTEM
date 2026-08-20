import type { KitProps } from "../../shared/types";
import { KitFrame } from "../../shared/KitFrame";
import { parseTitle, eyebrow } from "../../shared/types";

// Afro Célébration — affiche 1080×1920 — bandes wax/kente verticales + photo encadrée
export default function AfroCelebration(p: KitProps) {
  const t = parseTitle(p.title);
  const c = p.palette;
  const stripes = [c.primary, c.accent, c.ink, c.primary, c.accent];
  return (
    <KitFrame kind="affiche" style={{ background: c.surface }}>
      {/* Vertical wax stripes left */}
      <div style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: 140, display: "flex", flexDirection: "column" }}>
        {stripes.map((s, i) => (
          <div key={i} style={{ flex: 1, background: s, position: "relative" }}>
            <div style={{
              position: "absolute", inset: 0,
              background: `repeating-linear-gradient(45deg, transparent 0 18px, rgba(0,0,0,0.08) 18px 20px)`,
            }} />
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: 140, display: "flex", flexDirection: "column" }}>
        {stripes.slice().reverse().map((s, i) => (
          <div key={i} style={{ flex: 1, background: s, position: "relative" }}>
            <div style={{
              position: "absolute", inset: 0,
              background: `repeating-linear-gradient(-45deg, transparent 0 18px, rgba(0,0,0,0.08) 18px 20px)`,
            }} />
          </div>
        ))}
      </div>

      {/* Eyebrow */}
      <div style={{
        position: "absolute", top: 80, left: 180, right: 180, textAlign: "center",
        fontFamily: "Inter, sans-serif", fontSize: 22, letterSpacing: 6, color: c.ink, fontWeight: 700,
      }}>{eyebrow(p.dateLabel, p.location)}</div>

      {/* Framed photo */}
      <div style={{
        position: "absolute", top: 200, left: 200, right: 200, height: 900,
        border: `12px solid ${c.primary}`,
        boxShadow: `0 0 0 4px ${c.accent}, 0 20px 60px rgba(0,0,0,0.3)`,
        overflow: "hidden",
      }}>
        <img src={p.coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>

      {/* Title */}
      <div style={{
        position: "absolute", bottom: 360, left: 180, right: 180, textAlign: "center",
        fontFamily: "'Cormorant Garamond', serif", fontSize: 110, color: c.ink,
        lineHeight: 0.95, fontWeight: 600,
      }}>{t.single ?? p.title}</div>

      {p.subtitle && (
        <div style={{
          position: "absolute", bottom: 280, left: 180, right: 180, textAlign: "center",
          fontFamily: "Inter, sans-serif", fontSize: 32, color: c.primary, fontWeight: 700, letterSpacing: 3,
        }}>★ {p.subtitle.toUpperCase()} ★</div>
      )}

      <div style={{
        position: "absolute", bottom: 120, left: 180, right: 180, textAlign: "center",
        fontFamily: "Inter, sans-serif", fontSize: 22, color: c.text, letterSpacing: 2,
      }}>{p.locationAddress} · {p.organizer}</div>
    </KitFrame>
  );
}
