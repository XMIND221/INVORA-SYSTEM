import { View, Text, Image } from "react-native";
import type { KitProps } from "@/lib/kit-types";
import { eyebrow } from "@/lib/kit-types";

const W = 1080;
const H = 1920;

function KenteBand({ color, accent, ink }: { color: string; accent: string; ink: string }) {
  return (
    <View style={{ flex: 1 }}>
      {Array.from({ length: 24 }).map((_, i) => (
        <View key={i} style={{ height: H / 24, backgroundColor: i % 3 === 0 ? color : i % 3 === 1 ? accent : ink, borderBottomWidth: 2, borderColor: ink }} />
      ))}
    </View>
  );
}

export default function AfroCelebration({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  return (
    <View style={{ width: W, height: H, backgroundColor: palette.surface, overflow: "hidden", flexDirection: "row" }}>
      <View style={{ width: 100 }}><KenteBand color={palette.primary} accent={palette.accent} ink={palette.ink} /></View>
      <View style={{ flex: 1 }}>
        {/* Photo top */}
        <View style={{ height: 1080, margin: 40, marginBottom: 0, borderWidth: 8, borderColor: palette.primary, overflow: "hidden" }}>
          <Image source={{ uri: coverUri }} resizeMode="cover" style={{ width: "100%", height: "100%" }} />
        </View>
        {/* Inner banner */}
        <View style={{ marginHorizontal: 40, marginTop: -60, backgroundColor: palette.accent, paddingVertical: 14, alignItems: "center", borderWidth: 4, borderColor: palette.ink }}>
          <Text style={{ fontSize: 24, letterSpacing: 10, fontWeight: "800", color: palette.ink }}>{eyebrow(dateLabel, location)}</Text>
        </View>
        <Text style={{ marginTop: 60, marginHorizontal: 40, textAlign: "center", fontSize: 96, fontWeight: "900", color: palette.primary, textTransform: "uppercase", letterSpacing: -2, lineHeight: 100 }}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={{ marginTop: 30, marginHorizontal: 60, textAlign: "center", fontSize: 32, color: palette.text, fontStyle: "italic" }}>{subtitle}</Text>
        ) : null}
        <View style={{ position: "absolute", bottom: 80, left: 60, right: 60, alignItems: "center" }}>
          <Text style={{ fontSize: 22, color: palette.text, letterSpacing: 4 }}>{locationAddress?.toUpperCase()}</Text>
          <Text style={{ fontSize: 20, color: palette.primary, letterSpacing: 6, marginTop: 8, fontWeight: "700" }}>{organizer?.toUpperCase()}</Text>
        </View>
      </View>
      <View style={{ width: 100 }}><KenteBand color={palette.primary} accent={palette.accent} ink={palette.ink} /></View>
    </View>
  );
}