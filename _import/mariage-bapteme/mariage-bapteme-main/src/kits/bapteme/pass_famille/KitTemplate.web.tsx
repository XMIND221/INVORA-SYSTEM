import type { KitProps } from "@/kits/types";

export function PassFamille({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  return (
    <div style={{ width: 1032, height: 650, background: palette.surface, position: "relative", overflow: "hidden", color: palette.text, fontFamily: "'Cormorant Garamond', Georgia, serif", display: "flex", border: `2px solid ${palette.primary}` }}>
      {/* top color band */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 50, background: palette.primary, display: "flex", alignItems: "center", padding: "0 40px", color: palette.surface, fontFamily: "system-ui, sans-serif", fontSize: 13, letterSpacing: 8, justifyContent: "space-between" }}>
        <span>PASS FAMILLE — BAPTÊME</span>
        <span>{dateLabel} · {location.toUpperCase()}</span>
      </div>
      {/* medallion */}
      <div style={{ width: 380, height: "100%", paddingTop: 50, display: "flex", alignItems: "center", justifyContent: "center", background: palette.accent }}>
        <div style={{ width: 260, height: 260, borderRadius: "50%", overflow: "hidden", boxShadow: `0 0 0 5px ${palette.surface}, 0 0 0 9px ${palette.primary}` }}>
          <img src={coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      </div>
      <div style={{ flex: 1, padding: "80px 50px 40px", position: "relative" }}>
        <div style={{ position: "absolute", top: 70, bottom: 30, left: 0, borderLeft: `2px dashed ${palette.primary}` }} />
        <div style={{ fontSize: 44, fontStyle: "italic", lineHeight: 1.1, color: palette.ink }}>{title}</div>
        <div style={{ fontSize: 22, fontStyle: "italic", marginTop: 14, opacity: 0.85 }}>{subtitle}</div>
        <div style={{ marginTop: 28, display: "flex", gap: 36, fontFamily: "system-ui, sans-serif" }}>
          <div>
            <div style={{ fontSize: 10, letterSpacing: 4, color: palette.primary }}>LIEU</div>
            <div style={{ fontSize: 17, marginTop: 4 }}>{locationAddress}</div>
          </div>
        </div>
        <div style={{ position: "absolute", bottom: 30, right: 50, fontFamily: "system-ui, sans-serif", fontSize: 12, letterSpacing: 6, color: palette.primary }}>{organizer.toUpperCase()}</div>
      </div>
    </div>
  );
}
