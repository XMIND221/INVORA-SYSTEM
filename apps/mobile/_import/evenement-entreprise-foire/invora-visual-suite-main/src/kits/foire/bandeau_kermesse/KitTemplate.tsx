import { View, Text, Image } from "react-native";
import type { KitProps } from "../../types";

const W = 1080, H = 1920;

export default function KitTemplate(p: KitProps) {
  const c = p.palette;
  return (
    <View style={{ width: W, height: H, backgroundColor: c.primary }}>
      <View style={{ height: H * 0.3, padding: 70, justifyContent: "center" }}>
        <Text style={{ color: c.accent, fontSize: 26, letterSpacing: 8, fontWeight: "900" }}>{p.organizer.toUpperCase()}</Text>
        <Text style={{ color: c.text, fontSize: 140, fontWeight: "900", lineHeight: 130, letterSpacing: -4, marginTop: 16 }}>{p.title}</Text>
      </View>
      <View style={{ height: H * 0.42, width: W, overflow: "hidden" }}>
        <Image source={{ uri: p.coverUri }} style={{ width: W, height: H * 0.42 }} resizeMode="cover" />
      </View>
      <View style={{ height: H * 0.28, backgroundColor: c.accent, padding: 70, justifyContent: "center" }}>
        <Text style={{ color: c.text, fontSize: 30, letterSpacing: 6, fontWeight: "800" }}>{p.dateLabel.toUpperCase()}</Text>
        <Text style={{ color: c.text, fontSize: 28, marginTop: 10 }}>{p.location} — {p.locationAddress}</Text>
        <Text style={{ color: c.text, opacity: 0.85, fontSize: 24, marginTop: 16, lineHeight: 32 }}>{p.subtitle}</Text>
      </View>
    </View>
  );
}
