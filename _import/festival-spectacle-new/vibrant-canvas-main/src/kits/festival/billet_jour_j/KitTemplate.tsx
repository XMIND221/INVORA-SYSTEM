import { View, Text, Image } from "react-native";
import type { KitProps } from "@/kits/types";

const W = 1200, H = 500;

export default function KitTemplate(p: KitProps) {
  const day = (p.dateLabel.match(/\d+/) || ["1"])[0];
  return (
    <View style={{ width: W, height: H, backgroundColor: p.palette.surface, flexDirection: "row" }}>
      {/* photo gauche */}
      <View style={{ width: 380, height: H, position: "relative" }}>
        <Image source={{ uri: p.coverUri }} resizeMode="cover" style={{ width: 380, height: H }} />
        <View style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.25)" }} />
        <View style={{ position: "absolute", bottom: 24, left: 24, right: 24 }}>
          <Text style={{ color: "#fff", fontFamily: "Space Grotesk, sans-serif", fontSize: 11, letterSpacing: 3, opacity: 0.8 }}>ADMIT ONE</Text>
          <Text style={{ color: "#fff", fontFamily: "Archivo Black, sans-serif", fontSize: 28, lineHeight: 30, marginTop: 6 }}>{p.title}</Text>
        </View>
      </View>
      {/* perforation dashed */}
      <View style={{ width: 24, height: H, justifyContent: "space-around", alignItems: "center", backgroundColor: p.palette.surface }}>
        {Array.from({ length: 22 }).map((_, i) => (
          <View key={i} style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: p.palette.primary, opacity: 0.3 }} />
        ))}
      </View>
      {/* corps central */}
      <View style={{ flex: 1, padding: 32, justifyContent: "space-between" }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
          <View>
            <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 13, letterSpacing: 4 }}>BILLET JOUR</Text>
            <Text style={{ color: p.palette.ink, fontFamily: "Archivo Black, sans-serif", fontSize: 180, lineHeight: 170, letterSpacing: -8, marginTop: -10 }}>{day}</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={{ color: p.palette.ink, fontFamily: "Space Grotesk, sans-serif", fontSize: 12, letterSpacing: 3, opacity: 0.6 }}>DATE</Text>
            <Text style={{ color: p.palette.ink, fontFamily: "Archivo Black, sans-serif", fontSize: 22, marginTop: 4 }}>{p.dateLabel}</Text>
            <Text style={{ color: p.palette.ink, fontFamily: "Space Grotesk, sans-serif", fontSize: 12, letterSpacing: 3, opacity: 0.6, marginTop: 18 }}>LIEU</Text>
            <Text style={{ color: p.palette.ink, fontFamily: "Archivo Black, sans-serif", fontSize: 18, marginTop: 4 }}>{p.location}</Text>
          </View>
        </View>
        <View style={{ flexDirection: "row", justifyContent: "space-between", borderTopWidth: 1, borderColor: p.palette.ink, opacity: 0.85, paddingTop: 12 }}>
          <Text style={{ color: p.palette.ink, fontFamily: "Space Grotesk, sans-serif", fontSize: 11, letterSpacing: 2 }}>{p.organizer.toUpperCase()}</Text>
          <Text style={{ color: p.palette.ink, fontFamily: "Space Grotesk, sans-serif", fontSize: 11, letterSpacing: 2 }}>{p.locationAddress?.toUpperCase()}</Text>
        </View>
      </View>
    </View>
  );
}
