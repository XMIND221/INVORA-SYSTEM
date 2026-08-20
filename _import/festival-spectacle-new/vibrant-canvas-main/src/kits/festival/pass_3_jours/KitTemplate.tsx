import { View, Text, Image } from "react-native";
import type { KitProps } from "@/kits/types";

const W = 1032, H = 650;

export default function KitTemplate(p: KitProps) {
  const days = p.dateLabel.split(/—|-|–|\bau\b/i).map((s) => s.trim()).filter(Boolean);
  const labels = days.length >= 2 ? ["JOUR 1", "JOUR 2", "JOUR 3"].slice(0, Math.max(3, days.length)) : ["VEN", "SAM", "DIM"];
  return (
    <View style={{ width: W, height: H, backgroundColor: p.palette.surface, flexDirection: "row" }}>
      {/* photo medallion left */}
      <View style={{ width: W * 0.36, height: H, position: "relative" }}>
        <Image source={{ uri: p.coverUri }} resizeMode="cover" style={{ width: W * 0.36, height: H }} />
        <View style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.35)" }} />
        <View style={{ position: "absolute", top: 32, left: 32, right: 32 }}>
          <Text style={{ color: p.palette.text, fontFamily: "Space Grotesk, sans-serif", fontSize: 14, letterSpacing: 4 }}>PASS 3 JOURS</Text>
        </View>
        <View style={{ position: "absolute", bottom: 32, left: 32, right: 32 }}>
          <Text style={{ color: p.palette.text, fontFamily: "Archivo Black, sans-serif", fontSize: 36, lineHeight: 38, letterSpacing: -1 }}>
            {p.title}
          </Text>
          <Text style={{ color: p.palette.text, fontFamily: "Space Grotesk, sans-serif", fontSize: 13, letterSpacing: 2, marginTop: 8, opacity: 0.85 }}>{p.location}</Text>
        </View>
      </View>
      {/* perforation */}
      <View style={{ width: 2, height: H, backgroundColor: p.palette.primary, opacity: 0.15 }} />
      {/* right side */}
      <View style={{ flex: 1, padding: 36, backgroundColor: p.palette.primary }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 12, letterSpacing: 4 }}>FESTIVAL ACCESS</Text>
          <Text style={{ color: p.palette.text, fontFamily: "Space Grotesk, sans-serif", fontSize: 12, letterSpacing: 3, opacity: 0.7 }}>{p.organizer}</Text>
        </View>
        <Text style={{ color: p.palette.text, fontFamily: "Archivo Black, sans-serif", fontSize: 52, lineHeight: 52, marginTop: 18, letterSpacing: -1 }}>
          {p.dateLabel}
        </Text>
        <View style={{ flexDirection: "row", marginTop: 38, gap: 14 }}>
          {labels.map((l, i) => (
            <View key={i} style={{ flex: 1, backgroundColor: i === 1 ? p.palette.accent : "rgba(255,255,255,0.06)", borderWidth: 1, borderColor: i === 1 ? p.palette.accent : "rgba(255,255,255,0.18)", padding: 22 }}>
              <Text style={{ color: i === 1 ? p.palette.primary : p.palette.text, fontFamily: "Space Grotesk, sans-serif", fontSize: 12, letterSpacing: 3, opacity: 0.85 }}>{l}</Text>
              <Text style={{ color: i === 1 ? p.palette.primary : p.palette.text, fontFamily: "Archivo Black, sans-serif", fontSize: 38, marginTop: 8 }}>0{i + 1}</Text>
              <Text style={{ color: i === 1 ? p.palette.primary : p.palette.text, fontFamily: "Space Grotesk, sans-serif", fontSize: 11, letterSpacing: 1, marginTop: 6, opacity: 0.7 }}>{i === 1 ? "MAIN STAGE" : "TOUS ACCES"}</Text>
            </View>
          ))}
        </View>
        <Text style={{ color: p.palette.text, fontFamily: "Space Grotesk, sans-serif", fontSize: 12, letterSpacing: 2, marginTop: "auto", paddingTop: 24, opacity: 0.6 }}>{p.locationAddress}</Text>
      </View>
    </View>
  );
}
