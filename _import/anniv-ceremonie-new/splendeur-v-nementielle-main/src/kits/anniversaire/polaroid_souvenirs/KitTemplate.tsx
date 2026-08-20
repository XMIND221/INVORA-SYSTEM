import { View, Text, Image } from "react-native";
import type { KitProps } from "@/lib/kit-types";
import { eyebrow } from "@/lib/kit-types";

const W = 1080;
const H = 1440;

export default function PolaroidSouvenirs({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  return (
    <View style={{ width: W, height: H, backgroundColor: palette.surface, overflow: "hidden" }}>
      {/* Background tilted polaroid frames (decor) */}
      <View style={{ position: "absolute", top: 140, left: 60, width: 360, height: 440, backgroundColor: palette.text, transform: [{ rotate: "-8deg" }] }}>
        <View style={{ flex: 1, margin: 18, backgroundColor: palette.accent, opacity: 0.5 }} />
      </View>
      <View style={{ position: "absolute", top: 180, right: 60, width: 360, height: 440, backgroundColor: palette.text, transform: [{ rotate: "9deg" }] }}>
        <View style={{ flex: 1, margin: 18, backgroundColor: palette.primary, opacity: 0.4 }} />
      </View>

      {/* Central polaroid */}
      <View style={{ position: "absolute", top: 220, left: (W - 560) / 2, width: 560, height: 700, backgroundColor: "#FFFFFF", padding: 36, paddingBottom: 96, shadowColor: "#000", shadowOpacity: 0.2, shadowRadius: 30 }}>
        <Image source={{ uri: coverUri }} resizeMode="cover" style={{ width: "100%", height: "100%" }} />
      </View>
      <Text style={{ position: "absolute", top: 870, left: 0, right: 0, textAlign: "center", fontSize: 24, color: palette.text, fontStyle: "italic" }}>
        « {subtitle} »
      </Text>

      {/* Eyebrow */}
      <Text style={{ position: "absolute", top: 980, left: 0, right: 0, textAlign: "center", fontSize: 22, color: palette.accent, letterSpacing: 8, fontWeight: "700" }}>
        {eyebrow(dateLabel, location)}
      </Text>

      {/* Title */}
      <Text style={{ position: "absolute", top: 1030, left: 80, right: 80, textAlign: "center", fontSize: 72, color: palette.text, fontFamily: "serif", fontStyle: "italic" }}>
        {title}
      </Text>

      {/* Footer */}
      <View style={{ position: "absolute", bottom: 80, left: 80, right: 80, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text style={{ fontSize: 18, color: palette.text, letterSpacing: 3 }}>{locationAddress?.toUpperCase()}</Text>
        <Text style={{ fontSize: 18, color: palette.accent, letterSpacing: 3, fontWeight: "700" }}>{organizer?.toUpperCase()}</Text>
      </View>
    </View>
  );
}