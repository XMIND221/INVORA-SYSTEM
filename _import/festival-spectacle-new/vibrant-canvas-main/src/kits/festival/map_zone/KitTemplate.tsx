import { View, Text, Image } from "react-native";
import type { KitProps } from "@/kits/types";

const W = 1032, H = 650;

export default function KitTemplate(p: KitProps) {
  const zones = [
    { id: "A", label: "MAIN STAGE", color: p.palette.accent },
    { id: "B", label: "AFRO TENT" },
    { id: "C", label: "DJ BUNKER" },
    { id: "D", label: "FOOD COURT" },
    { id: "E", label: "CAMPING" },
  ];
  return (
    <View style={{ width: W, height: H, flexDirection: "row", backgroundColor: p.palette.surface }}>
      {/* aerial photo gauche */}
      <View style={{ width: W * 0.55, height: H, position: "relative" }}>
        <Image source={{ uri: p.coverUri }} resizeMode="cover" style={{ width: "100%", height: "100%" }} />
        <View style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.15)" }} />
        {/* pin markers */}
        {[
          { t: 80, l: 120 },
          { t: 200, l: 320 },
          { t: 340, l: 180 },
          { t: 440, l: 380 },
          { t: 520, l: 80 },
        ].map((pos, i) => (
          <View key={i} style={{ position: "absolute", top: pos.t, left: pos.l, width: 44, height: 44, borderRadius: 22, backgroundColor: i === 0 ? p.palette.accent : p.palette.primary, borderWidth: 3, borderColor: "#fff", justifyContent: "center", alignItems: "center" }}>
            <Text style={{ color: i === 0 ? p.palette.primary : p.palette.text, fontFamily: "Archivo Black, sans-serif", fontSize: 16 }}>{zones[i].id}</Text>
          </View>
        ))}
        <View style={{ position: "absolute", bottom: 24, left: 24 }}>
          <Text style={{ color: "#fff", fontFamily: "Space Grotesk, sans-serif", fontSize: 12, letterSpacing: 3 }}>VUE AÉRIENNE</Text>
          <Text style={{ color: "#fff", fontFamily: "Archivo Black, sans-serif", fontSize: 24, marginTop: 4 }}>{p.location.toUpperCase()}</Text>
        </View>
      </View>
      {/* zones */}
      <View style={{ flex: 1, padding: 36, backgroundColor: p.palette.primary }}>
        <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 12, letterSpacing: 4 }}>PLAN DU SITE</Text>
        <Text style={{ color: p.palette.text, fontFamily: "Archivo Black, sans-serif", fontSize: 28, lineHeight: 30, marginTop: 6, letterSpacing: -0.5 }}>{p.title}</Text>
        <View style={{ marginTop: 22, gap: 10 }}>
          {zones.map((z, i) => (
            <View key={i} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 10, borderBottomWidth: 1, borderColor: "rgba(255,255,255,0.08)" }}>
              <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: i === 0 ? p.palette.accent : "rgba(255,255,255,0.1)", justifyContent: "center", alignItems: "center", marginRight: 14 }}>
                <Text style={{ color: i === 0 ? p.palette.primary : p.palette.text, fontFamily: "Archivo Black, sans-serif", fontSize: 14 }}>{z.id}</Text>
              </View>
              <Text style={{ color: p.palette.text, fontFamily: "Space Grotesk, sans-serif", fontSize: 16, letterSpacing: 2, flex: 1 }}>{z.label}</Text>
            </View>
          ))}
        </View>
        <Text style={{ color: p.palette.text, fontFamily: "Space Grotesk, sans-serif", fontSize: 11, letterSpacing: 2, opacity: 0.55, marginTop: "auto", paddingTop: 20 }}>{p.locationAddress} — {p.organizer}</Text>
      </View>
    </View>
  );
}
