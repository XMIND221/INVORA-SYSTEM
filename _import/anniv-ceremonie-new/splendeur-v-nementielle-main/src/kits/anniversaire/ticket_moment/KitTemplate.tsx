import { View, Text, Image } from "react-native";
import type { KitProps } from "@/lib/kit-types";
import { eyebrow } from "@/lib/kit-types";

const W = 1200;
const H = 500;

export default function TicketMoment({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  return (
    <View style={{ width: W, height: H, backgroundColor: palette.surface, overflow: "hidden", flexDirection: "row" }}>
      {/* Photo strip */}
      <View style={{ width: 420, overflow: "hidden" }}>
        <Image source={{ uri: coverUri }} resizeMode="cover" style={{ width: "100%", height: "100%" }} />
        <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: 20, backgroundColor: "rgba(0,0,0,0.55)" }}>
          <Text style={{ color: palette.accent, fontSize: 12, letterSpacing: 6, fontWeight: "700" }}>ADMIT ONE</Text>
        </View>
      </View>
      {/* Body */}
      <View style={{ flex: 1, padding: 40, justifyContent: "space-between" }}>
        <View>
          <Text style={{ fontSize: 14, color: palette.primary, letterSpacing: 8, fontWeight: "800" }}>{eyebrow(dateLabel, location, "|")}</Text>
          <Text style={{ marginTop: 18, fontSize: 56, color: palette.primary, fontWeight: "900", letterSpacing: -1, textTransform: "uppercase", lineHeight: 56 }}>{title}</Text>
          {subtitle ? <Text style={{ marginTop: 12, fontSize: 22, color: palette.text, opacity: 0.7, fontStyle: "italic" }}>{subtitle}</Text> : null}
        </View>
        <View style={{ flexDirection: "row", justifyContent: "space-between", borderTopWidth: 1, borderTopColor: palette.primary, paddingTop: 16 }}>
          <Text style={{ fontSize: 14, color: palette.text, letterSpacing: 4 }}>{locationAddress?.toUpperCase()}</Text>
          <Text style={{ fontSize: 14, color: palette.accent, letterSpacing: 4, fontWeight: "700" }}>{organizer?.toUpperCase()}</Text>
        </View>
      </View>
      {/* Perforation */}
      <View style={{ width: 1, borderLeftWidth: 1, borderStyle: "dashed", borderColor: palette.primary, marginVertical: 30 }} />
      {/* Stub */}
      <View style={{ width: 180, padding: 24, backgroundColor: palette.primary, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ color: palette.accent, fontSize: 12, letterSpacing: 6, fontWeight: "800" }}>N°</Text>
        <Text style={{ color: palette.surface, fontSize: 60, fontWeight: "900", marginTop: 4 }}>01</Text>
        <Text style={{ color: palette.accent, fontSize: 11, letterSpacing: 4, marginTop: 8 }}>SOUVENIR</Text>
      </View>
    </View>
  );
}