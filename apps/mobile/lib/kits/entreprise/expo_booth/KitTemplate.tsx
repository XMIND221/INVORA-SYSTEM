import { View, Text, Image } from "react-native";
import type { InvoraKitProps as KitProps } from '../../meta';
import { useKitTemplateFont } from '../../kit-template-text';

const W = 1080, H = 1920;

export default function KitTemplate(p: KitProps) {
  const { title: t, meta: m, lineHeight: lh } = useKitTemplateFont();
  const c = p.palette;
  return (
    <View style={{ width: W, height: H, backgroundColor: c.primary, padding: 50 }}>
      <View style={{ flex: 1, borderWidth: 6, borderColor: c.accent, padding: 40 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 30 }}>
          <Text style={{ color: c.accent, fontSize: m(22), letterSpacing: 5, fontWeight: "800" }}>EXPO · STAND</Text>
          <Text style={{ color: c.text, fontSize: m(22), letterSpacing: 5, fontWeight: "800" }}>{p.organizer.toUpperCase()}</Text>
        </View>
        <View style={{ height: H * 0.55, width: "100%", overflow: "hidden" }}>
          <Image source={{ uri: p.coverUri }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
          <View style={{ position: "absolute", top: 20, left: 20, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: c.accent }}>
            <Text style={{ color: c.primary, fontSize: m(16), letterSpacing: 3, fontWeight: "900" }}>HALL B · 24</Text>
          </View>
        </View>
        <View style={{ marginTop: 40 }}>
          <Text style={{ color: c.accent, fontSize: m(24), letterSpacing: 6, fontWeight: "700" }}>{p.dateLabel.toUpperCase()}</Text>
          <Text style={{ color: c.text, fontSize: t(84), fontWeight: "900", lineHeight: lh(t(88)), letterSpacing: -2, marginTop: 16 }}>{p.title}</Text>
          <Text style={{ color: c.text, opacity: 0.8, fontSize: m(26), lineHeight: lh(m(34)), marginTop: 18 }}>{p.subtitle}</Text>
        </View>
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: "auto", borderTopWidth: 2, borderTopColor: c.accent, paddingTop: 20 }}>
          <Text style={{ color: c.text, fontSize: m(18) }}>{p.location}</Text>
          <Text style={{ color: c.text, fontSize: m(18) }}>{p.locationAddress}</Text>
        </View>
      </View>
    </View>
  );
}
