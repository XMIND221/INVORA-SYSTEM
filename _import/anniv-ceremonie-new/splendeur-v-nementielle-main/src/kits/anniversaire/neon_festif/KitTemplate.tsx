import { View, Text, Image } from "react-native";
import type { KitProps } from "@/lib/kit-types";
import { eyebrow } from "@/lib/kit-types";

const W = 1080;
const H = 1920;

export default function NeonFestif({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  return (
    <View style={{ width: W, height: H, backgroundColor: palette.surface, overflow: "hidden" }}>
      <Image source={{ uri: coverUri }} resizeMode="cover" style={{ position: "absolute", inset: 0, opacity: 0.7 }} />
      <View style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.35)" }} />

      {/* Neon halos */}
      <View style={{ position: "absolute", top: -200, right: -200, width: 700, height: 700, borderRadius: 350, backgroundColor: palette.primary, opacity: 0.35 }} />
      <View style={{ position: "absolute", bottom: -180, left: -180, width: 600, height: 600, borderRadius: 300, backgroundColor: palette.accent, opacity: 0.28 }} />

      {/* Eyebrow */}
      <Text style={{ position: "absolute", top: 140, left: 80, right: 80, fontSize: 28, color: palette.accent, letterSpacing: 10, fontWeight: "700" }}>
        {eyebrow(dateLabel, location, "|")}
      </Text>

      {/* Title huge */}
      <Text style={{ position: "absolute", top: 1050, left: 60, right: 60, fontSize: 160, color: palette.text, fontWeight: "900", letterSpacing: -4, lineHeight: 150, textTransform: "uppercase" }}>
        {title}
      </Text>

      {subtitle ? (
        <Text style={{ position: "absolute", top: 1500, left: 80, right: 80, fontSize: 44, color: palette.primary, fontWeight: "700", fontStyle: "italic" }}>
          {subtitle}
        </Text>
      ) : null}

      {/* Footer band */}
      <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, paddingVertical: 36, paddingHorizontal: 60, backgroundColor: palette.ink, borderTopWidth: 2, borderTopColor: palette.primary, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text style={{ color: palette.text, fontSize: 22, letterSpacing: 3 }}>{locationAddress?.toUpperCase()}</Text>
        <Text style={{ color: palette.accent, fontSize: 22, letterSpacing: 3, fontWeight: "700" }}>{organizer?.toUpperCase()}</Text>
      </View>
    </View>
  );
}