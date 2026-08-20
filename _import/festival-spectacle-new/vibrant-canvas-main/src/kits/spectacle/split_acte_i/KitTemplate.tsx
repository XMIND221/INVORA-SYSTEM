import { View, Text, Image } from "react-native";
import type { KitProps } from "@/kits/types";

const W = 1080, H = 1440;

export default function KitTemplate(p: KitProps) {
  return (
    <View style={{ width: W, height: H, backgroundColor: p.palette.surface, flexDirection: "row" }}>
      {/* photo gauche pleine hauteur */}
      <View style={{ width: W / 2, height: H, position: "relative" }}>
        <Image source={{ uri: p.coverUri }} resizeMode="cover" style={{ width: "100%", height: "100%" }} />
        <View style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.18)" }} />
        <View style={{ position: "absolute", top: 50, left: 50 }}>
          <Text style={{ color: p.palette.accent, fontFamily: "Cinzel, serif", fontSize: 22, letterSpacing: 8 }}>ACTE I</Text>
        </View>
        <View style={{ position: "absolute", bottom: 50, left: 50, right: 50 }}>
          <Text style={{ color: "#fff", fontFamily: "Cormorant Garamond, serif", fontSize: 22, fontStyle: "italic", opacity: 0.9 }}>« Quand la scène s'ouvre, le monde retient son souffle. »</Text>
        </View>
      </View>
      {/* texte droite */}
      <View style={{ width: W / 2, height: H, padding: 60, backgroundColor: p.palette.primary, justifyContent: "space-between" }}>
        <View>
          <Text style={{ color: p.palette.accent, fontFamily: "Cormorant Garamond, serif", fontSize: 22, letterSpacing: 5, fontStyle: "italic" }}>— DIPTYQUE —</Text>
          <Text style={{ color: p.palette.text, fontFamily: "Playfair Display, serif", fontSize: 84, lineHeight: 86, marginTop: 20, letterSpacing: -1 }}>{p.title}</Text>
          {p.subtitle ? <Text style={{ color: p.palette.text, fontFamily: "Cormorant Garamond, serif", fontSize: 24, fontStyle: "italic", marginTop: 18, opacity: 0.85 }}>{p.subtitle}</Text> : null}
        </View>
        <View>
          <View style={{ borderTopWidth: 1, borderColor: p.palette.accent, paddingTop: 18 }}>
            <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 12, letterSpacing: 4 }}>SOIRÉE D'OUVERTURE</Text>
            <Text style={{ color: p.palette.text, fontFamily: "Playfair Display, serif", fontSize: 28, marginTop: 6 }}>{p.dateLabel}</Text>
          </View>
          <View style={{ borderTopWidth: 1, borderColor: p.palette.accent, paddingTop: 18, marginTop: 18 }}>
            <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 12, letterSpacing: 4 }}>SCÈNE</Text>
            <Text style={{ color: p.palette.text, fontFamily: "Playfair Display, serif", fontSize: 28, marginTop: 6 }}>{p.location}</Text>
            <Text style={{ color: p.palette.text, fontFamily: "Cormorant Garamond, serif", fontSize: 16, fontStyle: "italic", marginTop: 4, opacity: 0.7 }}>{p.locationAddress}</Text>
          </View>
          <Text style={{ color: p.palette.text, fontFamily: "Space Grotesk, sans-serif", fontSize: 12, letterSpacing: 3, marginTop: 24, opacity: 0.55 }}>{p.organizer.toUpperCase()}</Text>
        </View>
      </View>
    </View>
  );
}
