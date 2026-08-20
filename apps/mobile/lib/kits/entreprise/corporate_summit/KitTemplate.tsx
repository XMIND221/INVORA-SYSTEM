import { View, Text, Image, StyleSheet } from "react-native";
import type { InvoraKitProps as KitProps } from '../../meta';
import { useKitTemplateFont } from '../../kit-template-text';

const W = 1080, H = 1920;

export default function KitTemplate(p: KitProps) {
  const { title: t, meta: m, lineHeight: lh } = useKitTemplateFont();
  const c = p.palette;
  return (
    <View style={[styles.root, { width: W, height: H, backgroundColor: c.primary }]}>
      <View style={{ height: H * 0.62, width: W, overflow: "hidden" }}>
        <Image source={{ uri: p.coverUri }} style={{ width: W, height: H * 0.62 }} resizeMode="cover" />
        <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.25)" }} />
        <View style={{ position: "absolute", top: 60, left: 60, right: 60, flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={{ color: c.text, fontSize: m(22), letterSpacing: 6, fontWeight: "600" }}>{p.organizer.toUpperCase()}</Text>
          <Text style={{ color: c.accent, fontSize: m(22), letterSpacing: 6, fontWeight: "600" }}>SUMMIT · {new Date().getFullYear()}</Text>
        </View>
      </View>
      <View style={{ flex: 1, paddingHorizontal: 80, paddingTop: 80 }}>
        <View style={{ width: 80, height: 3, backgroundColor: c.accent, marginBottom: 40 }} />
        <Text style={{ color: c.accent, fontSize: m(26), letterSpacing: 8, marginBottom: 24, fontWeight: "700" }}>
          {p.dateLabel.toUpperCase()} · {p.location.toUpperCase()}
        </Text>
        <Text style={{ color: c.text, fontSize: t(96), fontWeight: "800", lineHeight: lh(t(100)), letterSpacing: -2 }}>
          {p.title}
        </Text>
        <Text style={{ color: c.text, opacity: 0.85, fontSize: t(36), marginTop: 28, lineHeight: lh(t(46)) }}>
          {p.subtitle}
        </Text>
        <View style={{ position: "absolute", bottom: 80, left: 80, right: 80, flexDirection: "row", justifyContent: "space-between", borderTopWidth: 1, borderTopColor: c.accent, paddingTop: 28 }}>
          <Text style={{ color: c.text, fontSize: m(24) }}>{p.locationAddress}</Text>
          <Text style={{ color: c.accent, fontSize: m(24), fontWeight: "700" }}>{p.organizer}</Text>
        </View>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({ root: { position: "relative" } });
