import type { KitProps } from "@/kits/types";
import { parseCoupleTitle, eyebrow } from "@/kits/types";

export function CrepusculeBoheme({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  const names = parseCoupleTitle(title);
  return (
    <div style={{ width: 1080, height: 1920, background: palette.surface, position: "relative", overflow: "hidden", color: palette.text }}>
      <img src={coverUri} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 900, background: `linear-gradient(180deg, transparent 0%, ${palette.accent}66 35%, ${palette.accent}ee 70%, ${palette.accent} 100%)` }} />
      {/* top mini badge */}
      <div style={{ position: "absolute", top: 90, left: 90, padding: "10px 20px", border: `1px solid rgba(255,255,255,0.7)`, color: palette.text, fontFamily: "system-ui, sans-serif", fontSize: 14, letterSpacing: 6 }}>
        STORY · {location.toUpperCase()}
      </div>
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "0 80px 130px", textAlign: "center", color: palette.text, fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
        <div style={{ fontSize: 28, fontStyle: "italic", opacity: 0.9 }}>{subtitle}</div>
        {names.length === 2 ? (
          <div style={{ fontSize: 140, fontStyle: "italic", lineHeight: 1, margin: "20px 0" }}>{names[0]}<br /><span style={{ fontSize: 80, opacity: 0.85 }}>&</span><br />{names[1]}</div>
        ) : <div style={{ fontSize: 100, fontStyle: "italic", margin: "20px 0" }}>{title}</div>}
        <div style={{ width: 100, height: 1, background: palette.text, opacity: 0.7, margin: "30px auto" }} />
        <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 20, letterSpacing: 6 }}>{eyebrow(dateLabel, location)}</div>
        <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 16, marginTop: 14, opacity: 0.9 }}>{locationAddress}</div>
        <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, marginTop: 24, letterSpacing: 8, opacity: 0.8 }}>{organizer.toUpperCase()}</div>
      </div>
    </div>
  );
}
