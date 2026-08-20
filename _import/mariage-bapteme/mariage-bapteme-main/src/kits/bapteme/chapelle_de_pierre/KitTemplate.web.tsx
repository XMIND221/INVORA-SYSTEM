import type { KitProps } from "@/kits/types";
import { eyebrow } from "@/kits/types";

export function ChapelleDePierre({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  // textured stone background via radial noise
  return (
    <div style={{ width: 1080, height: 1920, background: palette.surface, position: "relative", overflow: "hidden", color: palette.text, fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
      <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.5 }}>
        {Array.from({ length: 200 }).map((_, i) => {
          const cx = Math.random() * 1080, cy = Math.random() * 1920, r = 2 + Math.random() * 12;
          return <circle key={i} cx={cx} cy={cy} r={r} fill={palette.primary} opacity={0.08 + Math.random() * 0.12} />;
        })}
      </svg>
      <div style={{ position: "absolute", top: 100, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", letterSpacing: 14, fontSize: 20, color: palette.primary }}>
        ✠ CHAPELLE DE PIERRE ✠
      </div>
      {/* octagon photo */}
      <div style={{ position: "absolute", top: 260, left: 190, width: 700, height: 900, clipPath: "polygon(15% 0%, 85% 0%, 100% 15%, 100% 85%, 85% 100%, 15% 100%, 0% 85%, 0% 15%)", overflow: "hidden", background: palette.ink }}>
        <img src={coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <div style={{ position: "absolute", top: 250, left: 180, width: 720, height: 920, clipPath: "polygon(15% 0%, 85% 0%, 100% 15%, 100% 85%, 85% 100%, 15% 100%, 0% 85%, 0% 15%)", border: `3px solid ${palette.accent}`, pointerEvents: "none" }} />
      <div style={{ position: "absolute", top: 1240, left: 0, right: 0, textAlign: "center", fontSize: 80, fontStyle: "italic", color: palette.ink, padding: "0 60px", lineHeight: 1.1 }}>{title}</div>
      <div style={{ position: "absolute", top: 1400, left: 0, right: 0, textAlign: "center", fontSize: 30, fontStyle: "italic", opacity: 0.85 }}>{subtitle}</div>
      <div style={{ position: "absolute", top: 1530, left: 240, right: 240, height: 1, background: palette.primary, opacity: 0.4 }} />
      <div style={{ position: "absolute", top: 1570, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", fontSize: 20, letterSpacing: 7, color: palette.accent }}>{eyebrow(dateLabel, location)}</div>
      <div style={{ position: "absolute", top: 1640, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", fontSize: 20 }}>{locationAddress}</div>
      <div style={{ position: "absolute", bottom: 120, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", fontSize: 16, letterSpacing: 8, color: palette.primary }}>{organizer.toUpperCase()}</div>
    </div>
  );
}
