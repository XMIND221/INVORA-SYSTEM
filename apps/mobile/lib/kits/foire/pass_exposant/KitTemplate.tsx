import { View, Text, Image } from "react-native";
import type { InvoraKitProps as KitProps } from '../../meta';
import { useKitTemplateFont } from '../../kit-template-text';

const W = 1032, H = 650;

export default function KitTemplate(p: KitProps) {
  const { title: t, meta: m, lineHeight: lh } = useKitTemplateFont();
  const c = p.palette;
  return (
    <View style={{ width: W, height: H, backgroundColor: c.surface, flexDirection: "row" }}>
      <View style={{ width: W / 2, height: H, overflow: "hidden" }}>
        <Image source={{ uri: p.coverUri }} style={{ width: W / 2, height: H }} resizeMode="cover" />
        <View style={{ position: "absolute", top: 20, left: 20, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: c.accent }}>
          <Text style={{ color: c.ink, fontSize: m(12), letterSpacing: 3, fontWeight: "900" }}>EXPOSANT</Text>
        </View>
      </View>
      <View style={{ width: W / 2, height: H, backgroundColor: c.primary, padding: 36, justifyContent: "space-between" }}>
        <View>
          <Text style={{ color: c.accent, fontSize: m(12), letterSpacing: 4, fontWeight: "800" }}>{p.organizer.toUpperCase()}</Text>
          <Text style={{ color: c.text, fontSize: t(38), fontWeight: "800", marginTop: 10, lineHeight: lh(t(42)), letterSpacing: -1 }}>{p.title}</Text>
          <Text style={{ color: c.text, opacity: 0.85, fontSize: m(16), marginTop: 8 }}>{p.subtitle}</Text>
        </View>
        <View style={{ borderTopWidth: 1, borderTopColor: c.accent, paddingTop: 16, gap: 8 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={{ color: c.accent, fontSize: m(11), letterSpacing: 3 }}>DATE</Text>
            <Text style={{ color: c.text, fontSize: m(14), fontWeight: "700" }}>{p.dateLabel}</Text>
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={{ color: c.accent, fontSize: m(11), letterSpacing: 3 }}>LIEU</Text>
            <Text style={{ color: c.text, fontSize: m(14), fontWeight: "700" }}>{p.location}</Text>
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={{ color: c.accent, fontSize: m(11), letterSpacing: 3 }}>STAND</Text>
            <Text style={{ color: c.accent, fontSize: m(18), fontWeight: "900" }}>E·47</Text>
          </View>
        </View>
      </View>
    </View>
  );
}
