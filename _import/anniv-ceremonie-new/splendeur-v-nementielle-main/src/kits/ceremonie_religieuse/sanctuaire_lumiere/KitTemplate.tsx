import { View, Text, Image } from "react-native";
import type { KitProps } from "@/lib/kit-types";
import { eyebrow } from "@/lib/kit-types";

const W = 1080;
const H = 1920;

export default function SanctuaireLumiere({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  const rays = Array.from({ length: 24 });
  return (
    <View style={{ width: W, height: H, backgroundColor: palette.surface, overflow: "hidden" }}>
      {/* Rays */}
      <View style={{ position: "absolute", top: 540, left: W / 2, width: 0, height: 0 }}>
        {rays.map((_, i) => (
          <View key={i} style={{ position: "absolute", width: 4, height: 1200, backgroundColor: palette.accent, opacity: 0.15, top: -1200, left: -2, transform: [{ rotate: `${(i * 360) / rays.length}deg` }, { translateY: 0 }] }} />
        ))}
      </View>

      {/* Pointed mihrab arch */}
      <View style={{ position: "absolute", top: 160, left: 200, right: 200, height: 1080, borderTopLeftRadius: 340, borderTopRightRadius: 340, overflow: "hidden", borderWidth: 3, borderColor: palette.accent, backgroundColor: palette.ink }}>
        <Image source={{ uri: coverUri }} resizeMode="cover" style={{ width: "100%", height: "100%", opacity: 0.85 }} />
        {/* keystone */}
        <View style={{ position: "absolute", top: -40, left: "50%", marginLeft: -40, width: 80, height: 80, transform: [{ rotate: "45deg" }], backgroundColor: palette.accent }} />
      </View>

      {/* Eyebrow */}
      <Text style={{ position: "absolute", top: 1320, left: 0, right: 0, textAlign: "center", color: palette.primary, fontSize: 26, letterSpacing: 12, fontWeight: "700" }}>
        {eyebrow(dateLabel, location)}
      </Text>

      {/* Title */}
      <Text style={{ position: "absolute", top: 1400, left: 80, right: 80, textAlign: "center", color: palette.primary, fontSize: 84, fontFamily: "serif", fontStyle: "italic" }}>
        {title}
      </Text>
      {subtitle ? (
        <Text style={{ position: "absolute", top: 1550, left: 100, right: 100, textAlign: "center", color: palette.text, fontSize: 30, opacity: 0.75 }}>{subtitle}</Text>
      ) : null}

      <View style={{ position: "absolute", bottom: 160, left: 0, right: 0, alignItems: "center" }}>
        <View style={{ width: 80, height: 1, backgroundColor: palette.accent, marginBottom: 14 }} />
        <Text style={{ fontSize: 22, color: palette.text, letterSpacing: 4 }}>{locationAddress?.toUpperCase()}</Text>
      </View>
      <Text style={{ position: "absolute", bottom: 100, left: 0, right: 0, textAlign: "center", fontSize: 18, color: palette.primary, letterSpacing: 6, fontWeight: "700" }}>{organizer?.toUpperCase()}</Text>
    </View>
  );
}