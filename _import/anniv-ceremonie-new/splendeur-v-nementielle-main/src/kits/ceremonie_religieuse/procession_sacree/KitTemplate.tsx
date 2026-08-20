import { View, Text, Image } from "react-native";
import type { KitProps } from "@/lib/kit-types";
import { eyebrow } from "@/lib/kit-types";

const W = 1080;
const H = 1920;

export default function ProcessionSacree({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  return (
    <View style={{ width: W, height: H, backgroundColor: palette.surface, overflow: "hidden" }}>
      <Image source={{ uri: coverUri }} resizeMode="cover" style={{ position: "absolute", inset: 0, opacity: 0.85 }} />
      <View style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.35)" }} />
      {/* Vertical gold band */}
      <View style={{ position: "absolute", top: 0, bottom: 0, left: 80, width: 6, backgroundColor: palette.accent }} />
      <View style={{ position: "absolute", top: 0, bottom: 0, right: 80, width: 6, backgroundColor: palette.accent }} />

      {/* Top label */}
      <View style={{ position: "absolute", top: 140, left: 120, right: 120 }}>
        <Text style={{ fontSize: 22, letterSpacing: 12, color: palette.accent, fontWeight: "700" }}>{eyebrow(dateLabel, location, "·")}</Text>
      </View>

      {/* Vertical sacred phrase */}
      <View style={{ position: "absolute", top: 240, left: 30, transform: [{ rotate: "-90deg" }], width: 600 }}>
        <Text style={{ color: palette.accent, fontSize: 18, letterSpacing: 8, opacity: 0.7 }}>BISMILLAHI · AU NOM DU TRÈS HAUT</Text>
      </View>

      {/* Bottom block */}
      <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, paddingHorizontal: 120, paddingTop: 60, paddingBottom: 110, backgroundColor: "rgba(0,0,0,0.55)" }}>
        <Text style={{ color: palette.text, fontSize: 96, fontFamily: "serif", fontStyle: "italic", lineHeight: 100 }}>{title}</Text>
        {subtitle ? <Text style={{ marginTop: 16, color: palette.accent, fontSize: 30, fontStyle: "italic" }}>{subtitle}</Text> : null}
        <View style={{ marginTop: 30, flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={{ color: palette.text, fontSize: 20, letterSpacing: 4 }}>{locationAddress?.toUpperCase()}</Text>
          <Text style={{ color: palette.accent, fontSize: 20, letterSpacing: 4, fontWeight: "700" }}>{organizer?.toUpperCase()}</Text>
        </View>
      </View>
    </View>
  );
}