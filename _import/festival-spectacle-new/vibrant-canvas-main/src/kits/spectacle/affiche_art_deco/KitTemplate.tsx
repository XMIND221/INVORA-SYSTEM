import { View, Text, Image } from "react-native";
import type { KitProps } from "@/kits/types";

const W = 1080, H = 1920;

export default function KitTemplate(p: KitProps) {
  return (
    <View style={{ width: W, height: H, backgroundColor: p.palette.surface, padding: 50, overflow: "hidden" }}>
      {/* cadre art déco */}
      <View style={{ flex: 1, borderWidth: 3, borderColor: p.palette.accent, padding: 32 }}>
        {/* éventail haut */}
        <View style={{ alignItems: "center", marginBottom: 24 }}>
          <View style={{ width: 280, height: 140, borderTopLeftRadius: 140, borderTopRightRadius: 140, borderWidth: 2, borderColor: p.palette.accent, justifyContent: "center", alignItems: "center" }}>
            <Text style={{ color: p.palette.accent, fontFamily: "Cinzel, serif", fontSize: 22, letterSpacing: 8 }}>EST 1928</Text>
          </View>
          {Array.from({ length: 7 }).map((_, i) => (
            <View key={i} style={{ position: "absolute", top: 18, width: 2, height: 110, backgroundColor: p.palette.accent, opacity: 0.55, transform: [{ rotate: `${-45 + i * 15}deg` }] }} />
          ))}
        </View>
        {/* photo octogonale (faux : carré + corners coupés via View overlay) */}
        <View style={{ width: "100%", height: 620, position: "relative" }}>
          <Image source={{ uri: p.coverUri }} resizeMode="cover" style={{ width: "100%", height: "100%" }} />
          {/* coins triangle (simulés via carrés rotatifs surface) */}
          {[
            { top: -1, left: -1 },
            { top: -1, right: -1 },
            { bottom: -1, left: -1 },
            { bottom: -1, right: -1 },
          ].map((pos, i) => (
            <View key={i} style={{ position: "absolute", width: 90, height: 90, backgroundColor: p.palette.surface, transform: [{ rotate: "45deg" }], ...pos }} />
          ))}
          <View style={{ position: "absolute", inset: 0, borderWidth: 2, borderColor: p.palette.accent, opacity: 0.35 }} />
        </View>
        {/* titre */}
        <View style={{ alignItems: "center", marginTop: 32 }}>
          <Text style={{ color: p.palette.accent, fontFamily: "Cinzel, serif", fontSize: 18, letterSpacing: 10 }}>{p.dateLabel.toUpperCase()}</Text>
          <Text style={{ color: p.palette.primary, fontFamily: "Cinzel, serif", fontSize: 78, lineHeight: 86, textAlign: "center", marginTop: 16, letterSpacing: 4 }}>{p.title.toUpperCase()}</Text>
          {p.subtitle ? <Text style={{ color: p.palette.primary, fontFamily: "Cormorant Garamond, serif", fontSize: 22, fontStyle: "italic", textAlign: "center", marginTop: 12, opacity: 0.8 }}>{p.subtitle}</Text> : null}
        </View>
        {/* éventail bas inversé */}
        <View style={{ alignItems: "center", marginTop: "auto" }}>
          <Text style={{ color: p.palette.accent, fontFamily: "Cinzel, serif", fontSize: 16, letterSpacing: 6 }}>{p.location.toUpperCase()}</Text>
          <Text style={{ color: p.palette.primary, fontFamily: "Cormorant Garamond, serif", fontSize: 18, fontStyle: "italic", marginTop: 4 }}>{p.locationAddress} · {p.organizer}</Text>
          <View style={{ width: 240, height: 80, borderBottomLeftRadius: 120, borderBottomRightRadius: 120, borderWidth: 2, borderColor: p.palette.accent, marginTop: 16 }} />
        </View>
      </View>
    </View>
  );
}
