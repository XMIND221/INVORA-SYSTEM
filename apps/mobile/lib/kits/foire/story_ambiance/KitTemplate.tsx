import { View, Text, Image } from "react-native";
import type { InvoraKitProps as KitProps } from '../../meta';
import { useKitTemplateFont } from '../../kit-template-text';

const W = 1080, H = 1920;

export default function KitTemplate(p: KitProps) {
  const { title: t, meta: m, lineHeight: lh } = useKitTemplateFont();
  const c = p.palette;
  return (
    <View style={{ width: W, height: H, backgroundColor: c.primary }}>
      <Image source={{ uri: p.coverUri }} style={{ position: "absolute", width: W, height: H }} resizeMode="cover" />
      <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: H * 0.55, backgroundColor: "rgba(0,0,0,0.7)" }} />
      <View style={{ position: "absolute", left: 0, right: 0, top: 0, height: 200, backgroundColor: "rgba(0,0,0,0.4)" }} />
      <View style={{ position: "absolute", top: 80, left: 60, right: 60, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text style={{ color: c.text, fontSize: m(24), letterSpacing: 6, fontWeight: "800" }}>{p.organizer.toUpperCase()}</Text>
        <View style={{ paddingHorizontal: 18, paddingVertical: 10, backgroundColor: c.accent, borderRadius: 999 }}>
          <Text style={{ color: c.primary, fontSize: m(18), letterSpacing: 3, fontWeight: "900" }}>● AMBIANCE</Text>
        </View>
      </View>
      <View style={{ position: "absolute", bottom: 120, left: 70, right: 70 }}>
        <Text style={{ color: c.accent, fontSize: m(28), letterSpacing: 6, fontWeight: "800", marginBottom: 18 }}>{p.dateLabel.toUpperCase()} · {p.location.toUpperCase()}</Text>
        <Text style={{ color: c.text, fontSize: t(130), fontWeight: "900", letterSpacing: -3, lineHeight: lh(t(124)) }}>{p.title}</Text>
        <Text style={{ color: c.text, opacity: 0.9, fontSize: m(30), marginTop: 22, lineHeight: lh(m(38)) }}>{p.subtitle}</Text>
        <Text style={{ color: c.text, opacity: 0.7, fontSize: m(20), marginTop: 18 }}>{p.locationAddress}</Text>
      </View>
    </View>
  );
}
