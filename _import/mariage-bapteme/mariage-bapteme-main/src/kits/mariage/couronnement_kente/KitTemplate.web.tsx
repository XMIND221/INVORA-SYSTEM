import type { KitProps } from "@/kits/types";
import { parseCoupleTitle, eyebrow } from "@/kits/types";

export function CouronnementKente({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  const names = parseCoupleTitle(title);
  const stripe = (i: number) => i % 2 ? palette.primary : palette.accent;
  return (
    <div style={{ width: 1080, height: 1920, background: palette.surface, position: "relative", overflow: "hidden", color: palette.text, fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
      {/* left kente band */}
      <div style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: 110, display: "flex", flexDirection: "column" }}>
        {Array.from({ length: 24 }).map((_, i) => (
          <div key={i} style={{ flex: 1, background: stripe(i), borderBottom: `4px solid ${palette.surface}` }} />
        ))}
      </div>
      <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: 110, display: "flex", flexDirection: "column" }}>
        {Array.from({ length: 24 }).map((_, i) => (
          <div key={i} style={{ flex: 1, background: stripe(i + 1), borderBottom: `4px solid ${palette.surface}` }} />
        ))}
      </div>
      {/* photo */}
      <div style={{ position: "absolute", top: 220, left: 170, right: 170, height: 1100, boxShadow: `0 0 0 8px ${palette.primary}, 0 0 0 16px ${palette.surface}, 0 0 0 18px ${palette.primary}` }}>
        <img src={coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <div style={{ position: "absolute", top: 100, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", letterSpacing: 10, fontSize: 22, color: palette.primary }}>
        ✦ COURONNEMENT ✦
      </div>
      <div style={{ position: "absolute", bottom: 380, left: 0, right: 0, textAlign: "center" }}>
        {names.length === 2 ? (
          <div style={{ fontSize: 110, fontStyle: "italic", lineHeight: 1, color: palette.ink }}>{names[0]} <span style={{ color: palette.primary }}>&</span> {names[1]}</div>
        ) : <div style={{ fontSize: 90, color: palette.ink, fontStyle: "italic" }}>{title}</div>}
      </div>
      <div style={{ position: "absolute", bottom: 290, left: 0, right: 0, textAlign: "center", fontSize: 30, fontStyle: "italic", color: palette.text, opacity: 0.85 }}>{subtitle}</div>
      <div style={{ position: "absolute", bottom: 200, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", fontSize: 20, letterSpacing: 6, color: palette.primary }}>{eyebrow(dateLabel, location)}</div>
      <div style={{ position: "absolute", bottom: 150, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", fontSize: 18, color: palette.text }}>{locationAddress}</div>
      <div style={{ position: "absolute", bottom: 90, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", fontSize: 16, letterSpacing: 6, color: palette.text, opacity: 0.7 }}>{organizer.toUpperCase()}</div>
    </div>
  );
}
