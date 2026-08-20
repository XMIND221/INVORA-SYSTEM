import type { KitProps } from "@/kits/types";
import { eyebrow } from "@/kits/types";

export function PalmeBenediction({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  return (
    <div style={{ width: 1080, height: 1440, background: palette.surface, position: "relative", overflow: "hidden", color: palette.text, fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
      {/* palms */}
      <svg viewBox="0 0 1080 1440" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        {[0, 1].map(side => (
          <g key={side} transform={`translate(${side ? 1080 : 0} 700) scale(${side ? -1 : 1} 1)`}>
            {Array.from({ length: 14 }).map((_, i) => (
              <ellipse key={i} cx={120 + i * 8} cy={i * -40 + 600} rx={140} ry={28} fill={palette.primary} opacity={0.55} transform={`rotate(${30 - i * 6} ${120 + i * 8} ${i * -40 + 600})`} />
            ))}
          </g>
        ))}
      </svg>
      {/* oval portrait */}
      <div style={{ position: "absolute", top: 200, left: 290, width: 500, height: 640, borderRadius: "50%", overflow: "hidden", boxShadow: `0 0 0 5px ${palette.accent}, 0 0 0 9px ${palette.primary}` }}>
        <img src={coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <div style={{ position: "absolute", top: 100, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", letterSpacing: 12, fontSize: 20, color: palette.primary }}>
        ❦ PALME · BÉNÉDICTION ❦
      </div>
      <div style={{ position: "absolute", top: 890, left: 0, right: 0, textAlign: "center", fontSize: 70, fontStyle: "italic", color: palette.ink, padding: "0 100px", lineHeight: 1.1 }}>{title}</div>
      <div style={{ position: "absolute", top: 1060, left: 0, right: 0, textAlign: "center", fontSize: 28, fontStyle: "italic", opacity: 0.85 }}>{subtitle}</div>
      <div style={{ position: "absolute", bottom: 130, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", fontSize: 20, letterSpacing: 6, color: palette.primary }}>{eyebrow(dateLabel, location)}</div>
      <div style={{ position: "absolute", bottom: 90, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", fontSize: 18 }}>{locationAddress}</div>
      <div style={{ position: "absolute", bottom: 50, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", fontSize: 14, letterSpacing: 8, opacity: 0.7 }}>{organizer.toUpperCase()}</div>
    </div>
  );
}
