import { View, Text, Image } from "react-native";
import type { KitProps } from "@/kits/types";

const W = 1080, H = 1920;

export default function KitTemplate(p: KitProps) {
  return (
    <View style={{ width: W, height: H, backgroundColor: p.palette.surface, overflow: "hidden", justifyContent: "center", alignItems: "center" }}>
      {/* cônes lumière simulés */}
      <View style={{ position: "absolute", top: -200, left: W / 2 - 800, width: 1600, height: 1600, borderRadius: 800, backgroundColor: p.palette.accent, opacity: 0.06 }} />
      <View style={{ position: "absolute", top: -100, left: W / 2 - 600, width: 1200, height: 1200, borderRadius: 600, backgroundColor: p.palette.accent, opacity: 0.08 }} />
      {/* eyebrow top */}
      <View style={{ position: "absolute", top: 90, left: 60, right: 60, alignItems: "center" }}>
        <Text style={{ color: p.palette.accent, fontFamily: "Cinzel, serif", fontSize: 20, letterSpacing: 10 }}>{p.dateLabel.toUpperCase()}</Text>
      </View>
      {/* cercle photo spotlight */}
      <View style={{ width: 760, height: 760, borderRadius: 380, overflow: "hidden", borderWidth: 6, borderColor: p.palette.accent }}>
        <Image source={{ uri: p.coverUri }} resizeMode="cover" style={{ width: 760, height: 760 }} />
        <View style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.18)" }} />
      </View>
      {/* halo extérieur */}
      <View style={{ position: "absolute", width: 880, height: 880, borderRadius: 440, borderWidth: 1, borderColor: p.palette.accent, opacity: 0.45 }} />
      <View style={{ position: "absolute", width: 1000, height: 1000, borderRadius: 500, borderWidth: 1, borderColor: p.palette.accent, opacity: 0.2 }} />
      {/* title bas */}
      <View style={{ position: "absolute", bottom: 200, left: 60, right: 60, alignItems: "center" }}>
        <Text style={{ color: p.palette.text, fontFamily: "Playfair Display, serif", fontSize: 96, lineHeight: 96, textAlign: "center", letterSpacing: -1 }}>{p.title}</Text>
        {p.subtitle ? <Text style={{ color: p.palette.text, fontFamily: "Cormorant Garamond, serif", fontSize: 24, fontStyle: "italic", textAlign: "center", marginTop: 14, opacity: 0.85 }}>{p.subtitle}</Text> : null}
      </View>
      <View style={{ position: "absolute", bottom: 80, left: 60, right: 60, flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 16, letterSpacing: 4 }}>{p.location.toUpperCase()}</Text>
        <Text style={{ color: p.palette.text, fontFamily: "Cormorant Garamond, serif", fontSize: 18, fontStyle: "italic", opacity: 0.7 }}>{p.locationAddress}</Text>
        <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 16, letterSpacing: 4 }}>{p.organizer.toUpperCase()}</Text>
      </View>
    </View>
  );
}
