import { View, Text, Image } from "react-native";
import type { KitProps } from "@/kits/types";

const W = 1080, H = 1440;

export default function KitTemplate(p: KitProps) {
  return (
    <View style={{ width: W, height: H, backgroundColor: p.palette.surface, padding: 70, overflow: "hidden" }}>
      {/* arche photo top */}
      <View style={{ width: "100%", height: 720, position: "relative" }}>
        <View style={{ width: "100%", height: 720, borderTopLeftRadius: 470, borderTopRightRadius: 470, overflow: "hidden", borderWidth: 3, borderColor: p.palette.accent }}>
          <Image source={{ uri: p.coverUri }} resizeMode="cover" style={{ width: "100%", height: "100%" }} />
        </View>
        {/* keystone medallion */}
        <View style={{ position: "absolute", top: -20, alignSelf: "center", width: 84, height: 84, borderRadius: 42, backgroundColor: p.palette.surface, borderWidth: 2, borderColor: p.palette.accent, justifyContent: "center", alignItems: "center" }}>
          <Text style={{ color: p.palette.accent, fontFamily: "Playfair Display, serif", fontSize: 38, fontStyle: "italic" }}>P</Text>
        </View>
      </View>
      {/* texte */}
      <View style={{ alignItems: "center", marginTop: 32 }}>
        <Text style={{ color: p.palette.accent, fontFamily: "Cormorant Garamond, serif", fontSize: 22, letterSpacing: 6, fontStyle: "italic" }}>— INVITATION DE PREMIÈRE —</Text>
        <Text style={{ color: p.palette.primary, fontFamily: "Playfair Display, serif", fontSize: 78, lineHeight: 80, textAlign: "center", marginTop: 14, letterSpacing: -1 }}>{p.title}</Text>
        {p.subtitle ? <Text style={{ color: p.palette.primary, fontFamily: "Cormorant Garamond, serif", fontSize: 24, fontStyle: "italic", textAlign: "center", marginTop: 14, opacity: 0.8 }}>{p.subtitle}</Text> : null}
      </View>
      {/* coordonnées */}
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: "auto", borderTopWidth: 1, borderColor: p.palette.accent, paddingTop: 22 }}>
        <View>
          <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 11, letterSpacing: 3 }}>DATE</Text>
          <Text style={{ color: p.palette.primary, fontFamily: "Playfair Display, serif", fontSize: 22, marginTop: 4 }}>{p.dateLabel}</Text>
        </View>
        <View style={{ alignItems: "center" }}>
          <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 11, letterSpacing: 3 }}>LIEU</Text>
          <Text style={{ color: p.palette.primary, fontFamily: "Playfair Display, serif", fontSize: 22, marginTop: 4 }}>{p.location}</Text>
          <Text style={{ color: p.palette.primary, fontFamily: "Cormorant Garamond, serif", fontSize: 16, fontStyle: "italic", marginTop: 2, opacity: 0.7 }}>{p.locationAddress}</Text>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 11, letterSpacing: 3 }}>PRODUIT PAR</Text>
          <Text style={{ color: p.palette.primary, fontFamily: "Playfair Display, serif", fontSize: 18, marginTop: 4, textAlign: "right" }}>{p.organizer}</Text>
        </View>
      </View>
    </View>
  );
}
