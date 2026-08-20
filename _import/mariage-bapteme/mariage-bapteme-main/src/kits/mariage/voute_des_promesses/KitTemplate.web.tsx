import type { KitProps } from "@/kits/types";
import { parseCoupleTitle, eyebrow } from "@/kits/types";

export function VouteDesPromesses({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  const names = parseCoupleTitle(title);
  return (
    <div style={{ width: 1080, height: 1920, background: palette.surface, position: "relative", overflow: "hidden", fontFamily: "'Cormorant Garamond', Georgia, serif", color: palette.text }}>
      {/* outer ornate frame */}
      <div style={{ position: "absolute", inset: 60, border: `3px solid ${palette.primary}` }} />
      <div style={{ position: "absolute", inset: 80, border: `1px solid ${palette.primary}` }} />
      {/* eyebrow */}
      <div style={{ position: "absolute", top: 130, left: 0, right: 0, textAlign: "center", letterSpacing: 8, fontSize: 22, color: palette.primary, fontFamily: "system-ui, sans-serif" }}>
        {eyebrow(dateLabel, location)}
      </div>
      {/* arch photo */}
      <div style={{ position: "absolute", top: 220, left: 180, width: 720, height: 1000, borderTopLeftRadius: 360, borderTopRightRadius: 360, overflow: "hidden", boxShadow: `0 0 0 6px ${palette.primary}, 0 0 0 12px ${palette.accent}, 0 0 0 14px ${palette.primary}` }}>
        <img src={coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      {/* ornament divider */}
      <div style={{ position: "absolute", top: 1280, left: 0, right: 0, textAlign: "center", fontSize: 32, color: palette.primary }}>✦ ❖ ✦</div>
      {/* couple names */}
      <div style={{ position: "absolute", top: 1340, left: 0, right: 0, textAlign: "center" }}>
        {names.length === 2 ? (
          <>
            <div style={{ fontSize: 130, fontStyle: "italic", lineHeight: 1, color: palette.ink }}>{names[0]}</div>
            <div style={{ fontSize: 80, color: palette.primary, lineHeight: 1.3, fontStyle: "italic" }}>&</div>
            <div style={{ fontSize: 130, fontStyle: "italic", lineHeight: 1, color: palette.ink }}>{names[1]}</div>
          </>
        ) : (
          <div style={{ fontSize: 110, fontStyle: "italic", color: palette.ink }}>{title}</div>
        )}
      </div>
      {/* subtitle */}
      <div style={{ position: "absolute", bottom: 280, left: 0, right: 0, textAlign: "center", fontSize: 36, fontStyle: "italic", color: palette.text, opacity: 0.85 }}>{subtitle}</div>
      {/* address */}
      <div style={{ position: "absolute", bottom: 200, left: 0, right: 0, textAlign: "center", fontSize: 24, color: palette.text, fontFamily: "system-ui, sans-serif", letterSpacing: 2 }}>{locationAddress}</div>
      {/* organizer */}
      <div style={{ position: "absolute", bottom: 130, left: 0, right: 0, textAlign: "center", fontSize: 20, color: palette.primary, letterSpacing: 6, fontFamily: "system-ui, sans-serif" }}>{organizer.toUpperCase()}</div>
    </div>
  );
}
