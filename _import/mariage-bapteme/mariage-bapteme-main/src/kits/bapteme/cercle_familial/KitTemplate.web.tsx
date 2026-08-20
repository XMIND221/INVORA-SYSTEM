import type { KitProps } from "@/kits/types";
import { eyebrow } from "@/kits/types";

export function CercleFamilial({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  return (
    <div style={{ width: 1080, height: 1440, background: palette.surface, position: "relative", overflow: "hidden", color: palette.text, fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
      <div style={{ position: "absolute", inset: 60, border: `2px solid ${palette.primary}` }} />
      <div style={{ position: "absolute", inset: 80, border: `1px solid ${palette.primary}`, opacity: 0.4 }} />
      <div style={{ position: "absolute", top: 130, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", letterSpacing: 14, fontSize: 18, color: palette.primary }}>
        ❦  CERCLE FAMILIAL  ❦
      </div>
      {/* medallion */}
      <div style={{ position: "absolute", top: 210, left: 290, width: 500, height: 500, borderRadius: "50%", overflow: "hidden", boxShadow: `0 0 0 6px ${palette.surface}, 0 0 0 10px ${palette.primary}, 0 0 0 18px ${palette.accent}` }}>
        <img src={coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <div style={{ position: "absolute", top: 770, left: 0, right: 0, textAlign: "center", fontSize: 65, fontStyle: "italic", color: palette.ink, padding: "0 100px", lineHeight: 1.1 }}>{title}</div>
      <div style={{ position: "absolute", top: 920, left: 0, right: 0, textAlign: "center", fontSize: 28, fontStyle: "italic", opacity: 0.85 }}>{subtitle}</div>
      <div style={{ position: "absolute", top: 1010, left: 240, right: 240, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ flex: 1, height: 1, background: palette.primary, opacity: 0.4 }} />
        <div style={{ padding: "0 20px", fontSize: 24, color: palette.primary }}>✦</div>
        <div style={{ flex: 1, height: 1, background: palette.primary, opacity: 0.4 }} />
      </div>
      <div style={{ position: "absolute", top: 1060, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", fontSize: 16, letterSpacing: 6, color: palette.primary }}>OFFERT PAR</div>
      <div style={{ position: "absolute", top: 1100, left: 0, right: 0, textAlign: "center", fontSize: 42, fontStyle: "italic", color: palette.ink }}>{organizer}</div>
      <div style={{ position: "absolute", bottom: 160, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", fontSize: 18, letterSpacing: 7, color: palette.primary }}>{eyebrow(dateLabel, location)}</div>
      <div style={{ position: "absolute", bottom: 110, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", fontSize: 18 }}>{locationAddress}</div>
    </div>
  );
}
