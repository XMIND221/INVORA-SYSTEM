import { View, Text, Image } from "react-native";
import type { KitProps } from "@/lib/kit-types";
import { eyebrow } from "@/lib/kit-types";

const W = 1080;
const H = 1920;

export default function FetePatronale({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  return (
    <View style={{ width: W, height: H, backgroundColor: palette.surface, overflow: "hidden" }}>
      {/* Top photo */}
      <View style={{ height: 980, overflow: "hidden" }}>
        <Image source={{ uri: coverUri }} resizeMode="cover" style={{ width: "100%", height: "100%", opacity: 0.95 }} />
        <View style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.15)" }} />
      </View>

      {/* Ribbon banner */}
      <View style={{ position: "absolute", top: 880, left: 0, right: 0, alignItems: "center" }}>
        <View style={{ width: 760, paddingVertical: 24, backgroundColor: palette.primary, borderWidth: 4, borderColor: palette.accent, alignItems: "center" }}>
          <Text style={{ color: palette.accent, fontSize: 22, letterSpacing: 14, fontWeight: "800" }}>{eyebrow(dateLabel, location)}</Text>
        </View>
        {/* Ribbon tails */}
        <View style={{ flexDirection: "row", marginTop: -2 }}>
          <View style={{ width: 60, height: 30, backgroundColor: palette.primary, transform: [{ skewX: "20deg" }] }} />
          <View style={{ width: 640 }} />
          <View style={{ width: 60, height: 30, backgroundColor: palette.primary, transform: [{ skewX: "-20deg" }] }} />
        </View>
      </View>

      {/* Body */}
      <View style={{ position: "absolute", top: 1100, left: 60, right: 60, alignItems: "center" }}>
        <Text style={{ fontSize: 100, color: palette.accent, fontFamily: "serif", textAlign: "center", lineHeight: 100, fontStyle: "italic" }}>{title}</Text>
        {subtitle ? <Text style={{ marginTop: 24, fontSize: 32, color: palette.text, textAlign: "center", opacity: 0.85, fontStyle: "italic" }}>{subtitle}</Text> : null}

        {/* Postcard band */}
        <View style={{ marginTop: 80, padding: 30, borderWidth: 1, borderColor: palette.accent, width: "100%" }}>
          <Text style={{ color: palette.accent, fontSize: 14, letterSpacing: 6, fontWeight: "700" }}>LIEU</Text>
          <Text style={{ marginTop: 4, color: palette.text, fontSize: 22, letterSpacing: 2 }}>{locationAddress}</Text>
          <View style={{ marginTop: 14, height: 1, backgroundColor: palette.accent, opacity: 0.4 }} />
          <Text style={{ marginTop: 14, color: palette.accent, fontSize: 14, letterSpacing: 6, fontWeight: "700" }}>ORGANISATEUR</Text>
          <Text style={{ marginTop: 4, color: palette.text, fontSize: 22 }}>{organizer}</Text>
        </View>
      </View>
    </View>
  );
}