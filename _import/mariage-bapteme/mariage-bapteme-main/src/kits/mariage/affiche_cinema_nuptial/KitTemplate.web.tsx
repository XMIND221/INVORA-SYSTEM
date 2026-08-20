import type { KitProps } from "@/kits/types";
import { parseCoupleTitle, eyebrow } from "@/kits/types";

export function AfficheCinemaNuptial({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  const names = parseCoupleTitle(title);
  return (
    <div style={{ width: 1080, height: 1920, background: palette.surface, position: "relative", overflow: "hidden", color: palette.text }}>
      {/* photo top 75% */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1440 }}>
        <img src={coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgba(0,0,0,0.5) 0%, transparent 30%, transparent 60%, ${palette.surface} 100%)` }} />
        <div style={{ position: "absolute", top: 60, left: 60, color: palette.text, fontFamily: "system-ui, sans-serif", fontSize: 14, letterSpacing: 6 }}>UNE PRODUCTION — {organizer.toUpperCase()}</div>
      </div>
      {/* title */}
      <div style={{ position: "absolute", top: 1080, left: 0, right: 0, textAlign: "center", color: palette.text, fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
        {names.length === 2 ? (
          <div style={{ fontSize: 180, fontStyle: "italic", lineHeight: 0.9, color: palette.text }}>
            {names[0].toUpperCase()}
            <div style={{ fontSize: 100, color: palette.accent }}>&</div>
            {names[1].toUpperCase()}
          </div>
        ) : <div style={{ fontSize: 130, fontStyle: "italic" }}>{title.toUpperCase()}</div>}
      </div>
      {/* credits block */}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "40px 80px 80px", fontFamily: "system-ui, sans-serif", color: palette.text, borderTop: `2px solid ${palette.accent}` }}>
        <div style={{ textAlign: "center", fontSize: 16, letterSpacing: 8, color: palette.accent }}>« {subtitle.toUpperCase()} »</div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 30, fontSize: 14, letterSpacing: 3 }}>
          <div><div style={{ color: palette.accent, fontSize: 10, letterSpacing: 4 }}>DIRECTED BY</div><div style={{ marginTop: 4 }}>{organizer.toUpperCase()}</div></div>
          <div style={{ textAlign: "center" }}><div style={{ color: palette.accent, fontSize: 10, letterSpacing: 4 }}>DATE</div><div style={{ marginTop: 4 }}>{dateLabel}</div></div>
          <div style={{ textAlign: "right" }}><div style={{ color: palette.accent, fontSize: 10, letterSpacing: 4 }}>LIEU</div><div style={{ marginTop: 4 }}>{location} — {locationAddress}</div></div>
        </div>
      </div>
    </div>
  );
}
