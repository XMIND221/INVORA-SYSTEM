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
      <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: H * 0.55, backgroundColor: "rgba(0,0,0,0.55)" }} />
      <View style={{ position: "absolute", top: 70, right: 70, paddingHorizontal: 28, paddingVertical: 16, borderWidth: 2, borderColor: c.accent }}>
        <Text style={{ color: c.accent, fontSize: m(22), letterSpacing: 4, fontWeight: "700" }}>TEAM OFFSITE</Text>
      </View>
      <View style={{ position: "absolute", top: 70, left: 70 }}>
        <Text style={{ color: c.text, fontSize: m(24), letterSpacing: 5, fontWeight: "600" }}>{p.organizer.toUpperCase()}</Text>
      </View>
      <View style={{ position: "absolute", bottom: 100, left: 80, right: 80 }}>
        <Text style={{ color: c.accent, fontSize: m(26), letterSpacing: 6, marginBottom: 24 }}>
          {p.dateLabel.toUpperCase()} | {p.location.toUpperCase()}
        </Text>
        <Text style={{ color: c.text, fontSize: t(120), fontWeight: "300", lineHeight: lh(t(120)), letterSpacing: -3, fontStyle: "italic" }}>
          {p.title}
        </Text>
        <Text style={{ color: c.text, opacity: 0.9, fontSize: m(34), marginTop: 32, lineHeight: lh(t(44)), maxWidth: 700 }}>
          {p.subtitle}
        </Text>
        <View style={{ marginTop: 40, flexDirection: "row", alignItems: "center", gap: 20 }}>
          <View style={{ width: 60, height: 2, backgroundColor: c.accent }} />
          <Text style={{ color: c.text, fontSize: m(22) }}>{p.locationAddress}</Text>
        </View>
      </View>
    </View>
  );
}
