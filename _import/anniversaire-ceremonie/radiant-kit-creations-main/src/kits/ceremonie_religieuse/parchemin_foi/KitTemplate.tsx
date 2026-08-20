import type { KitProps } from "../../shared/types";
import { KitFrame } from "../../shared/KitFrame";
import { parseTitle, eyebrow } from "../../shared/types";

// Parchemin de Foi — invitation 1080×1440 — texture parchemin, calligraphie serif
export default function ParcheminFoi(p: KitProps) {
  const t = parseTitle(p.title);
  const c = p.palette;
  return (
    <KitFrame kind="invitation" style={{ background: c.surface }}>
      {/* Parchment texture (overlays) */}
      <div style={{
        position: "absolute", inset: 0,
        background: `
          radial-gradient(ellipse at 20% 10%, ${c.accent}55, transparent 50%),
          radial-gradient(ellipse at 90% 80%, ${c.text}22, transparent 60%),
          repeating-linear-gradient(0deg, transparent 0 3px, rgba(0,0,0,0.015) 3px 4px)
        `,
      }} />
      {/* Burned edges */}
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        boxShadow: `inset 0 0 120px ${c.ink}66`,
      }} />

      {/* Calligraphic header */}
      <div style={{
        position: "absolute", top: 80, left: 0, right: 0, textAlign: "center",
        fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic", fontSize: 36,
        color: c.primary,
      }}>﷽</div>

      {/* Photo inset framed like seal */}
      <div style={{
        position: "absolute", top: 180, left: 320, width: 440, height: 440,
        borderRadius: "50%", overflow: "hidden",
        border: `4px solid ${c.primary}`,
        boxShadow: `0 0 0 8px ${c.surface}, 0 0 0 10px ${c.accent}, 0 18px 40px rgba(0,0,0,0.25)`,
      }}>
        <img src={p.coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", filter: "sepia(0.2)" }} />
      </div>

      {/* Title */}
      <div style={{
        position: "absolute", top: 680, left: 80, right: 80, textAlign: "center",
        fontFamily: "'Cormorant Garamond', serif", fontSize: 88, color: c.ink, lineHeight: 1, fontWeight: 500,
      }}>
        {t.isCouple ? (
          <>
            <div>{t.left}</div>
            <div style={{ fontSize: 48, fontStyle: "italic", color: c.primary, margin: "10px 0" }}>et</div>
            <div>{t.right}</div>
          </>
        ) : <div>{t.single}</div>}
      </div>

      {/* Quill rule */}
      <div style={{
        position: "absolute", bottom: 250, left: "50%", transform: "translateX(-50%)",
        width: 220, height: 1, background: c.primary, opacity: 0.6,
      }} />

      {p.subtitle && (
        <div style={{
          position: "absolute", bottom: 180, left: 80, right: 80, textAlign: "center",
          fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic", fontSize: 28, color: c.text,
        }}>{p.subtitle}</div>
      )}

      <div style={{
        position: "absolute", bottom: 100, left: 0, right: 0, textAlign: "center",
        fontFamily: "Inter, sans-serif", fontSize: 20, letterSpacing: 4, color: c.primary, fontWeight: 600,
      }}>{eyebrow(p.dateLabel, p.location)}</div>
      <div style={{
        position: "absolute", bottom: 60, left: 0, right: 0, textAlign: "center",
        fontFamily: "Inter, sans-serif", fontSize: 16, letterSpacing: 2, color: c.text,
      }}>{p.locationAddress} · {p.organizer}</div>
    </KitFrame>
  );
}
