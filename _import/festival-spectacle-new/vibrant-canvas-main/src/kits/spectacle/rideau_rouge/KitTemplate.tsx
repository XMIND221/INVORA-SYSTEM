import { View, Text, Image } from "react-native";
import type { KitProps } from "@/kits/types";

const W = 1080, H = 1920;

export default function KitTemplate(p: KitProps) {
  return (
    <View style={{ width: W, height: H, backgroundColor: p.palette.surface, padding: 60, overflow: "hidden" }}>
      {/* drape gauche */}
      <View style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: 90, backgroundColor: p.palette.primary }} />
      {/* drape droit */}
      <View style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: 90, backgroundColor: p.palette.primary }} />
      {/* festons haut */}
      <View style={{ position: "absolute", top: 0, left: 60, right: 60, height: 90, flexDirection: "row" }}>
        {Array.from({ length: 12 }).map((_, i) => (
          <View key={i} style={{ flex: 1, height: 90, backgroundColor: p.palette.primary, borderBottomLeftRadius: 45, borderBottomRightRadius: 45, marginHorizontal: 2 }} />
        ))}
      </View>
      {/* photo scène centre */}
      <View style={{ position: "absolute", top: 220, left: 130, right: 130, bottom: 520 }}>
        <Image source={{ uri: p.coverUri }} resizeMode="cover" style={{ width: "100%", height: "100%" }} />
        <View style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.15)" }} />
      </View>
      {/* eyebrow */}
      <View style={{ position: "absolute", top: 130, left: 130, right: 130, alignItems: "center" }}>
        <Text style={{ color: p.palette.accent, fontFamily: "Cormorant Garamond, serif", fontSize: 30, letterSpacing: 8, fontStyle: "italic" }}>— LEVER DE RIDEAU —</Text>
      </View>
      {/* titre serif au-dessus du sol */}
      <View style={{ position: "absolute", bottom: 240, left: 130, right: 130, alignItems: "center" }}>
        <Text style={{ color: p.palette.accent, fontFamily: "Cormorant Garamond, serif", fontSize: 22, letterSpacing: 6, marginBottom: 12 }}>{p.dateLabel.toUpperCase()}</Text>
        <Text style={{ color: p.palette.ink, fontFamily: "Playfair Display, serif", fontSize: 96, lineHeight: 92, textAlign: "center", letterSpacing: -1 }}>{p.title}</Text>
        {p.subtitle ? <Text style={{ color: p.palette.ink, fontFamily: "Cormorant Garamond, serif", fontSize: 26, fontStyle: "italic", textAlign: "center", marginTop: 16, opacity: 0.85 }}>{p.subtitle}</Text> : null}
      </View>
      {/* sol planches */}
      <View style={{ position: "absolute", bottom: 0, left: 60, right: 60, height: 150, backgroundColor: p.palette.primary, opacity: 0.92 }} />
      <View style={{ position: "absolute", bottom: 60, left: 130, right: 130, alignItems: "center" }}>
        <Text style={{ color: p.palette.text, fontFamily: "Cormorant Garamond, serif", fontSize: 22, fontStyle: "italic" }}>{p.location} — {p.locationAddress}</Text>
        <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 14, letterSpacing: 4, marginTop: 8 }}>{p.organizer.toUpperCase()}</Text>
      </View>
    </View>
  );
}
