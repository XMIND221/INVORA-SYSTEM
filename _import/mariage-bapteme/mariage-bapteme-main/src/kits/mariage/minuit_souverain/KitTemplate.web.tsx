import type { KitProps } from "@/kits/types";
import { parseCoupleTitle, eyebrow } from "@/kits/types";

export function MinuitSouverain({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  const names = parseCoupleTitle(title);
  return (
    <div style={{ width: 1080, height: 1920, background: palette.surface, position: "relative", overflow: "hidden", color: palette.text }}>
      <img src={coverUri} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgba(0,0,0,0.2) 0%, transparent 35%, transparent 55%, rgba(0,0,0,0.95) 100%)` }} />
      {/* top monogram */}
      <div style={{ position: "absolute", top: 80, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", letterSpacing: 14, fontSize: 20, color: palette.accent }}>
        ✦ MINUIT SOUVERAIN ✦
      </div>
      {/* bottom block */}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "60px 80px 90px", color: palette.text }}>
        <div style={{ width: 80, height: 2, background: palette.accent, marginBottom: 40 }} />
        <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
          {names.length === 2 ? (
            <div style={{ fontSize: 130, fontStyle: "italic", lineHeight: 0.95 }}>
              {names[0]}<br /><span style={{ color: palette.accent, fontSize: 90 }}>&</span> {names[1]}
            </div>
          ) : <div style={{ fontSize: 100, fontStyle: "italic" }}>{title}</div>}
        </div>
        <div style={{ fontSize: 32, fontStyle: "italic", marginTop: 30, opacity: 0.9, fontFamily: "'Cormorant Garamond', serif" }}>{subtitle}</div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 40, fontFamily: "system-ui, sans-serif", fontSize: 18, letterSpacing: 4, color: palette.accent }}>
          <span>{eyebrow(dateLabel, location)}</span>
          <span>{organizer.toUpperCase()}</span>
        </div>
        <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 18, color: palette.text, opacity: 0.8, marginTop: 12 }}>{locationAddress}</div>
      </div>
    </div>
  );
}
