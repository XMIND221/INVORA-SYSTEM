import { View, Text, Image } from "react-native";
import type { KitProps } from "../../types";

const W = 1080, H = 1440;

export default function KitTemplate(p: KitProps) {
  const c = p.palette;
  return (
    <View style={{ width: W, height: H, backgroundColor: c.surface, flexDirection: "row" }}>
      <View style={{ width: W * 0.5, height: H, overflow: "hidden" }}>
        <Image source={{ uri: p.coverUri }} style={{ width: W * 0.5, height: H }} resizeMode="cover" />
      </View>
      <View style={{ width: W * 0.5, height: H, padding: 60, justifyContent: "space-between" }}>
        <View>
          <Text style={{ color: c.accent, fontSize: 16, letterSpacing: 6, fontWeight: "700" }}>LETTRE OUVERTE</Text>
          <View style={{ width: 40, height: 2, backgroundColor: c.accent, marginTop: 12 }} />
        </View>
        <View>
          <Text style={{ color: c.ink, fontSize: 90, fontWeight: "300", fontStyle: "italic", lineHeight: 90, letterSpacing: -2 }}>{p.title}</Text>
          <View style={{ height: 1, backgroundColor: c.accent, marginVertical: 24, width: 80 }} />
          <Text style={{ color: c.ink, fontSize: 18, lineHeight: 28, opacity: 0.8 }}>{p.subtitle}</Text>
          <Text style={{ color: c.ink, fontSize: 18, lineHeight: 28, opacity: 0.8, marginTop: 14 }}>
            Nous vous convions à un moment de partage et de vision pour l'année à venir.
          </Text>
        </View>
        <View style={{ borderTopWidth: 1, borderTopColor: c.accent, paddingTop: 18 }}>
          <Text style={{ color: c.accent, fontSize: 12, letterSpacing: 4, fontWeight: "700" }}>{p.dateLabel.toUpperCase()} · {p.location.toUpperCase()}</Text>
          <Text style={{ color: c.ink, fontSize: 14, marginTop: 6, opacity: 0.7 }}>{p.locationAddress}</Text>
          <Text style={{ color: c.ink, fontSize: 16, marginTop: 12, fontStyle: "italic" }}>— {p.organizer}</Text>
        </View>
      </View>
    </View>
  );
}
