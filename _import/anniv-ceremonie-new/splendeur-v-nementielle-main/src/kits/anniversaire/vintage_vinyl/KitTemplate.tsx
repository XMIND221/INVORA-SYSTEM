import { View, Text, Image } from "react-native";
import type { KitProps } from "@/lib/kit-types";
import { eyebrow } from "@/lib/kit-types";

const W = 1080;
const H = 1920;

export default function VintageVinyl({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  const rings = [880, 800, 720, 640];
  return (
    <View style={{ width: W, height: H, backgroundColor: palette.surface, overflow: "hidden" }}>
      {/* Top eyebrow */}
      <Text style={{ position: "absolute", top: 110, left: 0, right: 0, textAlign: "center", color: palette.primary, fontSize: 26, letterSpacing: 12, fontWeight: "700" }}>
        {eyebrow(dateLabel, location, "·")}
      </Text>

      {/* Vinyl */}
      <View style={{ position: "absolute", top: 360, left: (W - 940) / 2, width: 940, height: 940, borderRadius: 470, backgroundColor: palette.ink, alignItems: "center", justifyContent: "center" }}>
        {rings.map((r) => (
          <View key={r} style={{ position: "absolute", width: r, height: r, borderRadius: r / 2, borderWidth: 1, borderColor: palette.text, opacity: 0.15 }} />
        ))}
        {/* Label */}
        <View style={{ width: 360, height: 360, borderRadius: 180, overflow: "hidden", borderWidth: 4, borderColor: palette.primary }}>
          <Image source={{ uri: coverUri }} resizeMode="cover" style={{ width: "100%", height: "100%" }} />
        </View>
        <View style={{ position: "absolute", width: 30, height: 30, borderRadius: 15, backgroundColor: palette.surface }} />
      </View>

      {/* Title */}
      <Text style={{ position: "absolute", top: 1360, left: 60, right: 60, textAlign: "center", color: palette.primary, fontSize: 92, fontFamily: "serif", fontStyle: "italic" }}>
        {title}
      </Text>
      {subtitle ? (
        <Text style={{ position: "absolute", top: 1490, left: 80, right: 80, textAlign: "center", color: palette.text, fontSize: 30, opacity: 0.8 }}>
          « {subtitle} »
        </Text>
      ) : null}

      {/* Bottom strip */}
      <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, paddingVertical: 40, borderTopWidth: 1, borderTopColor: palette.primary, flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 60 }}>
        <Text style={{ color: palette.text, fontSize: 20, letterSpacing: 4 }}>SIDE A · {locationAddress?.toUpperCase()}</Text>
        <Text style={{ color: palette.accent, fontSize: 20, letterSpacing: 4, fontWeight: "700" }}>{organizer?.toUpperCase()}</Text>
      </View>
    </View>
  );
}