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
      <View style={{ position: "absolute", top: 0, left: 0, right: 0, height: 280, backgroundColor: "rgba(0,0,0,0.45)" }} />
      <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 460, backgroundColor: "rgba(0,0,0,0.65)" }} />
      <View style={{ position: "absolute", top: 90, left: 60, right: 60, flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={{ color: c.text, fontSize: m(28), letterSpacing: 6, fontWeight: "800" }}>{p.organizer.toUpperCase()}</Text>
        <View style={{ paddingHorizontal: 20, paddingVertical: 10, backgroundColor: c.accent }}>
          <Text style={{ color: c.primary, fontSize: m(22), letterSpacing: 4, fontWeight: "800" }}>LIVE</Text>
        </View>
      </View>
      <View style={{ position: "absolute", top: 180, left: 60 }}>
        <Text style={{ color: c.text, opacity: 0.85, fontSize: m(26), letterSpacing: 8 }}>CULTURE · {new Date().getFullYear()}</Text>
      </View>
      <View style={{ position: "absolute", bottom: 90, left: 60, right: 60 }}>
        <View style={{ width: 100, height: 4, backgroundColor: c.accent, marginBottom: 28 }} />
        <Text style={{ color: c.text, fontSize: t(110), fontWeight: "900", letterSpacing: -3, lineHeight: lh(t(108)) }}>{p.title}</Text>
        <Text style={{ color: c.text, opacity: 0.85, fontSize: m(32), marginTop: 24, lineHeight: lh(t(42)) }}>{p.subtitle}</Text>
        <Text style={{ color: c.accent, fontSize: m(24), letterSpacing: 5, fontWeight: "700", marginTop: 28 }}>
          {p.dateLabel.toUpperCase()} · {p.location.toUpperCase()}
        </Text>
      </View>
    </View>
  );
}
