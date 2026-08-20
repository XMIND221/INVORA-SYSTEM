import type { KitProps } from "@/kits/types";
import { eyebrow } from "@/kits/types";

export function BerceauDeLumiere({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  return (
    <div style={{ width: 1080, height: 1440, background: palette.surface, position: "relative", overflow: "hidden", color: palette.text, fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
      {/* pastel blobs */}
      <div style={{ position: "absolute", top: -100, left: -150, width: 500, height: 500, borderRadius: "50%", background: palette.primary, opacity: 0.35, filter: "blur(30px)" }} />
      <div style={{ position: "absolute", top: 200, right: -150, width: 450, height: 450, borderRadius: "50%", background: palette.accent, opacity: 0.45, filter: "blur(40px)" }} />
      <div style={{ position: "absolute", bottom: -100, left: 200, width: 500, height: 500, borderRadius: "50%", background: palette.accent, opacity: 0.3, filter: "blur(50px)" }} />
      {/* polaroid */}
      <div style={{ position: "absolute", top: 230, left: 240, width: 600, height: 760, background: palette.surface, padding: "30px 30px 100px", boxShadow: "0 30px 60px rgba(0,0,0,0.25)", transform: "rotate(-3deg)" }}>
        <div style={{ width: "100%", height: "100%", overflow: "hidden" }}>
          <img src={coverUri} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <div style={{ position: "absolute", bottom: 30, left: 0, right: 0, textAlign: "center", fontStyle: "italic", fontSize: 28, color: palette.primary }}>~ {dateLabel} ~</div>
      </div>
      <div style={{ position: "absolute", top: 1040, left: 0, right: 0, textAlign: "center", fontSize: 60, fontStyle: "italic", color: palette.ink, padding: "0 80px" }}>{title}</div>
      <div style={{ position: "absolute", top: 1140, left: 0, right: 0, textAlign: "center", fontSize: 26, fontStyle: "italic", opacity: 0.8 }}>{subtitle}</div>
      <div style={{ position: "absolute", top: 1230, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", fontSize: 18, letterSpacing: 6, color: palette.primary }}>{eyebrow(dateLabel, location)}</div>
      <div style={{ position: "absolute", top: 1280, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", fontSize: 16 }}>{locationAddress}</div>
      <div style={{ position: "absolute", bottom: 40, left: 0, right: 0, textAlign: "center", fontFamily: "system-ui, sans-serif", fontSize: 13, letterSpacing: 8, opacity: 0.6 }}>{organizer.toUpperCase()}</div>
    </div>
  );
}
