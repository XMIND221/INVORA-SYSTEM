import type { KitProps } from "../../shared/types";
import { KitFrame } from "../../shared/KitFrame";
import { parseTitle, eyebrow } from "../../shared/types";

// Méditation — story 1080×1920 — dégradé doux surface→ink, photo centrée octogone
export default function Meditation(p: KitProps) {
  const t = parseTitle(p.title);
  const c = p.palette;
  return (
    <KitFrame kind="story" style={{
      background: `linear-gradient(180deg, ${c.surface} 0%, ${c.accent}66 35%, ${c.primary} 75%, ${c.ink} 100%)`,
    }}>
      {/* Top eyebrow */}
      <div style={{
        position: "absolute", top: 100, left: 0, right: 0, textAlign: "center",
        fontFamily: "Inter, sans-serif", fontSize: 22, letterSpacing: 8, color: c.ink, fontWeight: 600,
      }}>{eyebrow(p.dateLabel, p.location, "·")}</div>

      {/* Octagon photo */}
      <div style={{
        position: "absolute", top: 380, left: 140, width: 800, height: 800,
        clipPath: "polygon(30% 0, 70% 0, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0 70%, 0 30%)",
        overflow: "hidden",
        background: c.ink,
      }}>
        <img src={p.coverUri} alt="" style={{
          width: "100%", height: "100%", objectFit: "cover", opacity: 0.85,
        }} />
      </div>
      {/* Octagon outline overlay */}
      <svg style={{ position: "absolute", top: 380, left: 140, width: 800, height: 800, pointerEvents: "none" }} viewBox="0 0 100 100" preserveAspectRatio="none">
        <polygon points="30,0 70,0 100,30 100,70 70,100 30,100 0,70 0,30" fill="none" stroke={c.accent} strokeWidth="0.6"/>
        <polygon points="30,3 70,3 97,30 97,70 70,97 30,97 3,70 3,30" fill="none" stroke={c.accent} strokeWidth="0.3" opacity="0.6"/>
      </svg>

      {/* Quote / subtitle */}
      {p.subtitle && (
        <div style={{
          position: "absolute", top: 1280, left: 80, right: 80, textAlign: "center",
          fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic", fontSize: 34, color: c.surface,
          lineHeight: 1.4,
        }}>« {p.subtitle} »</div>
      )}

      {/* Title */}
      <div style={{
        position: "absolute", bottom: 280, left: 80, right: 80, textAlign: "center",
        fontFamily: "'Cormorant Garamond', serif", fontSize: 88, color: c.surface,
        lineHeight: 1, fontWeight: 500, letterSpacing: 2,
      }}>
        {t.isCouple ? (
          <>
            <div>{t.left}</div>
            <div style={{ fontSize: 50, color: c.accent, fontStyle: "italic", margin: "4px 0" }}>&</div>
            <div>{t.right}</div>
          </>
        ) : <div>{t.single}</div>}
      </div>

      <div style={{
        position: "absolute", bottom: 160, left: "50%", transform: "translateX(-50%)",
        width: 6, height: 6, borderRadius: "50%", background: c.accent,
      }} />
      <div style={{
        position: "absolute", bottom: 100, left: 0, right: 0, textAlign: "center",
        fontFamily: "Inter, sans-serif", fontSize: 18, color: c.surface, opacity: 0.85, letterSpacing: 3,
      }}>{p.locationAddress}</div>
      <div style={{
        position: "absolute", bottom: 60, left: 0, right: 0, textAlign: "center",
        fontFamily: "Inter, sans-serif", fontSize: 14, color: c.accent, letterSpacing: 2,
      }}>{p.organizer}</div>
    </KitFrame>
  );
}
