import { View, Text, Image } from "react-native";
import type { InvoraKitProps as KitProps } from '../../meta';
import { useKitTemplateFont } from '../../kit-template-text';

const W = 1032, H = 650;

export default function KitTemplate(p: KitProps) {
  const { title: t, meta: m, lineHeight: lh } = useKitTemplateFont();
  const c = p.palette;
  const R = 220;
  return (
    <View style={{ width: W, height: H, backgroundColor: c.primary, flexDirection: "row", padding: 50 }}>
      <View style={{ width: R, height: R, borderRadius: R / 2, overflow: "hidden", borderWidth: 4, borderColor: c.accent, alignSelf: "center" }}>
        <Image source={{ uri: p.coverUri }} style={{ width: R, height: R }} resizeMode="cover" />
      </View>
      <View style={{ flex: 1, paddingLeft: 50, justifyContent: "center" }}>
        <Text style={{ color: c.accent, fontSize: m(14), letterSpacing: 5, fontWeight: "800" }}>{p.organizer.toUpperCase()} · PASS</Text>
        <Text style={{ color: c.text, fontSize: t(48), fontWeight: "800", marginTop: 12, letterSpacing: -1, lineHeight: lh(t(52)) }}>{p.title}</Text>
        <Text style={{ color: c.text, opacity: 0.7, fontSize: m(18), marginTop: 8 }}>{p.subtitle}</Text>
        <View style={{ height: 1, backgroundColor: c.text, opacity: 0.15, marginVertical: 22 }} />
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <View>
            <Text style={{ color: c.text, opacity: 0.5, fontSize: m(11), letterSpacing: 3 }}>DATE</Text>
            <Text style={{ color: c.text, fontSize: m(18), fontWeight: "700", marginTop: 4 }}>{p.dateLabel}</Text>
          </View>
          <View>
            <Text style={{ color: c.text, opacity: 0.5, fontSize: m(11), letterSpacing: 3 }}>LIEU</Text>
            <Text style={{ color: c.text, fontSize: m(18), fontWeight: "700", marginTop: 4 }}>{p.location}</Text>
          </View>
          <View>
            <Text style={{ color: c.text, opacity: 0.5, fontSize: m(11), letterSpacing: 3 }}>ACCÈS</Text>
            <Text style={{ color: c.accent, fontSize: m(18), fontWeight: "800", marginTop: 4 }}>STAFF</Text>
          </View>
        </View>
      </View>
    </View>
  );
}
