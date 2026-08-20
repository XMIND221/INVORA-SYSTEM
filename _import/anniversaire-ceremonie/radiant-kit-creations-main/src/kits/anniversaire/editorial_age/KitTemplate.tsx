import type { KitProps } from "../../shared/types";
import { KitFrame } from "../../shared/KitFrame";
import { parseTitle, eyebrow } from "../../shared/types";

// Éditorial Âge — digital 1032×650 — split magazine portrait fêté(e)
export default function EditorialAge(p: KitProps) {
  const t = parseTitle(p.title);
  const c = p.palette;
  return (
    <KitFrame kind="digital" style={{ background: c.surface }}>
      {/* Left: portrait full height */}
      <div style={{ position: "absolute", top: 0, left: 0, width: 430, bottom: 0, overflow: "hidden" }}>
        <img src={p.coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>

      {/* Spine */}
      <div style={{
        position: "absolute", top: 40, bottom: 40, left: 430, width: 2, background: c.primary,
      }} />

      {/* Top masthead */}
      <div style={{
        position: "absolute", top: 32, left: 470, right: 50,
        display: "flex", justifyContent: "space-between", alignItems: "center",
        borderBottom: `1px solid ${c.text}55`, paddingBottom: 12,
        fontFamily: "Inter, sans-serif", fontSize: 13, letterSpacing: 6, color: c.ink, fontWeight: 700,
      }}>
        <span>INVORA · ÉDITION ANNIVERSAIRE</span>
        <span>N° {(t.single ?? p.title).match(/\d+/)?.[0] ?? "030"}</span>
      </div>

      {/* Issue label */}
      <div style={{
        position: "absolute", top: 90, left: 470,
        fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic",
        fontSize: 22, color: c.primary,
      }}>— Portrait —</div>

      {/* Big title */}
      <div style={{
        position: "absolute", top: 130, left: 470, right: 50,
        fontFamily: "'Cormorant Garamond', serif", fontSize: 72, lineHeight: 0.95,
        color: c.ink, fontWeight: 500,
      }}>{t.single ?? p.title}</div>

      {p.subtitle && (
        <div style={{
          position: "absolute", top: 320, left: 470, right: 50,
          fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic",
          fontSize: 26, color: c.text, lineHeight: 1.3,
          borderLeft: `3px solid ${c.primary}`, paddingLeft: 18,
        }}>« {p.subtitle} »</div>
      )}

      {/* Bottom info */}
      <div style={{
        position: "absolute", bottom: 40, left: 470, right: 50,
        display: "flex", justifyContent: "space-between",
        fontFamily: "Inter, sans-serif", fontSize: 13, letterSpacing: 3, color: c.text,
      }}>
        <span>{eyebrow(p.dateLabel, p.location)}</span>
        <span>{p.organizer}</span>
      </div>
      <div style={{
        position: "absolute", bottom: 70, left: 470, right: 50,
        fontFamily: "Inter, sans-serif", fontSize: 12, color: c.text, opacity: 0.8,
      }}>{p.locationAddress}</div>
    </KitFrame>
  );
}
