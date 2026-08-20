import { View, Text, Image } from "react-native";
import type { InvoraKitProps as KitProps } from '../../meta';
import { useKitTemplateFont } from '../../kit-template-text';

const W = 1080, H = 1920;

export default function KitTemplate(p: KitProps) {
  const { title: t, meta: m, lineHeight: lh } = useKitTemplateFont();
  const c = p.palette;
  return (
    <View style={{ width: W, height: H, backgroundColor: c.surface, flexDirection: "row" }}>
      <View style={{ width: 160, height: H, backgroundColor: c.accent, padding: 30, justifyContent: "space-between", alignItems: "center" }}>
        <Text style={{ color: c.surface, fontSize: m(18), letterSpacing: 6, fontWeight: "800" }}>N°01</Text>
        <View style={{ transform: [{ rotate: "-90deg" }], width: H - 280, alignItems: "center" }}>
          <Text style={{ color: c.surface, fontSize: t(72), fontWeight: "300", fontStyle: "italic", letterSpacing: -1 }}>
            {p.title}
          </Text>
        </View>
        <Text style={{ color: c.surface, fontSize: m(14), letterSpacing: 4, fontWeight: "800" }}>{new Date().getFullYear()}</Text>
      </View>
      <View style={{ flex: 1, height: H, padding: 50, justifyContent: "space-between" }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={{ color: c.ink, fontSize: m(18), letterSpacing: 5, fontWeight: "800" }}>{p.organizer.toUpperCase()}</Text>
          <Text style={{ color: c.accent, fontSize: m(18), letterSpacing: 5, fontWeight: "800" }}>VINTAGE FAIR</Text>
        </View>
        <View style={{ flex: 1, marginVertical: 30, borderWidth: 3, borderColor: c.ink, overflow: "hidden" }}>
          <Image source={{ uri: p.coverUri }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
          <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(165, 63, 31, 0.05)" }} />
        </View>
        <View>
          <View style={{ width: 80, height: 3, backgroundColor: c.accent, marginBottom: 16 }} />
          <Text style={{ color: c.accent, fontSize: m(22), letterSpacing: 6, fontWeight: "800" }}>{p.dateLabel.toUpperCase()}</Text>
          <Text style={{ color: c.ink, fontSize: m(26), marginTop: 12, lineHeight: lh(m(34)) }}>{p.subtitle}</Text>
          <Text style={{ color: c.ink, opacity: 0.7, fontSize: m(18), marginTop: 10 }}>{p.location} — {p.locationAddress}</Text>
        </View>
      </View>
    </View>
  );
}
