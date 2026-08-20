import { View, Text, Image } from "react-native";
import type { KitProps } from "@/kits/types";

const W = 1200, H = 500;

export default function KitTemplate(p: KitProps) {
  return (
    <View style={{ width: W, height: H, backgroundColor: p.palette.accent }}>
      <View style={{ flex: 1, margin: 8, backgroundColor: p.palette.surface, flexDirection: "row" }}>
        {/* photo arche gauche */}
        <View style={{ width: 380, height: H - 16, padding: 24, justifyContent: "center", alignItems: "center" }}>
          <View style={{ width: 280, height: 380, borderTopLeftRadius: 140, borderTopRightRadius: 140, overflow: "hidden", borderWidth: 2, borderColor: p.palette.accent }}>
            <Image source={{ uri: p.coverUri }} resizeMode="cover" style={{ width: 280, height: 380 }} />
          </View>
        </View>
        {/* perfo or */}
        <View style={{ width: 1, height: H - 60, backgroundColor: p.palette.accent, marginTop: 30, opacity: 0.5 }} />
        {/* corps */}
        <View style={{ flex: 1, padding: 32 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text style={{ color: p.palette.accent, fontFamily: "Cormorant Garamond, serif", fontSize: 22, letterSpacing: 5, fontStyle: "italic" }}>— PREMIUM —</Text>
            <View style={{ paddingHorizontal: 12, paddingVertical: 4, borderWidth: 1, borderColor: p.palette.accent }}>
              <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 11, letterSpacing: 3 }}>LOGE 04</Text>
            </View>
          </View>
          <Text style={{ color: p.palette.text, fontFamily: "Playfair Display, serif", fontSize: 38, lineHeight: 40, marginTop: 14, letterSpacing: -0.5 }}>{p.title}</Text>
          {p.subtitle ? <Text style={{ color: p.palette.text, fontFamily: "Cormorant Garamond, serif", fontSize: 16, fontStyle: "italic", marginTop: 6, opacity: 0.8 }}>{p.subtitle}</Text> : null}
          <View style={{ flexDirection: "row", marginTop: 22, gap: 24 }}>
            {[
              { l: "SOIRÉE", v: p.dateLabel },
              { l: "SALLE", v: p.location },
              { l: "FAUTEUIL", v: "L · 12" },
            ].map((c, i) => (
              <View key={i} style={{ flex: 1, borderTopWidth: 1, borderColor: p.palette.accent, paddingTop: 8 }}>
                <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 10, letterSpacing: 3 }}>{c.l}</Text>
                <Text style={{ color: p.palette.text, fontFamily: "Playfair Display, serif", fontSize: 18, marginTop: 4 }}>{c.v}</Text>
              </View>
            ))}
          </View>
          <Text style={{ color: p.palette.text, fontFamily: "Space Grotesk, sans-serif", fontSize: 11, letterSpacing: 2, marginTop: "auto", opacity: 0.55 }}>{p.organizer.toUpperCase()} · {p.locationAddress?.toUpperCase()}</Text>
        </View>
      </View>
    </View>
  );
}
