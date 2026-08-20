import type { KitProps } from "../../shared/types";
import { KitFrame } from "../../shared/KitFrame";
import { parseTitle, eyebrow } from "../../shared/types";

// Surprise Reveal — digital 1032×650 — pass seal + photo médaillon
export default function SurpriseReveal(p: KitProps) {
  const t = parseTitle(p.title);
  const c = p.palette;
  return (
    <KitFrame kind="digital" style={{ background: c.ink, color: c.surface }}>
      {/* Diagonal seal stripes left */}
      <div style={{
        position: "absolute", top: 0, left: 0, bottom: 0, width: 60,
        background: `repeating-linear-gradient(135deg, ${c.primary} 0 14px, ${c.ink} 14px 28px)`,
      }} />
      <div style={{
        position: "absolute", top: 0, right: 0, bottom: 0, width: 60,
        background: `repeating-linear-gradient(135deg, ${c.primary} 0 14px, ${c.ink} 14px 28px)`,
      }} />

      {/* Medallion photo */}
      <div style={{
        position: "absolute", top: 70, left: 110, width: 510, height: 510,
        borderRadius: "50%", overflow: "hidden",
        border: `6px solid ${c.accent}`,
        boxShadow: `0 0 0 14px ${c.ink}, 0 0 0 16px ${c.primary}`,
      }}>
        <img src={p.coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.92 }} />
        {/* TOP SECRET overlay band */}
        <div style={{
          position: "absolute", top: "42%", left: -40, right: -40, transform: "rotate(-8deg)",
          background: c.primary, color: c.surface, textAlign: "center",
          fontFamily: "'Bebas Neue', Impact, sans-serif", fontSize: 56, letterSpacing: 8, padding: "6px 0",
        }}>SURPRISE</div>
      </div>

      {/* Right info */}
      <div style={{ position: "absolute", top: 80, left: 670, right: 90 }}>
        <div style={{
          fontFamily: "'Courier Prime', monospace", fontSize: 16, letterSpacing: 4,
          color: c.accent, fontWeight: 700,
        }}>// CLASSIFIED · INVITATION</div>
        <div style={{
          marginTop: 22,
          fontFamily: "'Bebas Neue', Impact, sans-serif", fontSize: 78,
          lineHeight: 0.9, color: c.surface, letterSpacing: 1,
        }}>{(t.single ?? p.title).toUpperCase()}</div>
        {p.subtitle && (
          <div style={{ marginTop: 14, fontFamily: "Inter, sans-serif", fontSize: 22, color: c.accent, fontStyle: "italic" }}>
            {p.subtitle}
          </div>
        )}
        <div style={{ marginTop: 30, height: 2, background: c.primary, width: 80 }} />
        <div style={{
          marginTop: 22, fontFamily: "'Courier Prime', monospace", fontSize: 16,
          lineHeight: 1.7, color: c.surface, opacity: 0.85,
        }}>
          <div>QUAND : {p.dateLabel}</div>
          <div>OÙ : {p.location} — {p.locationAddress}</div>
          <div>HÔTE : {p.organizer}</div>
          <div style={{ marginTop: 10, color: c.accent }}>NE RIEN DIRE.</div>
        </div>
      </div>
    </KitFrame>
  );
}
