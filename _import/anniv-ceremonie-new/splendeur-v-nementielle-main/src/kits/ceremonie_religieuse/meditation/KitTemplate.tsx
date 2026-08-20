import { View, Text, Image } from "react-native";
import type { KitProps } from "@/lib/kit-types";
import { eyebrow } from "@/lib/kit-types";

const W = 1080;
const H = 1920;

export default function Meditation({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  return (
    <View style={{ width: W, height: H, backgroundColor: palette.surface, overflow: "hidden" }}>
      {/* Soft layered halos */}
      <View style={{ position: "absolute", top: -200, left: -200, width: 900, height: 900, borderRadius: 450, backgroundColor: palette.primary, opacity: 0.5 }} />
      <View style={{ position: "absolute", top: 200, right: -300, width: 800, height: 800, borderRadius: 400, backgroundColor: palette.accent, opacity: 0.18 }} />
      <View style={{ position: "absolute", bottom: -300, left: -200, width: 1000, height: 1000, borderRadius: 500, backgroundColor: palette.primary, opacity: 0.4 }} />

      {/* Stamp 1 */}
      <View style={{ position: "absolute", top: 200, right: 100, padding: 14, borderWidth: 3, borderColor: palette.accent, transform: [{ rotate: "12deg" }] }}>
        <Text style={{ color: palette.accent, fontSize: 16, letterSpacing: 6, fontWeight: "800" }}>SACRÉ · 2025</Text>
      </View>

      {/* Passport stamp circular photo */}
      <View style={{ position: "absolute", top: 480, left: (W - 720) / 2, width: 720, height: 720 }}>
        <View style={{ position: "absolute", inset: 0, borderRadius: 360, borderWidth: 3, borderColor: palette.accent }} />
        <View style={{ position: "absolute", top: 30, left: 30, right: 30, bottom: 30, borderRadius: 330, borderWidth: 1, borderColor: palette.accent, opacity: 0.5 }} />
        <View style={{ position: "absolute", top: 60, left: 60, right: 60, bottom: 60, borderRadius: 300, overflow: "hidden" }}>
          <Image source={{ uri: coverUri }} resizeMode="cover" style={{ width: "100%", height: "100%" }} />
        </View>
        {/* Circular text top */}
        <Text style={{ position: "absolute", top: 6, left: 0, right: 0, textAlign: "center", color: palette.accent, fontSize: 14, letterSpacing: 8, fontWeight: "800" }}>{eyebrow(dateLabel, location)}</Text>
      </View>

      {/* Stamp 2 */}
      <View style={{ position: "absolute", top: 1280, left: 80, padding: 14, borderWidth: 3, borderColor: palette.accent, transform: [{ rotate: "-8deg" }] }}>
        <Text style={{ color: palette.accent, fontSize: 16, letterSpacing: 6, fontWeight: "800" }}>BARAKA</Text>
      </View>

      <Text style={{ position: "absolute", top: 1440, left: 60, right: 60, textAlign: "center", color: palette.text, fontSize: 92, fontFamily: "serif", fontStyle: "italic", lineHeight: 100 }}>{title}</Text>
      {subtitle ? <Text style={{ position: "absolute", top: 1590, left: 100, right: 100, textAlign: "center", color: palette.accent, fontSize: 28, fontStyle: "italic" }}>{subtitle}</Text> : null}

      <View style={{ position: "absolute", bottom: 110, left: 0, right: 0, alignItems: "center" }}>
        <Text style={{ color: palette.text, fontSize: 20, letterSpacing: 4 }}>{locationAddress?.toUpperCase()}</Text>
        <Text style={{ marginTop: 6, color: palette.accent, fontSize: 18, letterSpacing: 6, fontWeight: "700" }}>{organizer?.toUpperCase()}</Text>
      </View>
    </View>
  );
}