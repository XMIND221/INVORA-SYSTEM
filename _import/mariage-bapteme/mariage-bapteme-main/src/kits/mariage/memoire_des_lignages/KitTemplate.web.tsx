import type { KitProps } from "@/kits/types";
import { parseCoupleTitle, eyebrow } from "@/kits/types";

export function MemoireDesLignages({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  const names = parseCoupleTitle(title);
  return (
    <div style={{ width: 1080, height: 1440, background: palette.surface, position: "relative", overflow: "hidden", fontFamily: "'Cormorant Garamond', Georgia, serif", color: palette.text }}>
      {/* parchment edges */}
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at center, transparent 55%, ${palette.accent}55 100%)` }} />
      {/* heritage badge */}
      <div style={{ position: "absolute", top: 80, left: 0, right: 0, textAlign: "center", fontSize: 18, letterSpacing: 12, color: palette.primary, fontFamily: "system-ui, sans-serif" }}>
        ❦  HÉRITAGE  ❦
      </div>
      {/* oval portrait */}
      <div style={{ position: "absolute", top: 160, left: 290, width: 500, height: 620, borderRadius: "50%", overflow: "hidden", boxShadow: `0 0 0 4px ${palette.primary}, 0 0 0 10px ${palette.surface}, 0 0 0 12px ${palette.primary}` }}>
        <img src={coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      {/* names */}
      <div style={{ position: "absolute", top: 820, left: 0, right: 0, textAlign: "center" }}>
        {names.length === 2 ? (
          <div style={{ fontSize: 90, fontStyle: "italic", lineHeight: 1.1, color: palette.ink }}>{names[0]} <span style={{ color: palette.primary }}>et</span> {names[1]}</div>
        ) : (
          <div style={{ fontSize: 80, fontStyle: "italic", color: palette.ink }}>{title}</div>
        )}
      </div>
      <div style={{ position: "absolute", top: 970, left: 240, right: 240, height: 1, background: palette.primary, opacity: 0.4 }} />
      <div style={{ position: "absolute", top: 1000, left: 0, right: 0, textAlign: "center", fontSize: 32, fontStyle: "italic", color: palette.text, opacity: 0.9 }}>{subtitle}</div>
      <div style={{ position: "absolute", top: 1100, left: 0, right: 0, textAlign: "center", fontSize: 22, letterSpacing: 8, color: palette.primary, fontFamily: "system-ui, sans-serif" }}>{eyebrow(dateLabel, location, "|")}</div>
      <div style={{ position: "absolute", top: 1170, left: 0, right: 0, textAlign: "center", fontSize: 22, color: palette.text, fontFamily: "system-ui, sans-serif" }}>{locationAddress}</div>
      <div style={{ position: "absolute", bottom: 70, left: 0, right: 0, textAlign: "center", fontSize: 18, color: palette.primary, letterSpacing: 6, fontFamily: "system-ui, sans-serif" }}>{organizer.toUpperCase()}</div>
    </div>
  );
}
