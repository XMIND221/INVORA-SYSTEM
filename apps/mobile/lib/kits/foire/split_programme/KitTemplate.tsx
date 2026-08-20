import { View, Text, Image } from "react-native";
import type { InvoraKitProps as KitProps } from '../../meta';
import { useKitTemplateFont } from '../../kit-template-text';

const W = 1080, H = 1440;
const SLOTS = [
  { h: "10:00", l: "Ouverture & accueil" },
  { h: "12:00", l: "Marché des artisans" },
  { h: "15:00", l: "Spectacle communautaire" },
  { h: "18:00", l: "Concert de clôture" },
];

export default function KitTemplate(p: KitProps) {
  const { title: t, meta: m, lineHeight: lh } = useKitTemplateFont();
  const c = p.palette;
  return (
    <View style={{ width: W, height: H, backgroundColor: c.surface }}>
      <View style={{ height: H * 0.5, width: W, overflow: "hidden" }}>
        <Image source={{ uri: p.coverUri }} style={{ width: W, height: H * 0.5 }} resizeMode="cover" />
        <View style={{ position: "absolute", bottom: 30, left: 40, paddingHorizontal: 18, paddingVertical: 10, backgroundColor: c.accent }}>
          <Text style={{ color: c.surface, fontSize: m(18), letterSpacing: 4, fontWeight: "800" }}>{p.dateLabel.toUpperCase()}</Text>
        </View>
      </View>
      <View style={{ flex: 1, padding: 50 }}>
        <Text style={{ color: c.accent, fontSize: m(16), letterSpacing: 6, fontWeight: "800" }}>{p.organizer.toUpperCase()} · PROGRAMME</Text>
        <Text style={{ color: c.ink, fontSize: t(60), fontWeight: "800", marginTop: 12, letterSpacing: -1, lineHeight: lh(t(60)) }}>{p.title}</Text>
        <Text style={{ color: c.ink, opacity: 0.7, fontSize: m(18), marginTop: 8 }}>{p.subtitle}</Text>
        <View style={{ marginTop: 26, gap: 12 }}>
          {SLOTS.map(s => (
            <View key={s.h} style={{ flexDirection: "row", borderTopWidth: 1, borderTopColor: c.ink, paddingTop: 10 }}>
              <Text style={{ color: c.accent, fontSize: m(22), fontWeight: "900", width: 120 }}>{s.h}</Text>
              <Text style={{ color: c.ink, fontSize: m(22), fontWeight: "500" }}>{s.l}</Text>
            </View>
          ))}
        </View>
        <Text style={{ color: c.ink, opacity: 0.6, fontSize: m(14), marginTop: "auto" }}>{p.location} · {p.locationAddress}</Text>
      </View>
    </View>
  );
}
