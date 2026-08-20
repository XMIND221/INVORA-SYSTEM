import { View, Text, Image } from "react-native";
import type { KitProps } from "../../types";

const W = 1032, H = 650;
const R = 460;

export default function KitTemplate(p: KitProps) {
  const c = p.palette;
  return (
    <View style={{ width: W, height: H, backgroundColor: c.surface, alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      <View style={{ position: "absolute", left: 30, top: 30, right: 30, bottom: 30, borderWidth: 2, borderColor: c.accent }} />
      <View style={{ width: R, height: R, borderRadius: R / 2, overflow: "hidden", borderWidth: 8, borderColor: c.accent }}>
        <Image source={{ uri: p.coverUri }} style={{ width: R, height: R }} resizeMode="cover" />
      </View>
      <View style={{ position: "absolute", left: 60, top: "50%", transform: [{ translateY: -40 }], width: 220 }}>
        <Text style={{ color: c.accent, fontSize: 14, letterSpacing: 5, fontWeight: "800" }}>{p.dateLabel.toUpperCase()}</Text>
        <Text style={{ color: c.ink, fontSize: 36, fontWeight: "300", fontStyle: "italic", marginTop: 8, lineHeight: 38 }}>{p.title}</Text>
      </View>
      <View style={{ position: "absolute", right: 60, top: "50%", transform: [{ translateY: -30 }], width: 220, alignItems: "flex-end" }}>
        <Text style={{ color: c.accent, fontSize: 14, letterSpacing: 5, fontWeight: "800" }}>{p.organizer.toUpperCase()}</Text>
        <Text style={{ color: c.ink, fontSize: 14, marginTop: 8, textAlign: "right" }}>{p.location}</Text>
        <Text style={{ color: c.ink, opacity: 0.65, fontSize: 12, marginTop: 4, textAlign: "right" }}>{p.locationAddress}</Text>
      </View>
    </View>
  );
}
