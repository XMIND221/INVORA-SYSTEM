import type { KitProps } from "../../shared/types";
import { KitFrame } from "../../shared/KitFrame";
import { parseTitle, eyebrow } from "../../shared/types";

// Communauté Ensemble — digital 1032×650 — pass programme + photo médaillon
export default function CommunauteEnsemble(p: KitProps) {
  const t = parseTitle(p.title);
  const c = p.palette;
  const programme = [
    { h: "09:00", l: "Accueil & récitation" },
    { h: "10:30", l: "Cérémonie principale" },
    { h: "12:30", l: "Repas communautaire" },
    { h: "16:00", l: "Bénédictions" },
  ];
  return (
    <KitFrame kind="digital" style={{ background: c.surface }}>
      {/* Left photo medallion panel */}
      <div style={{
        position: "absolute", top: 0, left: 0, width: 430, bottom: 0,
        background: c.primary,
        clipPath: "polygon(0 0, 100% 0, 88% 100%, 0 100%)",
      }}>
        <div style={{
          position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)",
          width: 320, height: 320, borderRadius: "50%", overflow: "hidden",
          border: `6px solid ${c.accent}`,
          boxShadow: `0 0 0 12px ${c.primary}, 0 0 0 14px ${c.accent}66`,
        }}>
          <img src={p.coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        {/* Vertical text */}
        <div style={{
          position: "absolute", top: "50%", left: 26, transform: "translateY(-50%) rotate(-90deg)", transformOrigin: "left center",
          fontFamily: "Inter, sans-serif", fontSize: 14, letterSpacing: 8, color: c.accent, fontWeight: 700,
          whiteSpace: "nowrap",
        }}>PROGRAMME · COMMUNAUTÉ</div>
      </div>

      {/* Right content */}
      <div style={{ position: "absolute", top: 40, left: 460, right: 40, bottom: 40 }}>
        <div style={{
          fontFamily: "Inter, sans-serif", fontSize: 13, letterSpacing: 5, color: c.primary, fontWeight: 700,
        }}>{eyebrow(p.dateLabel, p.location)}</div>
        <div style={{
          marginTop: 12, fontFamily: "'Cormorant Garamond', serif", fontSize: 50, lineHeight: 0.95,
          color: c.ink, fontWeight: 500,
        }}>{t.single ?? `${t.left} & ${t.right}`}</div>
        {p.subtitle && (
          <div style={{ marginTop: 6, fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic", fontSize: 18, color: c.text }}>
            {p.subtitle}
          </div>
        )}
        <div style={{ marginTop: 20, height: 1, background: c.primary, opacity: 0.5 }} />
        <div style={{ marginTop: 14 }}>
          {programme.map((it, i) => (
            <div key={i} style={{
              display: "grid", gridTemplateColumns: "80px 1fr", gap: 14, padding: "7px 0",
              borderBottom: `1px solid ${c.text}22`,
              fontFamily: "Inter, sans-serif", fontSize: 14, color: c.ink,
            }}>
              <span style={{ color: c.primary, fontWeight: 700, letterSpacing: 2 }}>{it.h}</span>
              <span>{it.l}</span>
            </div>
          ))}
        </div>
        <div style={{
          position: "absolute", bottom: 0, left: 0, right: 0,
          fontFamily: "Inter, sans-serif", fontSize: 12, color: c.text, letterSpacing: 1,
        }}>
          {p.locationAddress} — {p.organizer}
        </div>
      </div>
    </KitFrame>
  );
}
