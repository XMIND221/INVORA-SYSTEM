import { View, Text, Image } from "react-native";
import type { KitProps } from "@/kits/types";

const W = 1080, H = 1920;

export default function KitTemplate(p: KitProps) {
  const cities = ["DAKAR", "ABIDJAN", "LAGOS", "PARIS", "MONTRÉAL", "BRUXELLES"];
  return (
    <View style={{ width: W, height: H, backgroundColor: p.palette.surface, overflow: "hidden" }}>
      {/* photo hero plein cadre */}
      <Image source={{ uri: p.coverUri }} resizeMode="cover" style={{ position: "absolute", inset: 0, width: W, height: H, opacity: 0.55 }} />
      <View style={{ position: "absolute", inset: 0, backgroundColor: p.palette.primary, opacity: 0.55 }} />
      {/* TOURNEE en typographie display verticale empilée */}
      <View style={{ position: "absolute", top: 110, left: 60, right: 60 }}>
        <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 22, letterSpacing: 8 }}>TOURNÉE 2026</Text>
      </View>
      <View style={{ position: "absolute", top: 180, left: 30, right: 30 }}>
        {p.title.split(" ").map((w, i) => (
          <Text key={i} style={{ color: p.palette.text, fontFamily: "Cinzel, serif", fontSize: i === 0 ? 220 : 170, lineHeight: i === 0 ? 210 : 160, letterSpacing: -4, textAlign: i % 2 === 0 ? "left" : "right" }}>{w}</Text>
        ))}
      </View>
      {/* liste villes */}
      <View style={{ position: "absolute", bottom: 200, left: 60, right: 60 }}>
        <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 14, letterSpacing: 4, marginBottom: 14 }}>ESCALES</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
          {cities.map((c, i) => (
            <View key={i} style={{ flexDirection: "row", alignItems: "center" }}>
              <Text style={{ color: c === p.location.toUpperCase() ? p.palette.accent : p.palette.text, fontFamily: "Cinzel, serif", fontSize: 28, letterSpacing: 4 }}>{c}</Text>
              {i < cities.length - 1 && <Text style={{ color: p.palette.accent, marginLeft: 16, fontSize: 24 }}>·</Text>}
            </View>
          ))}
        </View>
      </View>
      <View style={{ position: "absolute", bottom: 70, left: 60, right: 60, flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={{ color: p.palette.text, fontFamily: "Cormorant Garamond, serif", fontSize: 22, fontStyle: "italic" }}>{p.dateLabel} — {p.locationAddress}</Text>
        <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 16, letterSpacing: 4 }}>{p.organizer.toUpperCase()}</Text>
      </View>
    </View>
  );
}
