import { View, Text, Image } from "react-native";
import type { InvoraKitProps as KitProps } from '../../meta';
import { useKitTemplateFont } from '../../kit-template-text';

const W = 1080, H = 1920;

export default function KitTemplate(p: KitProps) {
  const { title: t, meta: m, lineHeight: lh } = useKitTemplateFont();
  const c = p.palette;
  return (
    <View style={{ width: W, height: H, backgroundColor: c.primary }}>
      <View style={{ height: H * 0.68, padding: 70, justifyContent: "space-between" }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text style={{ color: c.accent, fontSize: m(28), letterSpacing: 6, fontWeight: "900" }}>{p.organizer.toUpperCase()}</Text>
          <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: c.accent }} />
        </View>
        <View>
          <Text style={{ color: c.accent, fontSize: m(28), letterSpacing: 8, fontWeight: "900", marginBottom: 24 }}>{p.dateLabel.toUpperCase()}</Text>
          <Text style={{ color: c.text, fontSize: t(170), fontWeight: "900", letterSpacing: -5, lineHeight: lh(t(158)) }}>{p.title}</Text>
          <Text style={{ color: c.text, opacity: 0.95, fontSize: m(32), marginTop: 24, lineHeight: lh(t(40)) }}>{p.subtitle}</Text>
        </View>
        <Text style={{ color: c.text, opacity: 0.85, fontSize: m(22) }}>{p.location.toUpperCase()} · {p.locationAddress}</Text>
      </View>
      <View style={{ flex: 1, width: W, padding: 70, paddingTop: 0 }}>
        <View style={{ flex: 1, overflow: "hidden", borderTopWidth: 8, borderTopColor: c.accent }}>
          <Image source={{ uri: p.coverUri }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
        </View>
      </View>
    </View>
  );
}
