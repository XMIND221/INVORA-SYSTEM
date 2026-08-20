import { View, Text, Image } from "react-native";
import type { KitProps } from "@/lib/kit-types";
import { eyebrow } from "@/lib/kit-types";

const W = 1080;
const H = 1920;

export default function DiscoSphere({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  // Build a grid of small facets behind the sphere
  const facets: { x: number; y: number; key: string }[] = [];
  for (let r = 0; r < 14; r++) for (let c = 0; c < 14; c++) facets.push({ x: c, y: r, key: `${r}-${c}` });

  return (
    <View style={{ width: W, height: H, backgroundColor: palette.surface, overflow: "hidden" }}>
      {/* Backdrop band */}
      <View style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1300, backgroundColor: palette.ink }} />

      {/* Sphere facet grid */}
      <View style={{ position: "absolute", top: 260, left: (W - 760) / 2, width: 760, height: 760, borderRadius: 380, overflow: "hidden", backgroundColor: palette.primary }}>
        {facets.map((f) => (
          <View
            key={f.key}
            style={{ position: "absolute", left: f.x * 56, top: f.y * 56, width: 54, height: 54, backgroundColor: palette.primary, borderWidth: 1, borderColor: palette.ink, opacity: 0.85 + ((f.x + f.y) % 3) * 0.05 }}
          />
        ))}
        {/* Photo inset circle */}
        <View style={{ position: "absolute", top: 130, left: 130, width: 500, height: 500, borderRadius: 250, overflow: "hidden", borderWidth: 6, borderColor: palette.accent }}>
          <Image source={{ uri: coverUri }} resizeMode="cover" style={{ width: "100%", height: "100%" }} />
        </View>
      </View>

      {/* Glow */}
      <View style={{ position: "absolute", top: 980, left: (W - 900) / 2, width: 900, height: 200, borderRadius: 100, backgroundColor: palette.accent, opacity: 0.25 }} />

      <Text style={{ position: "absolute", top: 1200, left: 0, right: 0, textAlign: "center", fontSize: 28, color: palette.accent, letterSpacing: 12, fontWeight: "700" }}>
        {eyebrow(dateLabel, location, "|")}
      </Text>
      <Text style={{ position: "absolute", top: 1280, left: 60, right: 60, textAlign: "center", fontSize: 110, color: palette.primary, fontWeight: "900", letterSpacing: -2, textTransform: "uppercase" }}>
        {title}
      </Text>
      {subtitle ? (
        <Text style={{ position: "absolute", top: 1480, left: 80, right: 80, textAlign: "center", fontSize: 34, color: palette.primary, opacity: 0.75, fontStyle: "italic" }}>
          {subtitle}
        </Text>
      ) : null}

      <View style={{ position: "absolute", bottom: 100, left: 80, right: 80, flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={{ color: palette.primary, fontSize: 22, letterSpacing: 4 }}>{locationAddress?.toUpperCase()}</Text>
        <Text style={{ color: palette.accent, fontSize: 22, letterSpacing: 4, fontWeight: "700" }}>{organizer?.toUpperCase()}</Text>
      </View>
    </View>
  );
}