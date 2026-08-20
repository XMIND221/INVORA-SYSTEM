import type { KitProps } from "../../shared/types";
import { KitFrame } from "../../shared/KitFrame";
import { parseTitle, eyebrow } from "../../shared/types";

// Veillée Prière — invitation 1080×1440 — fond ink, lampe stylisée, photo overlay
export default function VeilleePriere(p: KitProps) {
  const t = parseTitle(p.title);
  const c = p.palette;
  return (
    <KitFrame kind="invitation" style={{ background: c.ink }}>
      {/* Soft top warm light */}
      <div style={{
        position: "absolute", top: -200, left: "50%", transform: "translateX(-50%)",
        width: 900, height: 900, borderRadius: "50%",
        background: `radial-gradient(circle, ${c.accent}55, transparent 65%)`,
      }} />

      {/* Lamp shape (lantern silhouette) */}
      <svg style={{ position: "absolute", top: 130, left: "50%", transform: "translateX(-50%)", width: 200, height: 260 }} viewBox="0 0 200 260">
        <line x1="100" y1="0" x2="100" y2="30" stroke={c.accent} strokeWidth="2"/>
        <ellipse cx="100" cy="40" rx="40" ry="10" fill="none" stroke={c.accent} strokeWidth="2"/>
        <path d="M 60 50 Q 30 130, 60 220 L 140 220 Q 170 130, 140 50 Z" fill={c.primary} stroke={c.accent} strokeWidth="2"/>
        <ellipse cx="100" cy="135" rx="22" ry="34" fill={c.accent} opacity="0.9"/>
      </svg>

      {/* Photo overlay rectangle below lamp */}
      <div style={{
        position: "absolute", top: 440, left: 180, right: 180, height: 520,
        overflow: "hidden",
        border: `1px solid ${c.accent}66`,
        boxShadow: `0 30px 80px rgba(0,0,0,0.5)`,
      }}>
        <img src={p.coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.78 }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, transparent 40%, ${c.ink}DD)` }} />
      </div>

      {/* Title */}
      <div style={{
        position: "absolute", bottom: 280, left: 80, right: 80, textAlign: "center",
        fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic",
        fontSize: 70, color: c.surface, lineHeight: 1, fontWeight: 400,
      }}>
        {t.isCouple ? (
          <>
            <div>{t.left}</div>
            <div style={{ fontSize: 44, color: c.accent, margin: "6px 0" }}>&</div>
            <div>{t.right}</div>
          </>
        ) : <div>{t.single}</div>}
      </div>

      {p.subtitle && (
        <div style={{
          position: "absolute", bottom: 220, left: 0, right: 0, textAlign: "center",
          fontFamily: "'Cormorant Garamond', serif", fontSize: 24, color: c.accent, fontStyle: "italic",
        }}>— {p.subtitle} —</div>
      )}

      <div style={{
        position: "absolute", bottom: 100, left: 0, right: 0, textAlign: "center",
        fontFamily: "Inter, sans-serif", fontSize: 18, letterSpacing: 5, color: c.accent, fontWeight: 600,
      }}>{eyebrow(p.dateLabel, p.location)}</div>
      <div style={{
        position: "absolute", bottom: 60, left: 0, right: 0, textAlign: "center",
        fontFamily: "Inter, sans-serif", fontSize: 14, color: c.surface, opacity: 0.7, letterSpacing: 2,
      }}>{p.locationAddress} · {p.organizer}</div>
    </KitFrame>
  );
}
