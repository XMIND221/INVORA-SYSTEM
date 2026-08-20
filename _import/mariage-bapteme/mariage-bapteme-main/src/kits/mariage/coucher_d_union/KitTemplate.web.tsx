import type { KitProps } from "@/kits/types";
import { parseCoupleTitle, eyebrow } from "@/kits/types";

export function CoucherDUnion({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  const names = parseCoupleTitle(title);
  return (
    <div style={{ width: 1032, height: 650, background: palette.surface, position: "relative", overflow: "hidden", color: palette.text, fontFamily: "'Cormorant Garamond', Georgia, serif", display: "flex", border: `2px solid ${palette.primary}` }}>
      {/* left medallion zone */}
      <div style={{ width: 380, height: "100%", background: palette.accent, position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 280, height: 280, borderRadius: "50%", overflow: "hidden", boxShadow: `0 0 0 6px ${palette.surface}, 0 0 0 10px ${palette.primary}` }}>
          <img src={coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <div style={{ position: "absolute", bottom: 30, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", fontSize: 12, letterSpacing: 8, color: palette.primary }}>PASS D'UNION</div>
      </div>
      {/* right info zone — ticket strip */}
      <div style={{ flex: 1, padding: "40px 50px", position: "relative" }}>
        {/* perforation */}
        <div style={{ position: "absolute", top: 20, bottom: 20, left: 0, width: 2, borderLeft: `2px dashed ${palette.primary}` }} />
        <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 12, letterSpacing: 8, color: palette.primary }}>COUCHER D'UNION</div>
        <div style={{ marginTop: 18 }}>
          {names.length === 2 ? (
            <div style={{ fontSize: 56, fontStyle: "italic", lineHeight: 1, color: palette.ink }}>{names[0]} <span style={{ color: palette.primary }}>&</span> {names[1]}</div>
          ) : <div style={{ fontSize: 48, color: palette.ink, fontStyle: "italic" }}>{title}</div>}
        </div>
        <div style={{ fontSize: 20, fontStyle: "italic", marginTop: 10, opacity: 0.85 }}>{subtitle}</div>
        <div style={{ display: "flex", gap: 40, marginTop: 28, fontFamily: "system-ui, sans-serif" }}>
          <div>
            <div style={{ fontSize: 10, letterSpacing: 4, color: palette.primary }}>DATE</div>
            <div style={{ fontSize: 18, marginTop: 4 }}>{dateLabel}</div>
          </div>
          <div>
            <div style={{ fontSize: 10, letterSpacing: 4, color: palette.primary }}>LIEU</div>
            <div style={{ fontSize: 18, marginTop: 4 }}>{location}</div>
          </div>
        </div>
        <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 13, marginTop: 14, opacity: 0.8 }}>{locationAddress}</div>
        <div style={{ position: "absolute", bottom: 30, right: 50, fontFamily: "system-ui, sans-serif", fontSize: 11, letterSpacing: 6, color: palette.primary }}>{organizer.toUpperCase()}</div>
      </div>
    </div>
  );
}
