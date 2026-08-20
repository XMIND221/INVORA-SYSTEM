import { View, Text, Image } from "react-native";
import type { InvoraKitProps as KitProps } from '../../meta';
import { useKitTemplateFont } from '../../kit-template-text';

const W = 1080, H = 1440;

export default function KitTemplate(p: KitProps) {
  const { title: t, meta: m, lineHeight: lh } = useKitTemplateFont();
  const c = p.palette;
  return (
    <View style={{ width: W, height: H, backgroundColor: c.primary, flexDirection: "row" }}>
      <View style={{ width: W * 0.42, height: H, padding: 70, justifyContent: "space-between" }}>
        <View>
          <Text style={{ color: c.accent, fontSize: m(22), letterSpacing: 6, fontWeight: "800" }}>ALL-HANDS</Text>
          <View style={{ width: 60, height: 4, backgroundColor: c.accent, marginTop: 16 }} />
        </View>
        <View>
          <Text style={{ color: c.text, fontSize: m(18), letterSpacing: 4, marginBottom: 16, opacity: 0.6 }}>{p.organizer.toUpperCase()}</Text>
          <Text style={{ color: c.text, fontSize: t(78), fontWeight: "800", lineHeight: lh(t(80)), letterSpacing: -2 }}>{p.title}</Text>
          <Text style={{ color: c.text, opacity: 0.7, fontSize: m(24), marginTop: 24, lineHeight: lh(m(32)) }}>{p.subtitle}</Text>
        </View>
        <View style={{ borderTopWidth: 2, borderTopColor: c.ink, paddingTop: 24 }}>
          <Text style={{ color: c.ink, fontSize: m(24), fontWeight: "700" }}>{p.dateLabel}</Text>
          <Text style={{ color: c.ink, fontSize: m(18), marginTop: 6 }}>{p.location}</Text>
          <Text style={{ color: c.ink, fontSize: m(16), marginTop: 4, opacity: 0.65 }}>{p.locationAddress}</Text>
        </View>
      </View>
      <View style={{ width: W * 0.58, height: H, overflow: "hidden" }}>
        <Image source={{ uri: p.coverUri }} style={{ width: W * 0.58, height: H }} resizeMode="cover" />
        <View style={{ position: "absolute", bottom: 40, right: 40, backgroundColor: c.primary, paddingHorizontal: 20, paddingVertical: 12 }}>
          <Text style={{ color: c.ink, fontSize: m(16), letterSpacing: 3, fontWeight: "700" }}>N° 01 / {new Date().getFullYear()}</Text>
        </View>
      </View>
    </View>
  );
}
