import type { KitProps } from "../../shared/types";
import { KitFrame } from "../../shared/KitFrame";
import { parseTitle, eyebrow } from "../../shared/types";

// Milestone Or — affiche 1080×1920
// Chiffre/âge monumental + photo hero arche
export default function MilestoneOr(p: KitProps) {
  const t = parseTitle(p.title);
  const age = (t.single ?? p.title).match(/\d+/)?.[0] ?? "30";
  const c = p.palette;
  return (
    <KitFrame kind="affiche" style={{ background: c.surface }}>
      {/* Arche photo */}
      <div
        style={{
          position: "absolute",
          top: 120,
          left: 90,
          right: 90,
          height: 1180,
          borderTopLeftRadius: 450,
          borderTopRightRadius: 450,
          overflow: "hidden",
          border: `4px solid ${c.primary}`,
        }}
      >
        <img src={p.coverUri} alt=""
          style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.92 }}
        />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)` }} />
      </div>

      {/* Chiffre âge monumental */}
      <div style={{
        position: "absolute", top: 940, left: 0, right: 0, textAlign: "center",
        fontFamily: "'Cormorant Garamond', serif", fontSize: 520, lineHeight: 0.9,
        color: c.primary, fontWeight: 500, letterSpacing: -20,
        textShadow: `0 6px 30px rgba(0,0,0,0.3)`,
      }}>{age}</div>

      {/* Eyebrow */}
      <div style={{
        position: "absolute", top: 60, left: 0, right: 0, textAlign: "center",
        fontFamily: "Inter, sans-serif", fontSize: 22, letterSpacing: 6,
        color: c.ink, fontWeight: 500,
      }}>{eyebrow(p.dateLabel, p.location)}</div>

      {/* Titre */}
      <div style={{ position: "absolute", top: 1400, left: 60, right: 60, textAlign: "center" }}>
        <div style={{
          fontFamily: "'Cormorant Garamond', serif", fontSize: 78,
          color: c.ink, fontWeight: 500, lineHeight: 1.05,
        }}>{t.single ?? p.title}</div>
        {p.subtitle && (
          <div style={{
            marginTop: 24, fontFamily: "Inter, sans-serif", fontSize: 30,
            color: c.text, fontStyle: "italic", letterSpacing: 1,
          }}>{p.subtitle}</div>
        )}
      </div>

      {/* Footer */}
      <div style={{
        position: "absolute", bottom: 80, left: 80, right: 80,
        display: "flex", justifyContent: "space-between", alignItems: "flex-end",
        fontFamily: "Inter, sans-serif", fontSize: 22, color: c.ink, letterSpacing: 2,
      }}>
        <div style={{ maxWidth: 380 }}>{p.locationAddress}</div>
        <div style={{ width: 80, height: 2, background: c.primary }} />
        <div style={{ textAlign: "right", maxWidth: 380 }}>{p.organizer}</div>
      </div>
    </KitFrame>
  );
}
