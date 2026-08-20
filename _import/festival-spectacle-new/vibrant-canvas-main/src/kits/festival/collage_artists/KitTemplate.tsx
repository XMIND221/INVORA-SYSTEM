import { View, Text, Image } from "react-native";
import type { KitProps } from "@/kits/types";

const W = 1080, H = 1920;

export default function KitTemplate(p: KitProps) {
  const tags = (p.subtitle || "").split(/[·•|]/).map((s) => s.trim()).filter(Boolean).slice(0, 6);
  return (
    <View style={{ width: W, height: H, backgroundColor: p.palette.surface, padding: 60, overflow: "hidden" }}>
      {/* photo hero dominante */}
      <View style={{ width: "100%", height: H * 0.55, position: "relative" }}>
        <Image source={{ uri: p.coverUri }} resizeMode="cover" style={{ width: "100%", height: "100%" }} />
        <View style={{ position: "absolute", top: 0, left: 0, right: 0, padding: 28, flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={{ color: "#fff", fontFamily: "Space Grotesk, sans-serif", fontSize: 18, letterSpacing: 4, fontWeight: "700" }}>COLLAGE / SCÈNE PRINCIPALE</Text>
          <Text style={{ color: "#fff", fontFamily: "Space Grotesk, sans-serif", fontSize: 18, letterSpacing: 4 }}>{p.dateLabel}</Text>
        </View>
      </View>
      {/* 3 cadres satellites */}
      <View style={{ flexDirection: "row", marginTop: 24, gap: 18, height: 220 }}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={{ flex: 1, position: "relative", borderWidth: 2, borderColor: p.palette.ink }}>
            <Image source={{ uri: p.coverUri }} resizeMode="cover" style={{ width: "100%", height: "100%" }} />
            <View style={{ position: "absolute", inset: 0, backgroundColor: i === 1 ? "rgba(224,83,31,0.45)" : "rgba(0,0,0,0.45)" }} />
            <View style={{ position: "absolute", bottom: 12, left: 12, right: 12 }}>
              <Text style={{ color: "#fff", fontFamily: "Archivo Black, sans-serif", fontSize: 20, lineHeight: 22 }}>{["SCENE A", "SCENE B", "SCENE C"][i]}</Text>
              <Text style={{ color: "#fff", fontFamily: "Space Grotesk, sans-serif", fontSize: 11, letterSpacing: 2, opacity: 0.85, marginTop: 4 }}>{["INDIE / AFRO", "MAIN HEADLINE", "ELECTRO / HOUSE"][i]}</Text>
            </View>
          </View>
        ))}
      </View>
      {/* title + tags */}
      <View style={{ marginTop: 32 }}>
        <Text style={{ color: p.palette.ink, fontFamily: "Archivo Black, sans-serif", fontSize: 130, lineHeight: 120, letterSpacing: -5 }}>{p.title}</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 24 }}>
          {tags.map((t, i) => (
            <View key={i} style={{ borderWidth: 1, borderColor: p.palette.ink, paddingHorizontal: 14, paddingVertical: 8 }}>
              <Text style={{ color: p.palette.ink, fontFamily: "Space Grotesk, sans-serif", fontSize: 16, letterSpacing: 2 }}>{t.toUpperCase()}</Text>
            </View>
          ))}
        </View>
      </View>
      <View style={{ position: "absolute", bottom: 50, left: 60, right: 60, flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={{ color: p.palette.ink, fontFamily: "Space Grotesk, sans-serif", fontSize: 18, letterSpacing: 2 }}>{p.location.toUpperCase()} · {p.locationAddress}</Text>
        <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 18, letterSpacing: 2 }}>{p.organizer}</Text>
      </View>
    </View>
  );
}
