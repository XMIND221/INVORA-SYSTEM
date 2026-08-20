import { View, Text, Image } from "react-native";
import type { InvoraKitProps as KitProps } from '../../meta';
import { useKitTemplateFont } from '../../kit-template-text';

const W = 1080, H = 1920;

export default function KitTemplate(p: KitProps) {
  const { title: t, meta: m, lineHeight: lh } = useKitTemplateFont();
  const c = p.palette;
  return (
    <View style={{ width: W, height: H, backgroundColor: c.surface }}>
      <View style={{ padding: 80, paddingBottom: 40 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 60 }}>
          <Text style={{ color: c.ink, fontSize: m(22), letterSpacing: 6, fontWeight: "800" }}>{p.organizer.toUpperCase()}</Text>
          <Text style={{ color: c.accent, fontSize: m(22), letterSpacing: 6, fontWeight: "800" }}>RAPPORT · {new Date().getFullYear()}</Text>
        </View>
        <Text style={{ color: c.ink, fontSize: m(26), letterSpacing: 8, marginBottom: 30 }}>{p.dateLabel.toUpperCase()} · {p.location.toUpperCase()}</Text>
        <Text style={{ color: c.ink, fontSize: t(140), fontWeight: "300", lineHeight: lh(t(140)), letterSpacing: -5, fontStyle: "italic" }}>{p.title}</Text>
        <View style={{ width: 120, height: 4, backgroundColor: c.accent, marginVertical: 32 }} />
        <Text style={{ color: c.ink, opacity: 0.75, fontSize: m(30), lineHeight: lh(t(42)), maxWidth: 800 }}>{p.subtitle}</Text>
      </View>
      <View style={{ flex: 1, width: W, overflow: "hidden" }}>
        <Image source={{ uri: p.coverUri }} style={{ width: W, height: "100%" }} resizeMode="cover" />
        <View style={{ position: "absolute", bottom: 40, left: 80, right: 80, flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={{ color: "#fff", fontSize: m(22), fontWeight: "700" }}>{p.locationAddress}</Text>
          <Text style={{ color: "#fff", fontSize: m(22), fontWeight: "700" }}>N° 01</Text>
        </View>
      </View>
    </View>
  );
}
