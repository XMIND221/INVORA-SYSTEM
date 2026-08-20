import type { KitProps } from "../../shared/types";
import { KitFrame } from "../../shared/KitFrame";
import { parseTitle, eyebrow } from "../../shared/types";

// Voûte de Pierre — affiche 1080×1920 — ogive monumentale taillée dans la pierre
export default function VouteDePierre(p: KitProps) {
  const t = parseTitle(p.title);
  const c = p.palette;
  return (
    <KitFrame kind="affiche" style={{ background: c.ink }}>
      {/* Stone wall background texture */}
      <div style={{
        position: "absolute", inset: 0,
        background: `
          radial-gradient(ellipse at center 30%, ${c.text}33, transparent 60%),
          repeating-linear-gradient(0deg, ${c.ink} 0 78px, ${c.text}11 78px 80px),
          repeating-linear-gradient(90deg, ${c.ink} 0 140px, ${c.text}11 140px 142px)
        `,
      }} />

      {/* Massive ogive arch carved opening (photo within) */}
      <div style={{
        position: "absolute", top: 140, left: 110, right: 110, bottom: 540,
        borderTopLeftRadius: "50% 30%",
        borderTopRightRadius: "50% 30%",
        overflow: "hidden",
        boxShadow: `inset 0 0 60px rgba(0,0,0,0.7), 0 0 0 8px ${c.text}, 0 0 0 14px ${c.accent}`,
      }}>
        <img src={p.coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at top, ${c.accent}33, transparent 50%)` }} />
      </div>

      {/* Keystone diamond at top */}
      <div style={{
        position: "absolute", top: 180, left: "50%",
        width: 40, height: 40, background: c.accent,
        transform: "translateX(-50%) rotate(45deg)",
        boxShadow: `0 0 0 4px ${c.ink}`,
      }} />

      {/* Title carved below */}
      <div style={{
        position: "absolute", bottom: 320, left: 80, right: 80, textAlign: "center",
        fontFamily: "'Cormorant Garamond', serif", fontSize: 96, color: c.surface,
        lineHeight: 1, fontWeight: 500, letterSpacing: 4,
        textShadow: `0 2px 0 ${c.ink}, 0 4px 20px rgba(0,0,0,0.6)`,
      }}>
        {t.isCouple ? (
          <>
            <div>{t.left?.toUpperCase()}</div>
            <div style={{ fontSize: 56, color: c.accent, margin: "4px 0" }}>·</div>
            <div>{t.right?.toUpperCase()}</div>
          </>
        ) : <div>{t.single?.toUpperCase()}</div>}
      </div>

      {p.subtitle && (
        <div style={{
          position: "absolute", bottom: 200, left: 0, right: 0, textAlign: "center",
          fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic", fontSize: 30, color: c.accent,
        }}>{p.subtitle}</div>
      )}

      {/* Plinth line */}
      <div style={{ position: "absolute", bottom: 160, left: 80, right: 80, height: 1, background: c.accent, opacity: 0.5 }} />

      <div style={{
        position: "absolute", bottom: 110, left: 0, right: 0, textAlign: "center",
        fontFamily: "Inter, sans-serif", fontSize: 20, letterSpacing: 6, color: c.accent, fontWeight: 600,
      }}>{eyebrow(p.dateLabel, p.location)}</div>
      <div style={{
        position: "absolute", bottom: 70, left: 0, right: 0, textAlign: "center",
        fontFamily: "Inter, sans-serif", fontSize: 16, color: c.text, letterSpacing: 2,
      }}>{p.locationAddress} · {p.organizer}</div>
    </KitFrame>
  );
}
