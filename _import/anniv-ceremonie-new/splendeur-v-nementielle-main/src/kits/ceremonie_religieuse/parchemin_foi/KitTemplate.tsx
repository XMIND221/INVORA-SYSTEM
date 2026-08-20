import { View, Text, Image } from "react-native";
import type { KitProps } from "@/lib/kit-types";
import { eyebrow } from "@/lib/kit-types";

const W = 1080;
const H = 1440;

export default function ParcheminFoi({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  return (
    <View style={{ width: W, height: H, backgroundColor: palette.surface, overflow: "hidden" }}>
      {/* Burnt edges */}
      <View style={{ position: "absolute", inset: 0, borderWidth: 14, borderColor: palette.surface }} />
      <View style={{ position: "absolute", top: 40, left: 40, right: 40, bottom: 40, borderWidth: 1, borderColor: palette.primary, opacity: 0.4 }} />
      <View style={{ position: "absolute", top: 60, left: 60, right: 60, bottom: 60, borderWidth: 1, borderColor: palette.accent, opacity: 0.6 }} />

      {/* Top illumination band */}
      <View style={{ position: "absolute", top: 100, left: 100, right: 100, height: 60, flexDirection: "row", justifyContent: "center", alignItems: "center" }}>
        {Array.from({ length: 9 }).map((_, i) => (
          <View key={i} style={{ width: 18, height: 18, transform: [{ rotate: "45deg" }], borderWidth: 1, borderColor: palette.primary, marginHorizontal: 10, backgroundColor: i === 4 ? palette.accent : "transparent" }} />
        ))}
      </View>

      {/* Photo enluminée */}
      <View style={{ position: "absolute", top: 220, left: 180, right: 180, height: 560, borderWidth: 8, borderColor: palette.accent, padding: 6, backgroundColor: palette.primary }}>
        <Image source={{ uri: coverUri }} resizeMode="cover" style={{ width: "100%", height: "100%" }} />
      </View>

      {/* Calligraphy title */}
      <Text style={{ position: "absolute", top: 840, left: 60, right: 60, textAlign: "center", fontSize: 72, color: palette.primary, fontFamily: "serif", fontStyle: "italic" }}>{title}</Text>
      {subtitle ? <Text style={{ position: "absolute", top: 970, left: 100, right: 100, textAlign: "center", fontSize: 26, color: palette.text, fontStyle: "italic" }}>{subtitle}</Text> : null}

      <Text style={{ position: "absolute", top: 1080, left: 0, right: 0, textAlign: "center", fontSize: 20, color: palette.accent, letterSpacing: 10, fontWeight: "700" }}>{eyebrow(dateLabel, location)}</Text>

      <View style={{ position: "absolute", bottom: 120, left: 0, right: 0, alignItems: "center" }}>
        <View style={{ width: 100, height: 1, backgroundColor: palette.primary, opacity: 0.5, marginBottom: 14 }} />
        <Text style={{ fontSize: 18, color: palette.text, letterSpacing: 4 }}>{locationAddress?.toUpperCase()}</Text>
        <Text style={{ marginTop: 6, fontSize: 16, color: palette.primary, letterSpacing: 6, fontWeight: "700" }}>{organizer?.toUpperCase()}</Text>
      </View>
    </View>
  );
}