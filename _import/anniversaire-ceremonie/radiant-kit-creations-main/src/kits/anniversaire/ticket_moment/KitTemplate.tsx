import type { KitProps } from "../../shared/types";
import { KitFrame } from "../../shared/KitFrame";
import { parseTitle, eyebrow } from "../../shared/types";

// Ticket Moment — billet 1200×500 — strip perforé + photo bandeau
export default function TicketMoment(p: KitProps) {
  const t = parseTitle(p.title);
  const c = p.palette;
  return (
    <KitFrame kind="billet" style={{ background: c.surface }}>
      {/* Perforations */}
      <div style={{ position: "absolute", left: 870, top: 0, bottom: 0, width: 1, borderLeft: `2px dashed ${c.text}88` }} />
      {/* Photo band left/main */}
      <div style={{
        position: "absolute", top: 0, left: 0, width: 380, bottom: 0,
        overflow: "hidden",
      }}>
        <img src={p.coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, transparent 40%, ${c.ink}AA)` }} />
        <div style={{
          position: "absolute", bottom: 24, left: 24, right: 24,
          fontFamily: "Inter, sans-serif", color: c.surface, fontSize: 14, letterSpacing: 4, fontWeight: 700,
        }}>{eyebrow(p.dateLabel, p.location)}</div>
      </div>

      {/* Center content */}
      <div style={{ position: "absolute", top: 50, left: 420, width: 430 }}>
        <div style={{
          fontFamily: "'Bebas Neue', Impact, sans-serif", fontSize: 28, letterSpacing: 6,
          color: c.primary, fontWeight: 700,
        }}>ADMIT ONE — SOIRÉE</div>
        <div style={{
          marginTop: 18, fontFamily: "'Cormorant Garamond', serif", fontSize: 64,
          lineHeight: 0.95, color: c.ink, fontWeight: 600,
        }}>{t.single ?? p.title}</div>
        {p.subtitle && (
          <div style={{ marginTop: 14, fontFamily: "Inter, sans-serif", fontSize: 18, color: c.text, fontStyle: "italic" }}>
            {p.subtitle}
          </div>
        )}
        <div style={{
          marginTop: 26, fontFamily: "Inter, sans-serif", fontSize: 16, color: c.text,
          display: "grid", gridTemplateColumns: "auto 1fr", columnGap: 16, rowGap: 6,
        }}>
          <span style={{ color: c.primary, fontWeight: 700, letterSpacing: 2 }}>LIEU</span><span>{p.locationAddress}</span>
          <span style={{ color: c.primary, fontWeight: 700, letterSpacing: 2 }}>HÔTE</span><span>{p.organizer}</span>
        </div>
      </div>

      {/* Stub right */}
      <div style={{
        position: "absolute", top: 0, right: 0, width: 320, bottom: 0,
        background: c.ink, color: c.surface, padding: 30,
        display: "flex", flexDirection: "column", justifyContent: "space-between",
      }}>
        <div style={{
          fontFamily: "'Courier Prime', monospace", fontSize: 12, letterSpacing: 4,
          color: c.accent, opacity: 0.9,
        }}>STUB · N° 0030</div>
        <div>
          <div style={{ fontFamily: "'Bebas Neue', Impact, sans-serif", fontSize: 72, lineHeight: 0.9, color: c.accent }}>
            {(t.single ?? p.title).match(/\d+/)?.[0] ?? "30"}
          </div>
          <div style={{ fontFamily: "Inter, sans-serif", fontSize: 14, letterSpacing: 4, marginTop: 4 }}>
            ANNIVERSAIRE
          </div>
        </div>
        <div style={{ fontFamily: "'Courier Prime', monospace", fontSize: 11, letterSpacing: 2, opacity: 0.7 }}>
          {p.dateLabel}
        </div>
      </div>
    </KitFrame>
  );
}
