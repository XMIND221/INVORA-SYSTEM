import { View, Text, Image } from "react-native";
import type { KitProps } from "@/lib/kit-types";
import { eyebrow } from "@/lib/kit-types";

const W = 1080;
const H = 1440;

function Tile({ color, accent, ink, i }: { color: string; accent: string; ink: string; i: number }) {
  const bg = i % 4 === 0 ? accent : i % 4 === 1 ? color : i % 4 === 2 ? ink : color;
  return (
    <View style={{ width: 90, height: 90, backgroundColor: bg, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: ink }}>
      <View style={{ width: 50, height: 50, transform: [{ rotate: "45deg" }], backgroundColor: i % 2 === 0 ? color : accent, opacity: 0.85 }} />
    </View>
  );
}

export default function EspritKente({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  const rows = 16;
  const cols = 12;
  return (
    <View style={{ width: W, height: H, backgroundColor: palette.surface, overflow: "hidden" }}>
      {/* Full zellige bg */}
      <View style={{ position: "absolute", inset: 0, flexDirection: "row", flexWrap: "wrap" }}>
        {Array.from({ length: rows * cols }).map((_, i) => (
          <Tile key={i} color={palette.primary} accent={palette.accent} ink={palette.ink} i={i + Math.floor(i / cols)} />
        ))}
      </View>

      {/* Inner card */}
      <View style={{ position: "absolute", top: 200, left: 110, right: 110, bottom: 200, backgroundColor: palette.surface, borderWidth: 4, borderColor: palette.accent, padding: 40 }}>
        <View style={{ position: "absolute", inset: 14, borderWidth: 1, borderColor: palette.primary }} />
        {/* Eyebrow */}
        <Text style={{ marginTop: 18, textAlign: "center", color: palette.primary, fontSize: 18, letterSpacing: 10, fontWeight: "800" }}>{eyebrow(dateLabel, location)}</Text>
        {/* Star photo */}
        <View style={{ marginTop: 30, alignSelf: "center", width: 440, height: 440, alignItems: "center", justifyContent: "center" }}>
          <View style={{ position: "absolute", width: 440, height: 440, transform: [{ rotate: "45deg" }], backgroundColor: palette.primary }} />
          <View style={{ width: 380, height: 380, overflow: "hidden", borderWidth: 4, borderColor: palette.accent }}>
            <Image source={{ uri: coverUri }} resizeMode="cover" style={{ width: "100%", height: "100%" }} />
          </View>
        </View>
        <Text style={{ marginTop: 26, textAlign: "center", fontSize: 60, color: palette.primary, fontFamily: "serif", fontStyle: "italic" }}>{title}</Text>
        {subtitle ? <Text style={{ marginTop: 8, textAlign: "center", fontSize: 22, color: palette.text, opacity: 0.7 }}>{subtitle}</Text> : null}
        <View style={{ position: "absolute", bottom: 40, left: 40, right: 40, alignItems: "center" }}>
          <Text style={{ fontSize: 16, color: palette.text, letterSpacing: 4 }}>{locationAddress?.toUpperCase()}</Text>
          <Text style={{ marginTop: 4, fontSize: 14, color: palette.accent, letterSpacing: 6, fontWeight: "700" }}>{organizer?.toUpperCase()}</Text>
        </View>
      </View>
    </View>
  );
}