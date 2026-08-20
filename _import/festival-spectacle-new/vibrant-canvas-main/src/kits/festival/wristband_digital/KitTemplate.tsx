import { View, Text, Image } from "react-native";
import type { KitProps } from "@/kits/types";

const W = 1032, H = 650;

export default function KitTemplate(p: KitProps) {
  return (
    <View style={{ width: W, height: H, backgroundColor: p.palette.surface, padding: 60, justifyContent: "center", alignItems: "center" }}>
      {/* wristband horizontal */}
      <View style={{ width: W - 120, height: 220, flexDirection: "row", alignItems: "center", backgroundColor: p.palette.accent, borderRadius: 110 }}>
        {/* medallion photo */}
        <View style={{ width: 220, height: 220, borderRadius: 110, overflow: "hidden", borderWidth: 6, borderColor: p.palette.primary }}>
          <Image source={{ uri: p.coverUri }} resizeMode="cover" style={{ width: 220, height: 220 }} />
          <View style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.2)" }} />
        </View>
        {/* texte central */}
        <View style={{ flex: 1, paddingHorizontal: 40 }}>
          <Text style={{ color: p.palette.primary, fontFamily: "Space Grotesk, sans-serif", fontSize: 14, letterSpacing: 5, fontWeight: "700" }}>WRISTBAND</Text>
          <Text style={{ color: p.palette.primary, fontFamily: "Archivo Black, sans-serif", fontSize: 44, lineHeight: 46, letterSpacing: -1, marginTop: 4 }}>{p.title}</Text>
          <Text style={{ color: p.palette.primary, fontFamily: "Space Grotesk, sans-serif", fontSize: 16, letterSpacing: 2, marginTop: 6, opacity: 0.8 }}>{p.dateLabel} · {p.location}</Text>
        </View>
        {/* clasp avec dots */}
        <View style={{ width: 100, height: 220, justifyContent: "center", alignItems: "center", borderLeftWidth: 2, borderColor: p.palette.primary, borderStyle: "dashed" }}>
          <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: p.palette.primary, marginBottom: 18 }} />
          <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: p.palette.primary, marginBottom: 18 }} />
          <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: p.palette.primary }} />
        </View>
      </View>
      {/* sous-texte */}
      <View style={{ width: W - 120, flexDirection: "row", justifyContent: "space-between", marginTop: 50 }}>
        <View>
          <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 12, letterSpacing: 3 }}>ACCÈS</Text>
          <Text style={{ color: p.palette.text, fontFamily: "Archivo Black, sans-serif", fontSize: 22, marginTop: 4 }}>ZONE LIVE</Text>
        </View>
        <View style={{ alignItems: "center" }}>
          <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 12, letterSpacing: 3 }}>LIEU</Text>
          <Text style={{ color: p.palette.text, fontFamily: "Archivo Black, sans-serif", fontSize: 22, marginTop: 4 }}>{p.locationAddress}</Text>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 12, letterSpacing: 3 }}>ORGANISÉ PAR</Text>
          <Text style={{ color: p.palette.text, fontFamily: "Archivo Black, sans-serif", fontSize: 22, marginTop: 4 }}>{p.organizer}</Text>
        </View>
      </View>
    </View>
  );
}
