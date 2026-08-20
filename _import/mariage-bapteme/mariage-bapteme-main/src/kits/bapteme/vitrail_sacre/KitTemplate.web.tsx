import type { KitProps } from "@/kits/types";
import { eyebrow } from "@/kits/types";

export function VitrailSacre({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  return (
    <div style={{ width: 1080, height: 1920, background: palette.surface, position: "relative", overflow: "hidden", color: palette.text, fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
      {/* stained-glass mosaic */}
      <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.55 }}>
        {Array.from({ length: 80 }).map((_, i) => {
          const x = (i % 10) * 108, y = Math.floor(i / 10) * 240;
          const colors = [palette.primary, palette.accent, palette.surface];
          return <rect key={i} x={x + 4} y={y + 4} width={100} height={232} fill={colors[i % 3]} opacity={0.45} />;
        })}
      </svg>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${palette.surface}cc 0%, ${palette.surface}77 30%, ${palette.surface}77 70%, ${palette.surface}cc 100%)` }} />
      {/* gothic arch photo */}
      <div style={{ position: "absolute", top: 200, left: 180, width: 720, height: 1100, clipPath: "polygon(0% 100%, 0% 35%, 50% 0%, 100% 35%, 100% 100%)", overflow: "hidden", boxShadow: `0 0 0 4px ${palette.accent}` }}>
        <img src={coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <div style={{ position: "absolute", top: 110, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", letterSpacing: 14, fontSize: 22, color: palette.accent }}>
        ☩ VITRAIL SACRÉ ☩
      </div>
      <div style={{ position: "absolute", top: 1360, left: 0, right: 0, textAlign: "center", fontSize: 80, fontStyle: "italic", color: palette.text, padding: "0 80px", lineHeight: 1.1 }}>{title}</div>
      <div style={{ position: "absolute", top: 1520, left: 0, right: 0, textAlign: "center", fontSize: 30, fontStyle: "italic", opacity: 0.9 }}>{subtitle}</div>
      <div style={{ position: "absolute", top: 1640, left: 240, right: 240, height: 1, background: palette.accent }} />
      <div style={{ position: "absolute", top: 1680, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", fontSize: 20, letterSpacing: 7, color: palette.accent }}>{eyebrow(dateLabel, location)}</div>
      <div style={{ position: "absolute", top: 1750, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", fontSize: 18 }}>{locationAddress}</div>
      <div style={{ position: "absolute", bottom: 70, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", fontSize: 16, letterSpacing: 8, color: palette.accent }}>{organizer.toUpperCase()}</div>
    </div>
  );
}
