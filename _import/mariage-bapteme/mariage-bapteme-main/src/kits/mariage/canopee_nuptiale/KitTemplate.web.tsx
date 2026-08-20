import type { KitProps } from "@/kits/types";
import { parseCoupleTitle, eyebrow } from "@/kits/types";

export function CanopeeNuptiale({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  const names = parseCoupleTitle(title);
  return (
    <div style={{ width: 1080, height: 1440, background: palette.surface, position: "relative", overflow: "hidden", fontFamily: "'Cormorant Garamond', Georgia, serif", color: palette.text }}>
      {/* botanical arch SVG */}
      <svg viewBox="0 0 1080 1440" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <defs>
          <clipPath id="arch1"><path d="M 140 1300 L 140 540 Q 140 140 540 140 Q 940 140 940 540 L 940 1300 Z" /></clipPath>
        </defs>
        {/* leaves scattered */}
        {Array.from({ length: 40 }).map((_, i) => {
          const cx = 80 + Math.random() * 920, cy = 80 + Math.random() * 360 + (i % 2 ? 60 : 0);
          return <ellipse key={i} cx={cx} cy={cy} rx={28} ry={14} fill={palette.primary} opacity={0.4} transform={`rotate(${i * 23} ${cx} ${cy})`} />;
        })}
      </svg>
      <div style={{ position: "absolute", top: 140, left: 140, width: 800, height: 1160, borderTopLeftRadius: 400, borderTopRightRadius: 400, overflow: "hidden", boxShadow: `0 0 0 4px ${palette.accent}` }}>
        <img src={coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        {/* bottom overlay on photo */}
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 380, background: `linear-gradient(180deg, transparent 0%, ${palette.primary}cc 70%, ${palette.primary} 100%)` }} />
        <div style={{ position: "absolute", bottom: 60, left: 0, right: 0, textAlign: "center", color: palette.surface }}>
          {names.length === 2 ? (
            <div style={{ fontSize: 88, fontStyle: "italic", lineHeight: 1 }}>{names[0]} <span style={{ color: palette.accent }}>&</span> {names[1]}</div>
          ) : <div style={{ fontSize: 76, fontStyle: "italic" }}>{title}</div>}
          <div style={{ fontSize: 22, marginTop: 18, fontStyle: "italic", opacity: 0.95 }}>{subtitle}</div>
        </div>
      </div>
      <div style={{ position: "absolute", bottom: 50, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", fontSize: 18, letterSpacing: 6, color: palette.primary }}>
        {eyebrow(dateLabel, location)} · {locationAddress} · {organizer.toUpperCase()}
      </div>
    </div>
  );
}
