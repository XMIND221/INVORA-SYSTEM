import { View, Text, Image } from "react-native";
import type { KitProps } from "@/lib/kit-types";
import { eyebrow } from "@/lib/kit-types";

const W = 1080;
const H = 1440;

export default function VeilleePriere({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  return (
    <View style={{ width: W, height: H, backgroundColor: palette.surface, overflow: "hidden", flexDirection: "row" }}>
      {/* Left spine */}
      <View style={{ width: 140, backgroundColor: palette.ink, borderRightWidth: 2, borderRightColor: palette.accent, alignItems: "center", paddingTop: 80 }}>
        <Text style={{ color: palette.accent, fontSize: 20, letterSpacing: 14, fontWeight: "800", transform: [{ rotate: "-90deg" }], width: 1000, textAlign: "center", marginTop: 400 }}>
          {organizer?.toUpperCase()} · VEILLÉE
        </Text>
      </View>

      <View style={{ flex: 1, padding: 60 }}>
        {/* Lantern */}
        <View style={{ alignSelf: "center", marginTop: 20, width: 200, height: 280, alignItems: "center" }}>
          <View style={{ width: 60, height: 30, borderWidth: 2, borderColor: palette.accent }} />
          <View style={{ marginTop: 4, width: 180, height: 200, borderWidth: 2, borderColor: palette.accent, alignItems: "center", justifyContent: "center" }}>
            <View style={{ width: 14, height: 60, backgroundColor: palette.accent, borderRadius: 7, opacity: 0.95 }} />
            <View style={{ position: "absolute", width: 80, height: 80, borderRadius: 40, backgroundColor: palette.accent, opacity: 0.18 }} />
          </View>
          <View style={{ marginTop: 6, width: 100, height: 16, borderWidth: 2, borderColor: palette.accent }} />
        </View>

        <Text style={{ marginTop: 20, textAlign: "center", color: palette.accent, fontSize: 18, letterSpacing: 12, fontWeight: "800" }}>{eyebrow(dateLabel, location)}</Text>

        {/* Cartouche photo */}
        <View style={{ marginTop: 30, height: 380, borderWidth: 4, borderColor: palette.accent, padding: 6 }}>
          <Image source={{ uri: coverUri }} resizeMode="cover" style={{ width: "100%", height: "100%" }} />
        </View>

        <Text style={{ marginTop: 28, textAlign: "center", color: palette.text, fontSize: 60, fontFamily: "serif", fontStyle: "italic" }}>{title}</Text>
        {subtitle ? <Text style={{ marginTop: 8, textAlign: "center", color: palette.accent, fontSize: 22, fontStyle: "italic" }}>{subtitle}</Text> : null}

        <View style={{ position: "absolute", bottom: 60, left: 60, right: 60, alignItems: "center" }}>
          <Text style={{ fontSize: 16, color: palette.text, letterSpacing: 4 }}>{locationAddress?.toUpperCase()}</Text>
        </View>
      </View>
    </View>
  );
}