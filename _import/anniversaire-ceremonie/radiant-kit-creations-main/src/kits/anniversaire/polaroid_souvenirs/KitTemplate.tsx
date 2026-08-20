import type { KitProps } from "../../shared/types";
import { KitFrame } from "../../shared/KitFrame";
import { parseTitle, eyebrow } from "../../shared/types";

// Polaroid Souvenirs — invitation 1080×1440 — stack polaroid tilted
export default function PolaroidSouvenirs(p: KitProps) {
  const t = parseTitle(p.title);
  const c = p.palette;
  const polaroids = [
    { rot: -8, x: 80, y: 180, w: 380, h: 460 },
    { rot: 6, x: 620, y: 140, w: 380, h: 460 },
    { rot: -3, x: 350, y: 360, w: 420, h: 500 }, // central main
  ];
  return (
    <KitFrame kind="invitation" style={{ background: c.surface }}>
      {/* Paper texture vignette */}
      <div style={{ position: "absolute", inset: 0,
        background: `radial-gradient(ellipse at center, transparent 40%, ${c.accent}33 100%)` }} />

      {/* Eyebrow */}
      <div style={{
        position: "absolute", top: 60, left: 80, right: 80,
        display: "flex", justifyContent: "space-between",
        fontFamily: "'Courier Prime', monospace", fontSize: 20, letterSpacing: 4, color: c.ink,
      }}>
        <span>SOUVENIRS</span><span>№ 030</span>
      </div>

      {polaroids.map((pl, i) => (
        <div key={i} style={{
          position: "absolute", left: pl.x, top: pl.y,
          width: pl.w, height: pl.h, padding: 20, paddingBottom: 70,
          background: c.surface, boxShadow: "0 12px 40px rgba(0,0,0,0.25)",
          transform: `rotate(${pl.rot}deg)`, zIndex: i === 2 ? 3 : i + 1,
        }}>
          <img src={p.coverUri} alt=""
            style={{ width: "100%", height: "100%", objectFit: "cover", filter: i === 2 ? "none" : "grayscale(0.4) sepia(0.15)", opacity: i === 2 ? 1 : 0.85 }} />
          {i === 2 && (
            <div style={{
              position: "absolute", bottom: 14, left: 0, right: 0, textAlign: "center",
              fontFamily: "'Caveat', cursive", fontSize: 28, color: c.ink,
            }}>{p.subtitle}</div>
          )}
        </div>
      ))}

      {/* Title at bottom */}
      <div style={{
        position: "absolute", bottom: 140, left: 80, right: 80,
        fontFamily: "'Cormorant Garamond', serif", fontSize: 86, color: c.ink, lineHeight: 1, fontWeight: 500,
      }}>{t.single ?? p.title}</div>

      <div style={{
        position: "absolute", bottom: 60, left: 80, right: 80,
        display: "flex", justifyContent: "space-between",
        fontFamily: "Inter, sans-serif", fontSize: 20, color: c.text, letterSpacing: 3,
      }}>
        <span>{eyebrow(p.dateLabel, p.location)}</span>
        <span>{p.organizer}</span>
      </div>
    </KitFrame>
  );
}
