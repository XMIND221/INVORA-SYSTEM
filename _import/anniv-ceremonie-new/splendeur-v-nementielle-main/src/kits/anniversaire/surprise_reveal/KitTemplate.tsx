import { View, Text, Image } from "react-native";
import type { KitProps } from "@/lib/kit-types";
import { eyebrow } from "@/lib/kit-types";

const W = 1032;
const H = 650;

export default function SurpriseReveal({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  return (
    <View style={{ width: W, height: H, backgroundColor: palette.surface, overflow: "hidden", flexDirection: "row" }}>
      {/* Left medallion */}
      <View style={{ width: 360, alignItems: "center", justifyContent: "center", backgroundColor: palette.ink }}>
        <View style={{ width: 280, height: 280, borderRadius: 140, overflow: "hidden", borderWidth: 6, borderColor: palette.accent }}>
          <Image source={{ uri: coverUri }} resizeMode="cover" style={{ width: "100%", height: "100%" }} />
        </View>
        <Text style={{ marginTop: 18, fontSize: 14, letterSpacing: 8, color: palette.accent, fontWeight: "700" }}>VIP · SECRET</Text>
      </View>
      {/* Perforation */}
      <View style={{ width: 2, backgroundColor: palette.surface, marginVertical: 30 }}>
        {Array.from({ length: 20 }).map((_, i) => (
          <View key={i} style={{ width: 2, height: 12, marginBottom: 16, backgroundColor: palette.accent, opacity: 0.4 }} />
        ))}
      </View>
      {/* Right content */}
      <View style={{ flex: 1, padding: 50, justifyContent: "space-between" }}>
        <View>
          <Text style={{ fontSize: 16, color: palette.accent, letterSpacing: 8, fontWeight: "700" }}>{eyebrow(dateLabel, location)}</Text>
          <Text style={{ marginTop: 24, fontSize: 52, fontFamily: "serif", fontStyle: "italic", color: palette.text }}>{title}</Text>
          {subtitle ? <Text style={{ marginTop: 12, fontSize: 22, color: palette.text, opacity: 0.75 }}>{subtitle}</Text> : null}
        </View>
        <View>
          <View style={{ height: 1, backgroundColor: palette.accent, opacity: 0.4, marginBottom: 16 }} />
          <Text style={{ fontSize: 14, color: palette.text, letterSpacing: 4 }}>{locationAddress?.toUpperCase()}</Text>
          <Text style={{ marginTop: 4, fontSize: 14, color: palette.accent, letterSpacing: 6, fontWeight: "700" }}>{organizer?.toUpperCase()}</Text>
        </View>
      </View>
    </View>
  );
}