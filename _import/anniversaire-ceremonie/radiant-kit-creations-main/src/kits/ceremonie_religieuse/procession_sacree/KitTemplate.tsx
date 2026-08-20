import type { KitProps } from "../../shared/types";
import { KitFrame } from "../../shared/KitFrame";
import { parseTitle, eyebrow } from "../../shared/types";

// Procession Sacrée — story 1080×1920 — bandeau vertical, photo full height
export default function ProcessionSacree(p: KitProps) {
  const t = parseTitle(p.title);
  const c = p.palette;
  return (
    <KitFrame kind="story" style={{ background: c.ink }}>
      {/* Photo full height */}
      <img src={p.coverUri} alt="" style={{
        position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.7,
      }} />
      {/* Vertical primary band right with arabesque */}
      <div style={{
        position: "absolute", top: 0, bottom: 0, right: 0, width: 180,
        background: c.primary,
      }}>
        <div style={{
          position: "absolute", inset: 0,
          background: `repeating-linear-gradient(0deg, transparent 0 60px, ${c.accent}33 60px 62px)`,
        }} />
        {/* Vertical text */}
        <div style={{
          position: "absolute", top: "50%", left: "50%",
          transform: "translate(-50%,-50%) rotate(-90deg)", transformOrigin: "center",
          whiteSpace: "nowrap", fontFamily: "Inter, sans-serif", fontSize: 24,
          letterSpacing: 14, color: c.accent, fontWeight: 700,
        }}>{eyebrow(p.dateLabel, p.location)}</div>
      </div>

      {/* Left vertical hairline */}
      <div style={{ position: "absolute", top: 100, bottom: 100, left: 70, width: 1, background: c.accent, opacity: 0.6 }} />

      {/* Bottom dark gradient */}
      <div style={{
        position: "absolute", bottom: 0, left: 0, right: 180, height: 900,
        background: `linear-gradient(180deg, transparent, ${c.ink} 70%)`,
      }} />

      {/* Title bottom-left */}
      <div style={{
        position: "absolute", bottom: 280, left: 100, right: 240,
        fontFamily: "'Cormorant Garamond', serif", fontSize: 110, lineHeight: 0.95,
        color: c.surface, fontWeight: 500,
      }}>
        {t.isCouple ? (
          <>
            <div>{t.left}</div>
            <div style={{ fontSize: 64, fontStyle: "italic", color: c.accent, margin: "8px 0" }}>&</div>
            <div>{t.right}</div>
          </>
        ) : <div>{t.single}</div>}
      </div>

      {p.subtitle && (
        <div style={{
          position: "absolute", bottom: 200, left: 100, right: 240,
          fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic", fontSize: 30, color: c.accent,
        }}>{p.subtitle}</div>
      )}
      <div style={{
        position: "absolute", bottom: 130, left: 100, right: 240, height: 1, background: c.accent, opacity: 0.6,
      }} />
      <div style={{
        position: "absolute", bottom: 70, left: 100, right: 240,
        fontFamily: "Inter, sans-serif", fontSize: 22, color: c.surface, opacity: 0.85, letterSpacing: 2,
      }}>{p.locationAddress} · {p.organizer}</div>
    </KitFrame>
  );
}
