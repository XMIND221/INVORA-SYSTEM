import type { KitProps } from "../../shared/types";
import { KitFrame } from "../../shared/KitFrame";
import { parseTitle, eyebrow } from "../../shared/types";

// Vintage Vinyl — story 1080×1920 — disque vinyle, photo dans le label central
export default function VintageVinyl(p: KitProps) {
  const t = parseTitle(p.title);
  const c = p.palette;
  return (
    <KitFrame kind="story" style={{ background: c.surface }}>
      {/* Top eyebrow */}
      <div style={{
        position: "absolute", top: 80, left: 0, right: 0, textAlign: "center",
        fontFamily: "'Courier Prime', monospace", fontSize: 24, letterSpacing: 6, color: c.ink, fontWeight: 700,
      }}>{eyebrow(p.dateLabel, p.location, "—")}</div>

      {/* Vinyl */}
      <div style={{
        position: "absolute", top: 260, left: 60, width: 960, height: 960,
        borderRadius: "50%", background: c.ink,
        boxShadow: "0 30px 80px rgba(0,0,0,0.5)",
      }}>
        {/* Grooves */}
        {Array.from({ length: 22 }).map((_, i) => (
          <div key={i} style={{
            position: "absolute", inset: 30 + i * 14,
            borderRadius: "50%", border: `1px solid ${c.text}22`,
          }} />
        ))}
        {/* Label = photo circle */}
        <div style={{
          position: "absolute", top: 280, left: 280, width: 400, height: 400,
          borderRadius: "50%", overflow: "hidden",
          border: `8px solid ${c.primary}`,
        }}>
          <img src={p.coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        {/* Center hole */}
        <div style={{
          position: "absolute", top: 460, left: 460, width: 40, height: 40,
          borderRadius: "50%", background: c.surface,
        }} />
        {/* Highlight */}
        <div style={{
          position: "absolute", inset: 0, borderRadius: "50%",
          background: "linear-gradient(135deg, rgba(255,255,255,0.18) 0%, transparent 30%, transparent 70%, rgba(255,255,255,0.1) 100%)",
        }} />
      </div>

      {/* Side B label tag */}
      <div style={{
        position: "absolute", top: 1280, right: 80, padding: "8px 18px",
        background: c.primary, color: c.surface,
        fontFamily: "'Courier Prime', monospace", fontSize: 22, letterSpacing: 4, fontWeight: 700,
      }}>SIDE A · 33⅓</div>

      {/* Title */}
      <div style={{
        position: "absolute", bottom: 320, left: 80, right: 80, textAlign: "center",
        fontFamily: "'Cormorant Garamond', serif", fontSize: 110, color: c.ink,
        lineHeight: 0.95, fontWeight: 600, fontStyle: "italic",
      }}>{t.single ?? p.title}</div>

      {p.subtitle && (
        <div style={{
          position: "absolute", bottom: 240, left: 0, right: 0, textAlign: "center",
          fontFamily: "Inter, sans-serif", fontSize: 28, color: c.primary, letterSpacing: 2,
        }}>“{p.subtitle}”</div>
      )}

      <div style={{
        position: "absolute", bottom: 100, left: 80, right: 80, textAlign: "center",
        fontFamily: "'Courier Prime', monospace", fontSize: 20, color: c.text, letterSpacing: 3,
      }}>{p.locationAddress} · {p.organizer}</div>
    </KitFrame>
  );
}
