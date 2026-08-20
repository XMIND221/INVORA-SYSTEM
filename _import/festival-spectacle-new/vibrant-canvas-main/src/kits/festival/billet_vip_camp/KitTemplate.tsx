import { View, Text, Image } from "react-native";
import type { KitProps } from "@/kits/types";

const W = 1200, H = 500;
const GOLD = "#D4AF37";

export default function KitTemplate(p: KitProps) {
  return (
    <View style={{ width: W, height: H, backgroundColor: p.palette.primary, flexDirection: "row", borderWidth: 2, borderColor: GOLD }}>
      {/* badge medallion gauche */}
      <View style={{ width: 440, height: H, padding: 32, justifyContent: "center", alignItems: "center" }}>
        <View style={{ width: 280, height: 280, borderRadius: 140, borderWidth: 3, borderColor: GOLD, overflow: "hidden", justifyContent: "center", alignItems: "center" }}>
          <Image source={{ uri: p.coverUri }} resizeMode="cover" style={{ width: 280, height: 280 }} />
          <View style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.35)" }} />
          <View style={{ position: "absolute", alignItems: "center" }}>
            <Text style={{ color: GOLD, fontFamily: "Space Grotesk, sans-serif", fontSize: 12, letterSpacing: 5 }}>VIP CAMP</Text>
            <Text style={{ color: "#fff", fontFamily: "Archivo Black, sans-serif", fontSize: 44, marginTop: 4 }}>★</Text>
            <Text style={{ color: "#fff", fontFamily: "Space Grotesk, sans-serif", fontSize: 10, letterSpacing: 3, marginTop: 2 }}>ALL ACCESS</Text>
          </View>
        </View>
      </View>
      {/* perforation verticale */}
      <View style={{ width: 28, height: H, justifyContent: "space-around", alignItems: "center" }}>
        {Array.from({ length: 22 }).map((_, i) => (
          <View key={i} style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: GOLD, opacity: 0.5 }} />
        ))}
      </View>
      {/* corps */}
      <View style={{ flex: 1, padding: 36, justifyContent: "space-between" }}>
        <View>
          <Text style={{ color: GOLD, fontFamily: "Space Grotesk, sans-serif", fontSize: 13, letterSpacing: 5 }}>VIP CAMP — FESTIVAL PASS</Text>
          <Text style={{ color: p.palette.text, fontFamily: "Archivo Black, sans-serif", fontSize: 56, lineHeight: 56, marginTop: 12, letterSpacing: -1 }}>{p.title}</Text>
        </View>
        <View style={{ flexDirection: "row", gap: 28 }}>
          {[
            { l: "DATES", v: p.dateLabel },
            { l: "VILLE", v: p.location },
            { l: "CAMP", v: "ZONE A" },
          ].map((c, i) => (
            <View key={i} style={{ flex: 1 }}>
              <Text style={{ color: GOLD, fontFamily: "Space Grotesk, sans-serif", fontSize: 10, letterSpacing: 3 }}>{c.l}</Text>
              <Text style={{ color: p.palette.text, fontFamily: "Archivo Black, sans-serif", fontSize: 18, marginTop: 4 }}>{c.v}</Text>
            </View>
          ))}
        </View>
        <View style={{ flexDirection: "row", justifyContent: "space-between", borderTopWidth: 1, borderColor: "rgba(212,175,55,0.4)", paddingTop: 12 }}>
          <Text style={{ color: p.palette.text, fontFamily: "Space Grotesk, sans-serif", fontSize: 11, letterSpacing: 2, opacity: 0.8 }}>{p.organizer.toUpperCase()}</Text>
          <Text style={{ color: GOLD, fontFamily: "Space Grotesk, sans-serif", fontSize: 11, letterSpacing: 2 }}>N° 000142</Text>
        </View>
      </View>
    </View>
  );
}
