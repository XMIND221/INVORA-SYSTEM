import { View, Text, Image } from "react-native";
import type { InvoraKitProps as KitProps } from '../../meta';
import { useKitTemplateFont } from '../../kit-template-text';

const W = 1200, H = 500;

export default function KitTemplate(p: KitProps) {
  const { title: t, meta: m, lineHeight: lh } = useKitTemplateFont();
  const c = p.palette;
  return (
    <View style={{ width: W, height: H, backgroundColor: c.primary, flexDirection: "row" }}>
      <View style={{ width: 380, height: H, overflow: "hidden" }}>
        <Image source={{ uri: p.coverUri }} style={{ width: 380, height: H }} resizeMode="cover" />
        <View style={{ position: "absolute", bottom: 20, left: 20, paddingHorizontal: 14, paddingVertical: 6, backgroundColor: c.accent }}>
          <Text style={{ color: c.primary, fontSize: m(12), letterSpacing: 3, fontWeight: "800" }}>CONVENTION</Text>
        </View>
      </View>
      <View style={{ flex: 1, padding: 38, justifyContent: "space-between" }}>
        <View>
          <Text style={{ color: c.accent, fontSize: m(12), letterSpacing: 4, fontWeight: "800" }}>{p.organizer.toUpperCase()} · BILLET</Text>
          <Text style={{ color: c.text, fontSize: t(42), fontWeight: "800", marginTop: 8, letterSpacing: -1, lineHeight: lh(t(44)) }}>{p.title}</Text>
          <Text style={{ color: c.text, opacity: 0.6, fontSize: m(16), marginTop: 6 }}>{p.subtitle}</Text>
        </View>
        <View style={{ flexDirection: "row", gap: 32 }}>
          <View><Text style={{ color: c.text, opacity: 0.5, fontSize: m(10), letterSpacing: 2 }}>DATE</Text><Text style={{ color: c.text, fontSize: m(18), fontWeight: "700", marginTop: 4 }}>{p.dateLabel}</Text></View>
          <View><Text style={{ color: c.text, opacity: 0.5, fontSize: m(10), letterSpacing: 2 }}>LIEU</Text><Text style={{ color: c.text, fontSize: m(18), fontWeight: "700", marginTop: 4 }}>{p.location}</Text></View>
          <View><Text style={{ color: c.text, opacity: 0.5, fontSize: m(10), letterSpacing: 2 }}>ADRESSE</Text><Text style={{ color: c.text, fontSize: m(14), marginTop: 4, maxWidth: 220 }}>{p.locationAddress}</Text></View>
        </View>
      </View>
      <View style={{ width: 2, height: H, borderStyle: "dashed", borderLeftWidth: 2, borderLeftColor: c.ink, opacity: 0.3 }} />
      <View style={{ width: 160, height: H, backgroundColor: c.surface, padding: 24, justifyContent: "space-between" }}>
        <Text style={{ color: c.accent, fontSize: m(11), letterSpacing: 3, fontWeight: "800" }}>SOUCHE</Text>
        <View>
          <Text style={{ color: c.ink, fontSize: m(14), fontWeight: "800" }}>{p.dateLabel}</Text>
          <Text style={{ color: c.ink, fontSize: m(12), marginTop: 4 }}>{p.location}</Text>
        </View>
        <Text style={{ color: c.ink, fontSize: m(28), fontWeight: "900", letterSpacing: 4 }}>A·12</Text>
      </View>
    </View>
  );
}
