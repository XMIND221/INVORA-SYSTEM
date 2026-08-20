import type { KitProps } from "../../shared/types";
import { KitFrame } from "../../shared/KitFrame";
import { parseTitle, eyebrow } from "../../shared/types";

// Esprit Kente — invitation 1080×1440 — bandes kente sacrées + photo communauté
export default function EspritKente(p: KitProps) {
  const t = parseTitle(p.title);
  const c = p.palette;
  const Kente = ({ width }: { width: number }) => (
    <div style={{ width, height: "100%", position: "relative", overflow: "hidden" }}>
      {Array.from({ length: 14 }).map((_, i) => (
        <div key={i} style={{
          height: `${100/14}%`,
          background: [c.primary, c.accent, c.ink, c.accent, c.primary][i % 5],
          position: "relative",
        }}>
          <div style={{
            position: "absolute", inset: 0,
            background: i % 2 === 0
              ? `repeating-linear-gradient(90deg, transparent 0 14px, rgba(0,0,0,0.18) 14px 16px)`
              : `repeating-linear-gradient(90deg, transparent 0 8px, ${c.surface}55 8px 10px)`,
          }}/>
        </div>
      ))}
    </div>
  );
  return (
    <KitFrame kind="invitation" style={{ background: c.surface }}>
      <div style={{ position: "absolute", top: 0, bottom: 0, left: 0 }}><Kente width={130}/></div>
      <div style={{ position: "absolute", top: 0, bottom: 0, right: 0 }}><Kente width={130}/></div>

      {/* Top eyebrow */}
      <div style={{
        position: "absolute", top: 70, left: 170, right: 170, textAlign: "center",
        fontFamily: "Inter, sans-serif", fontSize: 22, letterSpacing: 6, color: c.ink, fontWeight: 700,
      }}>{eyebrow(p.dateLabel, p.location)}</div>

      {/* Photo with double frame */}
      <div style={{
        position: "absolute", top: 160, left: 200, right: 200, height: 620,
        border: `10px solid ${c.primary}`,
        boxShadow: `0 0 0 4px ${c.accent}, 0 20px 40px rgba(0,0,0,0.25)`,
        overflow: "hidden",
      }}>
        <img src={p.coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>

      {/* Title */}
      <div style={{
        position: "absolute", top: 830, left: 170, right: 170, textAlign: "center",
        fontFamily: "'Cormorant Garamond', serif", fontSize: 76, color: c.ink, lineHeight: 1, fontWeight: 600,
      }}>
        {t.isCouple ? (
          <>
            <div>{t.left}</div>
            <div style={{ fontSize: 44, color: c.primary, fontStyle: "italic", margin: "8px 0" }}>&</div>
            <div>{t.right}</div>
          </>
        ) : <div>{t.single}</div>}
      </div>

      {p.subtitle && (
        <div style={{
          position: "absolute", bottom: 200, left: 170, right: 170, textAlign: "center",
          fontFamily: "Inter, sans-serif", fontSize: 26, color: c.primary, fontWeight: 700, letterSpacing: 3,
        }}>◆ {p.subtitle.toUpperCase()} ◆</div>
      )}

      <div style={{
        position: "absolute", bottom: 100, left: 170, right: 170, textAlign: "center",
        fontFamily: "Inter, sans-serif", fontSize: 18, color: c.text, letterSpacing: 2,
      }}>{p.locationAddress} · {p.organizer}</div>
    </KitFrame>
  );
}
