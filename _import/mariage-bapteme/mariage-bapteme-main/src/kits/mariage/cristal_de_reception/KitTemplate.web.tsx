import type { KitProps } from "@/kits/types";
import { parseCoupleTitle, eyebrow } from "@/kits/types";

export function CristalDeReception({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  const names = parseCoupleTitle(title);
  return (
    <div style={{ width: 1080, height: 1440, background: `radial-gradient(circle at 50% 30%, ${palette.surface} 0%, ${palette.primary}33 100%)`, position: "relative", overflow: "hidden", color: palette.text, fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
      {/* halo glows */}
      <div style={{ position: "absolute", top: -200, left: -200, width: 600, height: 600, borderRadius: "50%", background: `radial-gradient(circle, ${palette.accent}66, transparent 70%)` }} />
      <div style={{ position: "absolute", bottom: -200, right: -200, width: 600, height: 600, borderRadius: "50%", background: `radial-gradient(circle, ${palette.primary}88, transparent 70%)` }} />
      {/* octagon photo */}
      <div style={{ position: "absolute", top: 140, left: 240, width: 600, height: 780, clipPath: "polygon(20% 0%, 80% 0%, 100% 20%, 100% 80%, 80% 100%, 20% 100%, 0% 80%, 0% 20%)", overflow: "hidden", boxShadow: `0 0 80px ${palette.accent}` }}>
        <img src={coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      {/* frosted frame ornament */}
      <div style={{ position: "absolute", top: 130, left: 230, width: 620, height: 800, clipPath: "polygon(20% 0%, 80% 0%, 100% 20%, 100% 80%, 80% 100%, 20% 100%, 0% 80%, 0% 20%)", border: `2px solid ${palette.accent}`, opacity: 0.9, pointerEvents: "none" }} />
      <div style={{ position: "absolute", top: 70, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", letterSpacing: 12, fontSize: 18, color: palette.accent }}>CRISTAL DE RÉCEPTION</div>
      <div style={{ position: "absolute", top: 960, left: 0, right: 0, textAlign: "center" }}>
        {names.length === 2 ? (
          <div style={{ fontSize: 86, fontStyle: "italic", color: palette.ink, lineHeight: 1.05 }}>{names[0]} <span style={{ color: palette.accent }}>&</span> {names[1]}</div>
        ) : <div style={{ fontSize: 78, color: palette.ink, fontStyle: "italic" }}>{title}</div>}
        <div style={{ fontSize: 26, fontStyle: "italic", marginTop: 14, opacity: 0.85 }}>{subtitle}</div>
      </div>
      <div style={{ position: "absolute", bottom: 110, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", fontSize: 18, letterSpacing: 6, color: palette.accent }}>{eyebrow(dateLabel, location)}</div>
      <div style={{ position: "absolute", bottom: 70, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", fontSize: 16, color: palette.text }}>{locationAddress} — {organizer}</div>
    </div>
  );
}
