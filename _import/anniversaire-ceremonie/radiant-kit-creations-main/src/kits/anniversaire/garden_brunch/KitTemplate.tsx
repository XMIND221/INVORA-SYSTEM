import type { KitProps } from "../../shared/types";
import { KitFrame } from "../../shared/KitFrame";
import { parseTitle, eyebrow } from "../../shared/types";

// Garden Brunch — invitation 1080×1440 — photo ovale, ornement botanique
export default function GardenBrunch(p: KitProps) {
  const t = parseTitle(p.title);
  const c = p.palette;
  return (
    <KitFrame kind="invitation" style={{ background: c.surface }}>
      {/* Botanical corner arcs */}
      <svg style={{ position: "absolute", top: 0, left: 0, width: 360, height: 360 }} viewBox="0 0 360 360" fill="none">
        <path d="M0 280 Q 60 200, 120 220 T 260 140 Q 280 80, 340 60" stroke={c.primary} strokeWidth="2" fill="none"/>
        <circle cx="120" cy="220" r="14" fill={c.accent}/>
        <circle cx="260" cy="140" r="10" fill={c.primary}/>
        <ellipse cx="200" cy="180" rx="22" ry="8" fill={c.primary} opacity="0.6" transform="rotate(-30 200 180)"/>
      </svg>
      <svg style={{ position: "absolute", bottom: 0, right: 0, width: 360, height: 360, transform: "rotate(180deg)" }} viewBox="0 0 360 360" fill="none">
        <path d="M0 280 Q 60 200, 120 220 T 260 140 Q 280 80, 340 60" stroke={c.primary} strokeWidth="2" fill="none"/>
        <circle cx="120" cy="220" r="14" fill={c.accent}/>
        <circle cx="260" cy="140" r="10" fill={c.primary}/>
        <ellipse cx="200" cy="180" rx="22" ry="8" fill={c.primary} opacity="0.6" transform="rotate(-30 200 180)"/>
      </svg>

      {/* Eyebrow */}
      <div style={{
        position: "absolute", top: 100, left: 0, right: 0, textAlign: "center",
        fontFamily: "Inter, sans-serif", fontSize: 22, letterSpacing: 6, color: c.primary,
      }}>{eyebrow(p.dateLabel, p.location)}</div>

      {/* Oval photo */}
      <div style={{
        position: "absolute", top: 180, left: 290, width: 500, height: 640,
        borderRadius: "50%", overflow: "hidden",
        border: `3px solid ${c.primary}`,
        boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
      }}>
        <img src={p.coverUri} alt=""
          style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.95 }} />
      </div>

      {/* Title */}
      <div style={{
        position: "absolute", bottom: 280, left: 80, right: 80, textAlign: "center",
        fontFamily: "'Cormorant Garamond', serif", fontSize: 78, color: c.ink,
        lineHeight: 1.05, fontStyle: "italic", fontWeight: 400,
      }}>{t.single ?? p.title}</div>

      {p.subtitle && (
        <div style={{
          position: "absolute", bottom: 220, left: 0, right: 0, textAlign: "center",
          fontFamily: "Inter, sans-serif", fontSize: 26, color: c.text, fontStyle: "italic",
        }}>— {p.subtitle} —</div>
      )}

      {/* Footer */}
      <div style={{
        position: "absolute", bottom: 80, left: 0, right: 0, textAlign: "center",
        fontFamily: "Inter, sans-serif", fontSize: 22, color: c.text, letterSpacing: 2,
      }}>
        {p.locationAddress} · {p.organizer}
      </div>
    </KitFrame>
  );
}
