import { View, Text, Image } from "react-native";
import type { KitProps } from "@/kits/types";

const W = 1080, H = 1920;

export default function KitTemplate(p: KitProps) {
  const artists = (p.subtitle || "").split(/[·•|]/).map((s) => s.trim()).filter(Boolean);
  return (
    <View style={{ width: W, height: H, backgroundColor: p.palette.surface, overflow: "hidden" }}>
      {/* masthead */}
      <View style={{ paddingTop: 50, paddingHorizontal: 60, paddingBottom: 24, borderBottomWidth: 4, borderColor: p.palette.ink }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text style={{ color: p.palette.ink, fontFamily: "Playfair Display, serif", fontSize: 28, letterSpacing: 4, fontStyle: "italic" }}>Édition</Text>
          <Text style={{ color: p.palette.ink, fontFamily: "Space Grotesk, sans-serif", fontSize: 16, letterSpacing: 3 }}>VOL. 07 — {p.dateLabel.toUpperCase()}</Text>
        </View>
        <Text style={{ color: p.palette.ink, fontFamily: "Playfair Display, serif", fontSize: 160, lineHeight: 150, letterSpacing: -6, marginTop: 8 }}>{p.title}</Text>
      </View>
      {/* photo grande */}
      <View style={{ width: "100%", height: H * 0.5, position: "relative" }}>
        <Image source={{ uri: p.coverUri }} resizeMode="cover" style={{ width: "100%", height: "100%" }} />
        <View style={{ position: "absolute", bottom: 20, left: 30, paddingHorizontal: 14, paddingVertical: 6, backgroundColor: p.palette.surface }}>
          <Text style={{ color: p.palette.ink, fontFamily: "Space Grotesk, sans-serif", fontSize: 12, letterSpacing: 3 }}>FOTO — {p.location.toUpperCase()}</Text>
        </View>
      </View>
      {/* lineup column */}
      <View style={{ flexDirection: "row", flex: 1, paddingHorizontal: 60, paddingTop: 28 }}>
        <View style={{ flex: 1, paddingRight: 24 }}>
          <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 11, letterSpacing: 4 }}>AU SOMMAIRE</Text>
          <Text style={{ color: p.palette.ink, fontFamily: "Playfair Display, serif", fontSize: 26, lineHeight: 32, fontStyle: "italic", marginTop: 8 }}>
            Un édito photo de la nouvelle scène afro, signé par l'équipe de {p.organizer}.
          </Text>
        </View>
        <View style={{ flex: 1, borderLeftWidth: 1, borderColor: p.palette.ink, paddingLeft: 24 }}>
          <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 11, letterSpacing: 4 }}>LINEUP</Text>
          {artists.slice(0, 6).map((a, i) => (
            <Text key={i} style={{ color: p.palette.ink, fontFamily: "Space Grotesk, sans-serif", fontSize: 18, letterSpacing: 1, marginTop: 8, fontWeight: i === 0 ? "700" : "500" }}>{a}</Text>
          ))}
        </View>
      </View>
      <View style={{ paddingHorizontal: 60, paddingBottom: 40, flexDirection: "row", justifyContent: "space-between", borderTopWidth: 2, borderColor: p.palette.ink, paddingTop: 18, marginHorizontal: 60 }}>
        <Text style={{ color: p.palette.ink, fontFamily: "Space Grotesk, sans-serif", fontSize: 14, letterSpacing: 2 }}>{p.locationAddress}</Text>
        <Text style={{ color: p.palette.ink, fontFamily: "Space Grotesk, sans-serif", fontSize: 14, letterSpacing: 2 }}>{p.organizer}</Text>
      </View>
    </View>
  );
}
