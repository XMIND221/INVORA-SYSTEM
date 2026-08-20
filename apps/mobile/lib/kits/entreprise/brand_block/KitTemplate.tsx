import { View, Text, Image } from "react-native";
import type { InvoraKitProps as KitProps } from '../../meta';
import { useKitTemplateFont } from '../../kit-template-text';

const W = 1032, H = 650;

export default function KitTemplate(p: KitProps) {
  const { title: t, meta: m, lineHeight: lh } = useKitTemplateFont();
  const c = p.palette;
  return (
    <View style={{ width: W, height: H, backgroundColor: c.surface, flexDirection: "row" }}>
      <View style={{ width: W * 0.6, height: H, backgroundColor: c.primary, padding: 50, justifyContent: "space-between" }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <View style={{ width: 32, height: 32, backgroundColor: c.accent }} />
          <Text style={{ color: c.text, fontSize: m(16), letterSpacing: 4, fontWeight: "800" }}>{p.organizer.toUpperCase()}</Text>
        </View>
        <View>
          <Text style={{ color: c.accent, fontSize: m(16), letterSpacing: 4, fontWeight: "800", marginBottom: 14 }}>{p.dateLabel.toUpperCase()} · {p.location.toUpperCase()}</Text>
          <Text style={{ color: c.text, fontSize: t(64), fontWeight: "800", lineHeight: lh(t(64)), letterSpacing: -1 }}>{p.title}</Text>
          <Text style={{ color: c.text, opacity: 0.85, fontSize: m(20), marginTop: 14, lineHeight: lh(m(28)), maxWidth: 480 }}>{p.subtitle}</Text>
        </View>
        <Text style={{ color: c.text, opacity: 0.7, fontSize: m(14) }}>{p.locationAddress}</Text>
      </View>
      <View style={{ flex: 1, height: H, padding: 36 }}>
        <View style={{ flex: 1, overflow: "hidden", borderRadius: 6 }}>
          <Image source={{ uri: p.coverUri }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
        </View>
      </View>
    </View>
  );
}
