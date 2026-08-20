import { View, Text, Image } from "react-native";
import type { KitProps } from "@/kits/types";

const W = 1032, H = 650;

export default function KitTemplate(p: KitProps) {
  return (
    <View style={{ width: W, height: H, backgroundColor: p.palette.surface, padding: 50, flexDirection: "row", alignItems: "center" }}>
      {/* maillons décoratifs */}
      <View style={{ width: 60, height: 60, borderRadius: 30, borderWidth: 4, borderColor: p.palette.accent }} />
      <View style={{ width: 30, height: 4, backgroundColor: p.palette.accent }} />
      {/* medallion photo central */}
      <View style={{ width: 180, height: 180, borderRadius: 90, overflow: "hidden", borderWidth: 4, borderColor: p.palette.accent }}>
        <Image source={{ uri: p.coverUri }} resizeMode="cover" style={{ width: 180, height: 180 }} />
        <View style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.2)" }} />
      </View>
      <View style={{ width: 30, height: 4, backgroundColor: p.palette.accent }} />
      {/* contenu droite */}
      <View style={{ flex: 1, paddingHorizontal: 36 }}>
        <Text style={{ color: p.palette.accent, fontFamily: "Cormorant Garamond, serif", fontSize: 18, letterSpacing: 5, fontStyle: "italic" }}>— PASS MAILLON —</Text>
        <Text style={{ color: p.palette.text, fontFamily: "Playfair Display, serif", fontSize: 42, lineHeight: 44, marginTop: 10, letterSpacing: -0.5 }}>{p.title}</Text>
        <View style={{ height: 1, backgroundColor: p.palette.accent, marginVertical: 16, opacity: 0.5 }} />
        <View style={{ flexDirection: "row", gap: 24 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 10, letterSpacing: 3 }}>DATE</Text>
            <Text style={{ color: p.palette.text, fontFamily: "Playfair Display, serif", fontSize: 18, marginTop: 4 }}>{p.dateLabel}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 10, letterSpacing: 3 }}>SALLE</Text>
            <Text style={{ color: p.palette.text, fontFamily: "Playfair Display, serif", fontSize: 18, marginTop: 4 }}>{p.location}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 10, letterSpacing: 3 }}>PASS</Text>
            <Text style={{ color: p.palette.text, fontFamily: "Playfair Display, serif", fontSize: 18, marginTop: 4 }}>SAISON</Text>
          </View>
        </View>
        <Text style={{ color: p.palette.text, fontFamily: "Cormorant Garamond, serif", fontSize: 14, fontStyle: "italic", marginTop: 14, opacity: 0.65 }}>{p.organizer} — {p.locationAddress}</Text>
      </View>
      {/* maillons droite */}
      <View style={{ width: 30, height: 4, backgroundColor: p.palette.accent }} />
      <View style={{ width: 60, height: 60, borderRadius: 30, borderWidth: 4, borderColor: p.palette.accent }} />
    </View>
  );
}
