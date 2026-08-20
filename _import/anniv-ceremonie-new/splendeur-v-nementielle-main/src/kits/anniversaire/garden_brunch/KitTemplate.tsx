import { View, Text, Image } from "react-native";
import type { KitProps } from "@/lib/kit-types";
import { eyebrow } from "@/lib/kit-types";

const W = 1080;
const H = 1440;

function Leaf({ color, style }: { color: string; style?: any }) {
  return <View style={[{ width: 24, height: 80, borderRadius: 12, backgroundColor: color, opacity: 0.7 }, style]} />;
}

export default function GardenBrunch({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  return (
    <View style={{ width: W, height: H, backgroundColor: palette.surface, overflow: "hidden" }}>
      {/* Botanical frame */}
      <View style={{ position: "absolute", top: 60, left: 60, right: 60, bottom: 60, borderWidth: 1, borderColor: palette.primary, opacity: 0.4 }} />

      {/* Side leaves */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Leaf key={`l${i}`} color={palette.primary} style={{ position: "absolute", left: 100 + (i % 2) * 30, top: 140 + i * 110, transform: [{ rotate: `${-30 + i * 12}deg` }] }} />
      ))}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Leaf key={`r${i}`} color={palette.primary} style={{ position: "absolute", right: 100 + (i % 2) * 30, top: 160 + i * 110, transform: [{ rotate: `${30 - i * 12}deg` }] }} />
      ))}

      {/* Eyebrow top */}
      <Text style={{ position: "absolute", top: 130, left: 0, right: 0, textAlign: "center", fontSize: 22, color: palette.primary, letterSpacing: 10, fontWeight: "600" }}>
        {eyebrow(dateLabel, location)}
      </Text>

      {/* Oval photo */}
      <View style={{ position: "absolute", top: 220, left: (W - 540) / 2, width: 540, height: 700, borderRadius: 270, overflow: "hidden", borderWidth: 6, borderColor: palette.accent }}>
        <Image source={{ uri: coverUri }} resizeMode="cover" style={{ width: "100%", height: "100%" }} />
      </View>

      {/* Title */}
      <Text style={{ position: "absolute", top: 980, left: 80, right: 80, textAlign: "center", fontSize: 84, color: palette.text, fontFamily: "serif", fontStyle: "italic" }}>
        {title}
      </Text>

      {subtitle ? (
        <Text style={{ position: "absolute", top: 1130, left: 100, right: 100, textAlign: "center", fontSize: 28, color: palette.text, opacity: 0.7 }}>
          {subtitle}
        </Text>
      ) : null}

      <View style={{ position: "absolute", bottom: 120, left: 0, right: 0, alignItems: "center" }}>
        <View style={{ width: 60, height: 1, backgroundColor: palette.primary, marginBottom: 16 }} />
        <Text style={{ fontSize: 18, color: palette.text, letterSpacing: 4 }}>{locationAddress?.toUpperCase()}</Text>
        <Text style={{ fontSize: 16, color: palette.primary, letterSpacing: 6, marginTop: 6 }}>{organizer?.toUpperCase()}</Text>
      </View>
    </View>
  );
}