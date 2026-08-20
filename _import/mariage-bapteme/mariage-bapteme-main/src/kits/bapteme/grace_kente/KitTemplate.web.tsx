import type { KitProps } from "@/kits/types";
import { eyebrow } from "@/kits/types";

export function GraceKente({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  const stripe = (i: number) => i % 2 ? palette.primary : palette.accent;
  return (
    <div style={{ width: 1080, height: 1440, background: palette.surface, position: "relative", overflow: "hidden", color: palette.text, fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
      {/* top kente band */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 90, display: "flex" }}>
        {Array.from({ length: 18 }).map((_, i) => <div key={i} style={{ flex: 1, background: stripe(i), borderRight: `3px solid ${palette.surface}` }} />)}
      </div>
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 90, display: "flex" }}>
        {Array.from({ length: 18 }).map((_, i) => <div key={i} style={{ flex: 1, background: stripe(i + 1), borderRight: `3px solid ${palette.surface}` }} />)}
      </div>
      <div style={{ position: "absolute", top: 150, left: 80, right: 80, height: 800, boxShadow: `0 0 0 6px ${palette.primary}, 0 0 0 12px ${palette.surface}, 0 0 0 14px ${palette.primary}` }}>
        <img src={coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <div style={{ position: "absolute", top: 990, left: 0, right: 0, textAlign: "center", fontSize: 16, letterSpacing: 12, fontFamily: "system-ui, sans-serif", color: palette.primary }}>
        ◆ GRÂCE KENTE ◆
      </div>
      <div style={{ position: "absolute", top: 1030, left: 0, right: 0, textAlign: "center", fontSize: 56, fontStyle: "italic", color: palette.ink, padding: "0 100px", lineHeight: 1.15, marginTop: 30 }}>{title}</div>
      <div style={{ position: "absolute", top: 1180, left: 0, right: 0, textAlign: "center", fontSize: 24, fontStyle: "italic", opacity: 0.85 }}>{subtitle}</div>
      <div style={{ position: "absolute", top: 1240, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", fontSize: 16, letterSpacing: 5, color: palette.primary }}>{eyebrow(dateLabel, location)} · {organizer.toUpperCase()}</div>
      <div style={{ position: "absolute", top: 1280, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", fontSize: 14 }}>{locationAddress}</div>
    </div>
  );
}
