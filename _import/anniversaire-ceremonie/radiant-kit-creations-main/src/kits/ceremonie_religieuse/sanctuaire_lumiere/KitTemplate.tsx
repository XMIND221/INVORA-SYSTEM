import type { KitProps } from "../../shared/types";
import { KitFrame } from "../../shared/KitFrame";
import { parseTitle, eyebrow } from "../../shared/types";

// Sanctuaire Lumière — affiche 1080×1920 — rayons étoilés + arche photo
export default function SanctuaireLumiere(p: KitProps) {
  const t = parseTitle(p.title);
  const c = p.palette;
  return (
    <KitFrame kind="affiche" style={{ background: c.surface }}>
      {/* Rayons en éventail */}
      <svg style={{ position: "absolute", top: 0, left: 0, width: "100%", height: 1300 }} viewBox="0 0 1080 1300" preserveAspectRatio="none">
        <defs>
          <radialGradient id="ray" cx="50%" cy="0%" r="80%">
            <stop offset="0%" stopColor={c.accent} stopOpacity="0.55"/>
            <stop offset="100%" stopColor={c.accent} stopOpacity="0"/>
          </radialGradient>
        </defs>
        <rect width="1080" height="1300" fill="url(#ray)"/>
        {Array.from({ length: 24 }).map((_, i) => {
          const a = (i / 24) * Math.PI;
          const x2 = 540 + Math.cos(a) * 1400;
          const y2 = -50 + Math.sin(a) * 1400;
          return <line key={i} x1="540" y1="-50" x2={x2} y2={y2} stroke={c.primary} strokeWidth="1.5" opacity="0.35"/>;
        })}
      </svg>

      {/* Arch photo */}
      <div style={{
        position: "absolute", top: 220, left: 180, right: 180, height: 1080,
        borderTopLeftRadius: 360, borderTopRightRadius: 360,
        overflow: "hidden", border: `5px solid ${c.primary}`,
        boxShadow: `0 0 0 16px ${c.surface}, 0 0 0 18px ${c.accent}`,
      }}>
        <img src={p.coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>

      {/* Star ornament top */}
      <div style={{
        position: "absolute", top: 100, left: "50%", transform: "translateX(-50%)",
        fontFamily: "'Cormorant Garamond', serif", fontSize: 60, color: c.primary,
      }}>✦</div>

      {/* Title */}
      <div style={{
        position: "absolute", bottom: 360, left: 80, right: 80, textAlign: "center",
        fontFamily: "'Cormorant Garamond', serif", fontSize: 96, color: c.ink,
        lineHeight: 1.0, fontWeight: 500,
      }}>
        {t.isCouple ? (
          <>
            <div>{t.left}</div>
            <div style={{ fontSize: 56, fontStyle: "italic", color: c.primary, margin: "12px 0" }}>&</div>
            <div>{t.right}</div>
          </>
        ) : (
          <div>{t.single}</div>
        )}
      </div>

      {p.subtitle && (
        <div style={{
          position: "absolute", bottom: 240, left: 0, right: 0, textAlign: "center",
          fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic",
          fontSize: 30, color: c.text,
        }}>— {p.subtitle} —</div>
      )}

      <div style={{
        position: "absolute", bottom: 140, left: 0, right: 0, textAlign: "center",
        fontFamily: "Inter, sans-serif", fontSize: 22, letterSpacing: 6, color: c.primary, fontWeight: 600,
      }}>{eyebrow(p.dateLabel, p.location)}</div>
      <div style={{
        position: "absolute", bottom: 80, left: 0, right: 0, textAlign: "center",
        fontFamily: "Inter, sans-serif", fontSize: 18, letterSpacing: 3, color: c.text,
      }}>{p.locationAddress} · {p.organizer}</div>
    </KitFrame>
  );
}
