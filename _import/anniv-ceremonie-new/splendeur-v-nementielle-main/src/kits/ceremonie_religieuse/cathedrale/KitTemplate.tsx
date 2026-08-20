import { View, Text, Image } from "react-native";
import type { KitProps } from "@/lib/kit-types";
import { eyebrow } from "@/lib/kit-types";

const W = 1080;
const H = 1920;

export default function Cathedrale({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  return (
    <View style={{ width: W, height: H, backgroundColor: palette.surface, overflow: "hidden" }}>
      <Text style={{ position: "absolute", top: 100, left: 0, right: 0, textAlign: "center", color: palette.accent, fontSize: 22, letterSpacing: 14, fontWeight: "700" }}>{eyebrow(dateLabel, location)}</Text>

      {/* Triptych */}
      <View style={{ position: "absolute", top: 200, left: 60, right: 60, height: 1200, flexDirection: "row", gap: 12 }}>
        <View style={{ flex: 1, borderTopLeftRadius: 200, borderTopRightRadius: 200, overflow: "hidden", borderWidth: 2, borderColor: palette.accent, backgroundColor: palette.primary }}>
          <Image source={{ uri: coverUri }} resizeMode="cover" style={{ width: "100%", height: "100%", opacity: 0.55 }} />
        </View>
        <View style={{ flex: 1.6, borderTopLeftRadius: 260, borderTopRightRadius: 260, overflow: "hidden", borderWidth: 3, borderColor: palette.accent, backgroundColor: palette.ink }}>
          <Image source={{ uri: coverUri }} resizeMode="cover" style={{ width: "100%", height: "100%" }} />
        </View>
        <View style={{ flex: 1, borderTopLeftRadius: 200, borderTopRightRadius: 200, overflow: "hidden", borderWidth: 2, borderColor: palette.accent, backgroundColor: palette.primary }}>
          <Image source={{ uri: coverUri }} resizeMode="cover" style={{ width: "100%", height: "100%", opacity: 0.55 }} />
        </View>
      </View>

      {/* Columns base */}
      <View style={{ position: "absolute", top: 1420, left: 60, right: 60, height: 14, backgroundColor: palette.accent }} />

      <Text style={{ position: "absolute", top: 1480, left: 80, right: 80, textAlign: "center", color: palette.text, fontSize: 88, fontFamily: "serif", fontStyle: "italic" }}>{title}</Text>
      {subtitle ? <Text style={{ position: "absolute", top: 1620, left: 100, right: 100, textAlign: "center", color: palette.accent, fontSize: 26, fontStyle: "italic" }}>{subtitle}</Text> : null}

      <View style={{ position: "absolute", bottom: 110, left: 0, right: 0, alignItems: "center" }}>
        <Text style={{ color: palette.text, fontSize: 20, letterSpacing: 4 }}>{locationAddress?.toUpperCase()}</Text>
        <Text style={{ marginTop: 6, color: palette.accent, fontSize: 18, letterSpacing: 6, fontWeight: "700" }}>{organizer?.toUpperCase()}</Text>
      </View>
    </View>
  );
}