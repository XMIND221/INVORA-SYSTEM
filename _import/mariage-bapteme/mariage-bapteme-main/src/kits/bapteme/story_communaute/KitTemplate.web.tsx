import type { KitProps } from "@/kits/types";
import { eyebrow } from "@/kits/types";

export function StoryCommunaute({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  return (
    <div style={{ width: 1080, height: 1920, background: palette.surface, position: "relative", overflow: "hidden", color: palette.text }}>
      <img src={coverUri} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgba(0,0,0,0.4) 0%, transparent 25%, transparent 60%, ${palette.surface}cc 90%, ${palette.surface} 100%)` }} />
      <div style={{ position: "absolute", top: 90, left: 0, right: 0, textAlign: "center", color: palette.text, fontFamily: "system-ui, sans-serif", fontSize: 14, letterSpacing: 10 }}>
        STORY · COMMUNAUTÉ
      </div>
      <div style={{ position: "absolute", top: 140, left: 0, right: 0, textAlign: "center", color: palette.text, fontFamily: "'Cormorant Garamond', serif", fontSize: 30, fontStyle: "italic" }}>{subtitle}</div>
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "0 60px 130px", textAlign: "center", color: palette.text, fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
        <div style={{ width: 80, height: 1, background: palette.primary, margin: "0 auto 30px" }} />
        <div style={{ fontSize: 80, fontStyle: "italic", lineHeight: 1.05 }}>{title}</div>
        <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 20, letterSpacing: 7, color: palette.primary, marginTop: 36 }}>{eyebrow(dateLabel, location)}</div>
        <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 16, marginTop: 14, opacity: 0.9 }}>{locationAddress}</div>
        <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 13, marginTop: 24, letterSpacing: 8, opacity: 0.85 }}>{organizer.toUpperCase()}</div>
      </div>
    </div>
  );
}
