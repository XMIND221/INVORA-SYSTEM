import { View, Text, Image } from "react-native";
import type { KitProps } from "@/kits/types";

const W = 1080, H = 1920;

export default function KitTemplate(p: KitProps) {
  return (
    <View style={{ width: W, height: H, backgroundColor: p.palette.surface, overflow: "hidden" }}>
      <Image source={{ uri: p.coverUri }} resizeMode="cover" style={{ position: "absolute", inset: 0, width: W, height: H }} />
      {/* film grain overlay simulé */}
      <View style={{ position: "absolute", inset: 0, backgroundColor: "rgba(26,7,7,0.32)" }} />
      {/* corner top-left */}
      <View style={{ position: "absolute", top: 70, left: 60, flexDirection: "row", alignItems: "center" }}>
        <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: p.palette.accent, marginRight: 14 }} />
        <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 14, letterSpacing: 5 }}>EN COULISSES</Text>
      </View>
      {/* badge timecode */}
      <View style={{ position: "absolute", top: 70, right: 60, borderWidth: 1, borderColor: p.palette.accent, paddingHorizontal: 14, paddingVertical: 6 }}>
        <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 14, letterSpacing: 3 }}>REC · 00:42:18</Text>
      </View>
      {/* citation centrale */}
      <View style={{ position: "absolute", top: H * 0.35, left: 80, right: 80 }}>
        <Text style={{ color: p.palette.text, fontFamily: "Playfair Display, serif", fontSize: 84, lineHeight: 92, fontStyle: "italic", letterSpacing: -1 }}>« L'avant-scène respire encore. »</Text>
      </View>
      {/* bas */}
      <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: 60, backgroundColor: "rgba(0,0,0,0.55)" }}>
        <Text style={{ color: p.palette.accent, fontFamily: "Cormorant Garamond, serif", fontSize: 22, letterSpacing: 4, fontStyle: "italic" }}>{p.dateLabel.toUpperCase()}</Text>
        <Text style={{ color: p.palette.text, fontFamily: "Playfair Display, serif", fontSize: 64, lineHeight: 66, marginTop: 8, letterSpacing: -0.5 }}>{p.title}</Text>
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 20 }}>
          <Text style={{ color: p.palette.text, fontFamily: "Cormorant Garamond, serif", fontSize: 20, fontStyle: "italic", opacity: 0.9 }}>{p.location} · {p.locationAddress}</Text>
          <Text style={{ color: p.palette.text, fontFamily: "Space Grotesk, sans-serif", fontSize: 16, letterSpacing: 3, opacity: 0.8 }}>{p.organizer}</Text>
        </View>
      </View>
    </View>
  );
}
