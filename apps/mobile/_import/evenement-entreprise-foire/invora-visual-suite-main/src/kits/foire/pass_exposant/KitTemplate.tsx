import { View, Text, Image } from "react-native";
import type { KitProps } from "../../types";

const W = 1032, H = 650;

export default function KitTemplate(p: KitProps) {
  const c = p.palette;
  return (
    <View style={{ width: W, height: H, backgroundColor: c.surface, flexDirection: "row" }}>
      <View style={{ width: W / 2, height: H, overflow: "hidden" }}>
        <Image source={{ uri: p.coverUri }} style={{ width: W / 2, height: H }} resizeMode="cover" />
        <View style={{ position: "absolute", top: 20, left: 20, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: c.accent }}>
          <Text style={{ color: c.ink, fontSize: 12, letterSpacing: 3, fontWeight: "900" }}>EXPOSANT</Text>
        </View>
      </View>
      <View style={{ width: W / 2, height: H, backgroundColor: c.primary, padding: 36, justifyContent: "space-between" }}>
        <View>
          <Text style={{ color: c.accent, fontSize: 12, letterSpacing: 4, fontWeight: "800" }}>{p.organizer.toUpperCase()}</Text>
          <Text style={{ color: c.text, fontSize: 38, fontWeight: "800", marginTop: 10, lineHeight: 42, letterSpacing: -1 }}>{p.title}</Text>
          <Text style={{ color: c.text, opacity: 0.85, fontSize: 16, marginTop: 8 }}>{p.subtitle}</Text>
        </View>
        <View style={{ borderTopWidth: 1, borderTopColor: c.accent, paddingTop: 16, gap: 8 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={{ color: c.accent, fontSize: 11, letterSpacing: 3 }}>DATE</Text>
            <Text style={{ color: c.text, fontSize: 14, fontWeight: "700" }}>{p.dateLabel}</Text>
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={{ color: c.accent, fontSize: 11, letterSpacing: 3 }}>LIEU</Text>
            <Text style={{ color: c.text, fontSize: 14, fontWeight: "700" }}>{p.location}</Text>
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={{ color: c.accent, fontSize: 11, letterSpacing: 3 }}>STAND</Text>
            <Text style={{ color: c.accent, fontSize: 18, fontWeight: "900" }}>E·47</Text>
          </View>
        </View>
      </View>
    </View>
  );
}
