import { View, Text, Image } from "react-native";
import type { KitProps } from "@/lib/kit-types";
import { eyebrow } from "@/lib/kit-types";

const W = 1032;
const H = 650;

export default function EditorialAge({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  return (
    <View style={{ width: W, height: H, backgroundColor: palette.surface, overflow: "hidden", flexDirection: "row" }}>
      <View style={{ width: 460, overflow: "hidden", position: "relative" }}>
        <Image source={{ uri: coverUri }} resizeMode="cover" style={{ width: "100%", height: "100%" }} />
        <View style={{ position: "absolute", top: 24, left: 24, paddingHorizontal: 12, paddingVertical: 6, backgroundColor: palette.accent }}>
          <Text style={{ color: palette.surface, fontSize: 12, letterSpacing: 4, fontWeight: "800" }}>EDITION SPECIALE</Text>
        </View>
      </View>
      <View style={{ flex: 1, padding: 40, justifyContent: "space-between" }}>
        <View>
          <View style={{ flexDirection: "row", justifyContent: "space-between", borderBottomWidth: 2, borderBottomColor: palette.ink, paddingBottom: 10 }}>
            <Text style={{ fontSize: 22, fontWeight: "900", color: palette.ink, letterSpacing: 4 }}>INVORA</Text>
            <Text style={{ fontSize: 12, color: palette.text, letterSpacing: 4 }}>N°{Math.floor(Math.random() * 9 + 1)} · {dateLabel.toUpperCase()}</Text>
          </View>
          <Text style={{ marginTop: 24, fontSize: 14, color: palette.accent, letterSpacing: 6, fontWeight: "800" }}>{eyebrow(dateLabel, location)}</Text>
          <Text style={{ marginTop: 18, fontSize: 60, color: palette.ink, fontFamily: "serif", lineHeight: 60 }}>{title}</Text>
          {subtitle ? <Text style={{ marginTop: 16, fontSize: 18, color: palette.text, fontStyle: "italic" }}>{subtitle}</Text> : null}
        </View>
        <View style={{ borderTopWidth: 1, borderTopColor: palette.ink, paddingTop: 12, flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={{ fontSize: 12, color: palette.text, letterSpacing: 3 }}>{locationAddress?.toUpperCase()}</Text>
          <Text style={{ fontSize: 12, color: palette.accent, letterSpacing: 4, fontWeight: "800" }}>{organizer?.toUpperCase()}</Text>
        </View>
      </View>
    </View>
  );
}