import type { KitProps } from "@/kits/types";
import { parseCoupleTitle, eyebrow } from "@/kits/types";

export function SermentEditorial({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  const names = parseCoupleTitle(title);
  return (
    <div style={{ width: 1080, height: 1920, background: palette.surface, position: "relative", overflow: "hidden", color: palette.text, display: "flex" }}>
      {/* left photo column 55% */}
      <div style={{ width: 594, height: "100%", position: "relative" }}>
        <img src={coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", top: 60, left: 60, color: palette.surface, fontFamily: "system-ui, sans-serif", fontSize: 16, letterSpacing: 6 }}>N°01 — UNION</div>
      </div>
      {/* right text column */}
      <div style={{ flex: 1, position: "relative", padding: "80px 60px", fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
        <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, letterSpacing: 8, color: palette.accent, marginBottom: 24 }}>SERMENT</div>
        <div style={{ width: 60, height: 2, background: palette.accent, marginBottom: 60 }} />
        {names.length === 2 ? (
          <>
            <div style={{ fontSize: 110, lineHeight: 0.95, color: palette.ink, fontWeight: 500 }}>{names[0]}</div>
            <div style={{ fontSize: 80, fontStyle: "italic", color: palette.accent, margin: "10px 0" }}>&</div>
            <div style={{ fontSize: 110, lineHeight: 0.95, color: palette.ink, fontWeight: 500 }}>{names[1]}</div>
          </>
        ) : (
          <div style={{ fontSize: 90, color: palette.ink }}>{title}</div>
        )}
        <div style={{ marginTop: 80, fontSize: 28, fontStyle: "italic", color: palette.text, opacity: 0.85, lineHeight: 1.4 }}>« {subtitle} »</div>
        <div style={{ position: "absolute", bottom: 80, left: 60, right: 60 }}>
          <div style={{ height: 1, background: palette.text, opacity: 0.2, marginBottom: 30 }} />
          <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 18, letterSpacing: 4, color: palette.accent }}>{eyebrow(dateLabel, location)}</div>
          <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 18, color: palette.text, marginTop: 12 }}>{locationAddress}</div>
          <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, letterSpacing: 6, color: palette.text, opacity: 0.6, marginTop: 30 }}>{organizer.toUpperCase()}</div>
        </div>
      </div>
    </div>
  );
}
