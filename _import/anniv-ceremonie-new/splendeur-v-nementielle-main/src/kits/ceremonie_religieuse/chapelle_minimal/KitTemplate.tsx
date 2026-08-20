import { View, Text, Image } from "react-native";
import type { KitProps } from "@/lib/kit-types";
import { eyebrow } from "@/lib/kit-types";

const W = 1080;
const H = 1440;

function Octagon({ size, children, border, bg }: { size: number; children?: any; border: string; bg: string }) {
  // approximate octagon using two rotated squares clipped via overflow
  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <View style={{ position: "absolute", width: size, height: size, backgroundColor: bg, transform: [{ rotate: "45deg" }], borderWidth: 1, borderColor: border }} />
      <View style={{ position: "absolute", width: size, height: size, backgroundColor: bg, borderWidth: 1, borderColor: border }} />
      <View style={{ width: size * 0.75, height: size * 0.75, overflow: "hidden", borderRadius: 8 }}>{children}</View>
    </View>
  );
}

export default function ChapelleMinimal({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  return (
    <View style={{ width: W, height: H, backgroundColor: palette.surface, overflow: "hidden", alignItems: "center" }}>
      {/* Hairline border */}
      <View style={{ position: "absolute", top: 80, left: 80, right: 80, bottom: 80, borderWidth: 1, borderColor: palette.primary }} />

      <Text style={{ marginTop: 160, fontSize: 18, color: palette.accent, letterSpacing: 14, fontWeight: "700" }}>{eyebrow(dateLabel, location)}</Text>
      <View style={{ width: 2, height: 60, backgroundColor: palette.primary, marginTop: 30 }} />

      <View style={{ marginTop: 60 }}>
        <Octagon size={520} border={palette.primary} bg={palette.surface}>
          <Image source={{ uri: coverUri }} resizeMode="cover" style={{ width: "100%", height: "100%" }} />
        </Octagon>
      </View>

      <Text style={{ marginTop: 60, fontSize: 76, color: palette.primary, fontFamily: "serif", fontStyle: "italic", textAlign: "center", paddingHorizontal: 80 }}>{title}</Text>
      {subtitle ? <Text style={{ marginTop: 14, fontSize: 24, color: palette.text, opacity: 0.7, letterSpacing: 4 }}>{subtitle?.toUpperCase()}</Text> : null}

      <View style={{ position: "absolute", bottom: 130, alignItems: "center" }}>
        <Text style={{ fontSize: 18, color: palette.text, letterSpacing: 4 }}>{locationAddress?.toUpperCase()}</Text>
        <Text style={{ marginTop: 6, fontSize: 16, color: palette.accent, letterSpacing: 6, fontWeight: "700" }}>{organizer?.toUpperCase()}</Text>
      </View>
    </View>
  );
}