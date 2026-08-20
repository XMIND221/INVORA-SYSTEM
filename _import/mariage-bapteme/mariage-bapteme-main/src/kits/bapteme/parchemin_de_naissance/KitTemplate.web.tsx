import type { KitProps } from "@/kits/types";
import { eyebrow } from "@/kits/types";

export function ParcheminDeNaissance({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  return (
    <div style={{ width: 1080, height: 1920, background: palette.surface, position: "relative", overflow: "hidden", color: palette.text, display: "flex" }}>
      {/* left text 40% */}
      <div style={{ width: 432, height: "100%", background: palette.surface, position: "relative", padding: "100px 50px", fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at center, transparent 50%, ${palette.primary}22 100%)`, pointerEvents: "none" }} />
        <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, letterSpacing: 8, color: palette.primary }}>PARCHEMIN</div>
        <div style={{ width: 50, height: 2, background: palette.accent, margin: "30px 0 50px" }} />
        <div style={{ fontSize: 18, fontStyle: "italic", lineHeight: 1.5, opacity: 0.85 }}>« Au commencement, il y eut un souffle, et ce souffle devint enfant. »</div>
        <div style={{ marginTop: 60, fontSize: 60, fontStyle: "italic", lineHeight: 1.05, color: palette.ink }}>{title}</div>
        <div style={{ marginTop: 40, fontSize: 22, fontStyle: "italic", opacity: 0.85 }}>{subtitle}</div>
        <div style={{ position: "absolute", bottom: 100, left: 50, right: 50 }}>
          <div style={{ height: 1, background: palette.primary, opacity: 0.3, marginBottom: 24 }} />
          <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, letterSpacing: 5, color: palette.primary }}>{eyebrow(dateLabel, location)}</div>
          <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, marginTop: 10, opacity: 0.85 }}>{locationAddress}</div>
          <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 12, marginTop: 24, letterSpacing: 6, opacity: 0.7 }}>{organizer.toUpperCase()}</div>
        </div>
      </div>
      {/* right photo 60% */}
      <div style={{ flex: 1, height: "100%", position: "relative" }}>
        <img src={coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", top: 60, right: 60, padding: "10px 18px", background: palette.surface, color: palette.primary, fontFamily: "system-ui, sans-serif", fontSize: 12, letterSpacing: 5 }}>N° 01</div>
      </div>
    </div>
  );
}
