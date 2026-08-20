import type { KitProps } from "../../shared/types";
import { KitFrame } from "../../shared/KitFrame";
import { parseTitle, eyebrow } from "../../shared/types";

// Mihrab Minimal — invitation 1080×1440 — ogive hairline + photo rectangle
export default function MihrabMinimal(p: KitProps) {
  const t = parseTitle(p.title);
  const c = p.palette;
  return (
    <KitFrame kind="invitation" style={{ background: c.surface }}>
      {/* Hairline mihrab arch outline */}
      <svg style={{ position: "absolute", top: 80, left: 200, width: 680, height: 1000 }} viewBox="0 0 680 1000" fill="none">
        <path d="M 20 1000 L 20 380 Q 20 20, 340 20 Q 660 20, 660 380 L 660 1000"
          stroke={c.primary} strokeWidth="1.5" fill="none"/>
        <path d="M 60 1000 L 60 400 Q 60 60, 340 60 Q 620 60, 620 400 L 620 1000"
          stroke={c.primary} strokeWidth="0.8" fill="none" opacity="0.5"/>
      </svg>

      {/* Photo rectangle inside arch */}
      <div style={{
        position: "absolute", top: 200, left: 320, width: 440, height: 600,
        overflow: "hidden",
        boxShadow: `0 14px 40px rgba(0,0,0,0.18)`,
      }}>
        <img src={p.coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>

      {/* Ornament under photo */}
      <div style={{
        position: "absolute", top: 830, left: "50%",
        width: 8, height: 8, background: c.primary, transform: "translateX(-50%) rotate(45deg)",
      }} />
      <div style={{
        position: "absolute", top: 840, left: "50%", transform: "translateX(-50%)",
        width: 80, height: 1, background: c.primary,
      }} />

      {/* Title */}
      <div style={{
        position: "absolute", top: 880, left: 80, right: 80, textAlign: "center",
        fontFamily: "'Cormorant Garamond', serif", fontSize: 64, color: c.ink, lineHeight: 1.05, fontWeight: 400,
      }}>
        {t.isCouple ? (
          <>
            <span>{t.left}</span>
            <span style={{ fontStyle: "italic", color: c.primary, margin: "0 14px" }}>&</span>
            <span>{t.right}</span>
          </>
        ) : <span>{t.single}</span>}
      </div>

      {p.subtitle && (
        <div style={{
          position: "absolute", top: 990, left: 80, right: 80, textAlign: "center",
          fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic", fontSize: 22, color: c.text,
        }}>{p.subtitle}</div>
      )}

      <div style={{
        position: "absolute", bottom: 80, left: 0, right: 0, textAlign: "center",
        fontFamily: "Inter, sans-serif", fontSize: 18, letterSpacing: 5, color: c.primary, fontWeight: 600,
      }}>{eyebrow(p.dateLabel, p.location)}</div>
      <div style={{
        position: "absolute", bottom: 50, left: 0, right: 0, textAlign: "center",
        fontFamily: "Inter, sans-serif", fontSize: 14, letterSpacing: 2, color: c.text,
      }}>{p.locationAddress} · {p.organizer}</div>
    </KitFrame>
  );
}
