import { View, Text, Image } from "react-native";
import type { InvoraKitProps as KitProps } from '../../meta';
import { useKitTemplateFont } from '../../kit-template-text';

const W = 1080, H = 1440;

export default function KitTemplate(p: KitProps) {
  const { title: t, meta: m, lineHeight: lh } = useKitTemplateFont();
  const c = p.palette;
  return (
    <View style={{ width: W, height: H, backgroundColor: c.surface, padding: 60, alignItems: "center" }}>
      <Text style={{ color: c.accent, fontSize: m(18), letterSpacing: 8, fontWeight: "700", marginTop: 10 }}>{p.organizer.toUpperCase()}</Text>
      <View style={{ flexDirection: "row", alignItems: "center", marginTop: 14, gap: 14 }}>
        <View style={{ width: 60, height: 1, backgroundColor: c.accent }} />
        <Text style={{ color: c.ink, fontSize: m(14), letterSpacing: 6, fontStyle: "italic" }}>VOUS ÊTES CONVIÉ</Text>
        <View style={{ width: 60, height: 1, backgroundColor: c.accent }} />
      </View>
      <View style={{ width: 560, height: 720, borderRadius: 280, overflow: "hidden", borderWidth: 6, borderColor: c.accent, marginTop: 30 }}>
        <Image source={{ uri: p.coverUri }} style={{ width: 560, height: 720 }} resizeMode="cover" />
      </View>
      <Text style={{ color: c.ink, fontSize: t(72), fontWeight: "300", fontStyle: "italic", marginTop: 28, letterSpacing: -1, textAlign: "center", lineHeight: lh(t(76)) }}>{p.title}</Text>
      <Text style={{ color: c.ink, opacity: 0.7, fontSize: m(20), marginTop: 10, textAlign: "center", maxWidth: 700 }}>{p.subtitle}</Text>
      <View style={{ width: 100, height: 2, backgroundColor: c.accent, marginTop: 24 }} />
      <Text style={{ color: c.accent, fontSize: m(20), letterSpacing: 6, fontWeight: "800", marginTop: 16 }}>{p.dateLabel.toUpperCase()}</Text>
      <Text style={{ color: c.ink, fontSize: m(16), marginTop: 8, opacity: 0.75 }}>{p.location} · {p.locationAddress}</Text>
    </View>
  );
}
