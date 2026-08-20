import { View, Text, Image } from "react-native";
import type { InvoraKitProps as KitProps } from '../../meta';
import { useKitTemplateFont } from '../../kit-template-text';

const W = 1080, H = 1920;

export default function KitTemplate(p: KitProps) {
  const { title: t, meta: m, lineHeight: lh } = useKitTemplateFont();
  const c = p.palette;
  return (
    <View style={{ width: W, height: H, backgroundColor: c.primary }}>
      <View style={{ height: H * 0.6, width: W, overflow: "hidden" }}>
        <Image source={{ uri: p.coverUri }} style={{ width: W, height: H * 0.6 }} resizeMode="cover" />
        <View style={{ position: "absolute", top: 60, left: 60, right: 60, flexDirection: "row", justifyContent: "space-between" }}>
          <View style={{ paddingHorizontal: 22, paddingVertical: 12, backgroundColor: c.accent }}>
            <Text style={{ color: c.ink, fontSize: m(22), letterSpacing: 4, fontWeight: "900" }}>GRANDE FOIRE</Text>
          </View>
          <Text style={{ color: c.text, fontSize: m(22), letterSpacing: 5, fontWeight: "800" }}>{p.organizer.toUpperCase()}</Text>
        </View>
      </View>
      <View style={{ flex: 1, backgroundColor: c.primary, padding: 70, justifyContent: "space-between" }}>
        <View>
          <Text style={{ color: c.accent, fontSize: m(28), letterSpacing: 6, fontWeight: "800", marginBottom: 20 }}>{p.dateLabel.toUpperCase()} · {p.location.toUpperCase()}</Text>
          <Text style={{ color: c.text, fontSize: t(150), fontWeight: "900", lineHeight: lh(t(140)), letterSpacing: -4 }}>{p.title}</Text>
          <Text style={{ color: c.text, opacity: 0.95, fontSize: m(32), marginTop: 24, lineHeight: lh(t(42)) }}>{p.subtitle}</Text>
        </View>
        <View style={{ borderTopWidth: 3, borderTopColor: c.accent, paddingTop: 22, flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={{ color: c.text, fontSize: m(24) }}>{p.locationAddress}</Text>
          <Text style={{ color: c.accent, fontSize: m(24), fontWeight: "800" }}>ENTRÉE LIBRE</Text>
        </View>
      </View>
    </View>
  );
}
