import { View, Text, Image } from "react-native";
import type { KitProps } from "@/kits/types";

const W = 1080, H = 1920;

export default function KitTemplate(p: KitProps) {
  return (
    <View style={{ width: W, height: H, backgroundColor: p.palette.surface, overflow: "hidden" }}>
      <Image source={{ uri: p.coverUri }} resizeMode="cover" style={{ position: "absolute", inset: 0, width: W, height: H }} />
      {/* gradient overlay BAS seulement — simulé par superposition de bandes */}
      <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: H * 0.55, backgroundColor: "rgba(0,0,0,0.05)" }} />
      <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: H * 0.42, backgroundColor: "rgba(0,0,0,0.25)" }} />
      <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: H * 0.28, backgroundColor: "rgba(0,0,0,0.55)" }} />
      <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: H * 0.16, backgroundColor: "rgba(0,0,0,0.78)" }} />
      {/* fines lignes sun */}
      <View style={{ position: "absolute", top: 200, right: 80, width: 360, height: 360, borderRadius: 180, borderWidth: 2, borderColor: p.palette.accent, opacity: 0.7 }} />
      <View style={{ position: "absolute", top: 240, right: 120, width: 280, height: 280, borderRadius: 140, borderWidth: 1, borderColor: p.palette.accent, opacity: 0.4 }} />
      {/* contenu bas */}
      <View style={{ position: "absolute", bottom: 110, left: 60, right: 60 }}>
        <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 22, letterSpacing: 6 }}>{p.dateLabel.toUpperCase()} · {p.location.toUpperCase()}</Text>
        <Text style={{ color: "#fff", fontFamily: "Archivo Black, sans-serif", fontSize: 180, lineHeight: 168, letterSpacing: -7, marginTop: 14 }}>{p.title}</Text>
        {p.subtitle ? <Text style={{ color: "#fff", fontFamily: "Space Grotesk, sans-serif", fontSize: 22, marginTop: 20, opacity: 0.92, lineHeight: 30 }}>{p.subtitle}</Text> : null}
      </View>
      <View style={{ position: "absolute", bottom: 40, left: 60, right: 60, flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={{ color: "#fff", fontFamily: "Space Grotesk, sans-serif", fontSize: 18, letterSpacing: 2, opacity: 0.85 }}>{p.locationAddress}</Text>
        <Text style={{ color: "#fff", fontFamily: "Space Grotesk, sans-serif", fontSize: 18, letterSpacing: 2, opacity: 0.85 }}>{p.organizer}</Text>
      </View>
    </View>
  );
}
