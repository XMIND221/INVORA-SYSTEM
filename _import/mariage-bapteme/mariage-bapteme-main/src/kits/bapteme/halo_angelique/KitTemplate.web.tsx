import type { KitProps } from "@/kits/types";
import { eyebrow } from "@/kits/types";

export function HaloAngelique({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  return (
    <div style={{ width: 1080, height: 1920, background: palette.surface, position: "relative", overflow: "hidden", color: palette.text, fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
      {/* radial halo */}
      <div style={{ position: "absolute", top: 200, left: 90, width: 900, height: 900, borderRadius: "50%", background: `radial-gradient(circle, ${palette.accent}88 0%, ${palette.primary}33 50%, transparent 75%)` }} />
      {/* rays */}
      <svg viewBox="0 0 1080 1080" style={{ position: "absolute", top: 200, left: 90, width: 900, height: 900 }}>
        {Array.from({ length: 36 }).map((_, i) => (
          <line key={i} x1="540" y1="540" x2="540" y2="60" stroke={palette.primary} strokeWidth="1.5" opacity="0.4" transform={`rotate(${i * 10} 540 540)`} />
        ))}
      </svg>
      {/* circle photo */}
      <div style={{ position: "absolute", top: 360, left: 240, width: 600, height: 600, borderRadius: "50%", overflow: "hidden", boxShadow: `0 0 0 6px ${palette.surface}, 0 0 0 10px ${palette.primary}, 0 0 40px ${palette.accent}` }}>
        <img src={coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <div style={{ position: "absolute", top: 150, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", letterSpacing: 12, fontSize: 22, color: palette.primary }}>
        ✦ BÉNI SOIT-IL ✦
      </div>
      <div style={{ position: "absolute", top: 1080, left: 0, right: 0, textAlign: "center", fontSize: 100, fontStyle: "italic", color: palette.ink, padding: "0 80px", lineHeight: 1.05 }}>{title}</div>
      <div style={{ position: "absolute", top: 1290, left: 0, right: 0, textAlign: "center", fontSize: 32, fontStyle: "italic", opacity: 0.85 }}>{subtitle}</div>
      <div style={{ position: "absolute", top: 1430, left: 240, right: 240, height: 1, background: palette.primary, opacity: 0.4 }} />
      <div style={{ position: "absolute", top: 1470, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", fontSize: 22, letterSpacing: 8, color: palette.primary }}>{eyebrow(dateLabel, location)}</div>
      <div style={{ position: "absolute", top: 1540, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", fontSize: 22 }}>{locationAddress}</div>
      <div style={{ position: "absolute", bottom: 120, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", fontSize: 18, letterSpacing: 6, color: palette.primary }}>{organizer.toUpperCase()}</div>
    </div>
  );
}
