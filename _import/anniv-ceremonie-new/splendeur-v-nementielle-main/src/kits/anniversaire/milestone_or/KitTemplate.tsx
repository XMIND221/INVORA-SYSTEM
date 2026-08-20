import { View, Text, Image } from "react-native";
import type { KitProps } from "@/lib/kit-types";
import { eyebrow } from "@/lib/kit-types";

const W = 1080;
const H = 1920;

function ageFromTitle(t: string) {
  const m = t.match(/(\d{1,3})/);
  return m ? m[1] : "XX";
}

export default function MilestoneOr({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  const age = ageFromTitle(title);
  return (
    <View style={{ width: W, height: H, backgroundColor: palette.surface, overflow: "hidden" }}>
      {/* Top frame */}
      <View style={{ position: "absolute", top: 60, left: 60, right: 60, bottom: 60, borderWidth: 2, borderColor: palette.primary }} />
      <View style={{ position: "absolute", top: 80, left: 80, right: 80, bottom: 80, borderWidth: 1, borderColor: palette.primary, opacity: 0.6 }} />

      {/* Arch photo */}
      <View style={{ position: "absolute", top: 180, left: 180, right: 180, height: 1100, borderTopLeftRadius: 360, borderTopRightRadius: 360, overflow: "hidden", backgroundColor: palette.ink }}>
        <Image source={{ uri: coverUri }} resizeMode="cover" style={{ width: "100%", height: "100%", opacity: 0.92 }} />
        <View style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.18)" }} />
      </View>

      {/* Giant age numeral */}
      <Text style={{ position: "absolute", top: 760, left: 0, right: 0, textAlign: "center", fontSize: 520, fontFamily: "serif", color: palette.primary, fontWeight: "300", letterSpacing: -20 }}>
        {age}
      </Text>

      {/* Eyebrow */}
      <Text style={{ position: "absolute", top: 1340, left: 0, right: 0, textAlign: "center", fontSize: 26, letterSpacing: 8, color: palette.primary, fontWeight: "600" }}>
        {eyebrow(dateLabel, location)}
      </Text>

      {/* Title */}
      <Text style={{ position: "absolute", top: 1400, left: 80, right: 80, textAlign: "center", fontSize: 82, fontFamily: "serif", color: palette.text, fontStyle: "italic" }}>
        {title}
      </Text>

      {subtitle ? (
        <Text style={{ position: "absolute", top: 1540, left: 120, right: 120, textAlign: "center", fontSize: 32, color: palette.text, opacity: 0.7, fontFamily: "serif" }}>
          {subtitle}
        </Text>
      ) : null}

      {/* Address */}
      <View style={{ position: "absolute", bottom: 200, left: 0, right: 0, alignItems: "center" }}>
        <View style={{ width: 80, height: 1, backgroundColor: palette.primary, marginBottom: 24 }} />
        <Text style={{ fontSize: 24, color: palette.text, letterSpacing: 4 }}>{locationAddress?.toUpperCase()}</Text>
      </View>

      {/* Organizer */}
      <Text style={{ position: "absolute", bottom: 120, left: 0, right: 0, textAlign: "center", fontSize: 20, color: palette.primary, letterSpacing: 6 }}>
        {organizer?.toUpperCase()}
      </Text>
    </View>
  );
}