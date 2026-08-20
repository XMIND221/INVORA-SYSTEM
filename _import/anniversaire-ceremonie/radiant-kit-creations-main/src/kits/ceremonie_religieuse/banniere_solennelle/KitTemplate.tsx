import type { KitProps } from "../../shared/types";
import { KitFrame } from "../../shared/KitFrame";
import { parseTitle, eyebrow } from "../../shared/types";

// Banniere Solennelle — affiche 1080×1920 — bannière deep blue + photo hero
export default function BanniereSolennelle(p: KitProps) {
  const t = parseTitle(p.title);
  const c = p.palette;
  return (
    <KitFrame kind="affiche" style={{ background: c.surface }}>
      {/* Photo hero top */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1100, overflow: "hidden" }}>
        <img src={p.coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${c.ink}88 0%, transparent 30%, transparent 60%, ${c.primary}DD 100%)` }} />
        {/* Top eyebrow on photo */}
        <div style={{
          position: "absolute", top: 80, left: 80, right: 80,
          fontFamily: "Inter, sans-serif", fontSize: 22, letterSpacing: 6, color: c.surface, fontWeight: 700,
          textAlign: "center",
        }}>{eyebrow(p.dateLabel, p.location)}</div>
      </div>

      {/* Banniere flag shape */}
      <svg style={{ position: "absolute", top: 880, left: 90, width: 900, height: 320 }} viewBox="0 0 900 320">
        <path d="M 0 0 L 900 0 L 900 280 L 450 320 L 0 280 Z" fill={c.primary}/>
        <path d="M 30 30 L 870 30 L 870 260 L 450 290 L 30 260 Z" fill="none" stroke={c.accent} strokeWidth="2"/>
      </svg>

      {/* Title in banner */}
      <div style={{
        position: "absolute", top: 920, left: 90, right: 90, textAlign: "center",
        color: c.surface,
      }}>
        <div style={{
          fontFamily: "'Cormorant Garamond', serif", fontSize: 88, lineHeight: 1, fontWeight: 500,
        }}>
          {t.isCouple ? (
            <>
              <span>{t.left}</span>
              <span style={{ fontStyle: "italic", color: c.accent, margin: "0 18px" }}>&</span>
              <span>{t.right}</span>
            </>
          ) : <span>{t.single}</span>}
        </div>
        {p.subtitle && (
          <div style={{ marginTop: 16, fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic", fontSize: 28, color: c.accent }}>
            {p.subtitle}
          </div>
        )}
      </div>

      {/* Bottom block */}
      <div style={{
        position: "absolute", bottom: 200, left: 80, right: 80, textAlign: "center",
        fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic", fontSize: 36, color: c.primary,
      }}>« La paix soit sur nous tous »</div>

      <div style={{
        position: "absolute", bottom: 120, left: 0, right: 0, textAlign: "center",
        fontFamily: "Inter, sans-serif", fontSize: 22, color: c.ink, letterSpacing: 3, fontWeight: 600,
      }}>{p.locationAddress}</div>
      <div style={{
        position: "absolute", bottom: 80, left: 0, right: 0, textAlign: "center",
        fontFamily: "Inter, sans-serif", fontSize: 18, color: c.text, letterSpacing: 2,
      }}>{p.organizer}</div>
    </KitFrame>
  );
}
