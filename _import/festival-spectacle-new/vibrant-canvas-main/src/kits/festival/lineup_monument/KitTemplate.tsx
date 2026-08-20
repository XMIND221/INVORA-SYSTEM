import { View, Text, Image } from "react-native";
import type { KitProps } from "@/kits/types";
import { eyebrow } from "@/kits/types";

const W = 1080, H = 1920;

export default function KitTemplate(p: KitProps) {
  const artists = (p.subtitle || "").split(/[·•|]/).map((s) => s.trim()).filter(Boolean);
  return (
    <View style={{ width: W, height: H, backgroundColor: p.palette.surface, overflow: "hidden" }}>
      {/* photo dominante bas 62% */}
      <Image
        source={{ uri: p.coverUri }}
        resizeMode="cover"
        style={{ position: "absolute", left: 0, right: 0, bottom: 0, width: W, height: H * 0.62 }}
      />
      <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, width: W, height: H * 0.62, backgroundColor: "rgba(0,0,0,0.28)" }} />
      {/* bandeau top color */}
      <View style={{ position: "absolute", top: 0, left: 0, right: 0, height: H * 0.38, backgroundColor: p.palette.primary }} />
      {/* eyebrow */}
      <View style={{ position: "absolute", top: 80, left: 80, right: 80, flexDirection: "row", alignItems: "center" }}>
        <View style={{ width: 60, height: 2, backgroundColor: p.palette.accent, marginRight: 24 }} />
        <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 26, letterSpacing: 6, fontWeight: "600" }}>
          {eyebrow(p.dateLabel, p.location, "  ·  ")}
        </Text>
      </View>
      {/* title */}
      <View style={{ position: "absolute", top: 200, left: 60, right: 60 }}>
        <Text style={{ color: p.palette.text, fontFamily: "Archivo Black, sans-serif", fontSize: 168, lineHeight: 156, letterSpacing: -4 }}>
          {p.title}
        </Text>
      </View>
      {/* monument lineup central */}
      <View style={{ position: "absolute", left: 80, right: 80, top: H * 0.42, padding: 40, backgroundColor: p.palette.surface, borderWidth: 3, borderColor: p.palette.ink }}>
        <Text style={{ color: p.palette.ink, fontFamily: "Space Grotesk, sans-serif", fontSize: 22, letterSpacing: 4, marginBottom: 20 }}>LINEUP OFFICIEL</Text>
        {artists.map((a, i) => (
          <Text key={i} style={{ color: i === 0 ? p.palette.accent : p.palette.ink, fontFamily: "Archivo Black, sans-serif", fontSize: i === 0 ? 64 : 44, lineHeight: i === 0 ? 70 : 52, letterSpacing: -1 }}>
            {a}
          </Text>
        ))}
      </View>
      {/* organizer footer */}
      <View style={{ position: "absolute", bottom: 60, left: 80, right: 80, flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" }}>
        <Text style={{ color: p.palette.text, fontFamily: "Space Grotesk, sans-serif", fontSize: 24, letterSpacing: 2 }}>{p.organizer}</Text>
        <Text style={{ color: p.palette.text, fontFamily: "Space Grotesk, sans-serif", fontSize: 20, letterSpacing: 1, textAlign: "right" }}>{p.locationAddress}</Text>
      </View>
    </View>
  );
}
