import { View, Text, Image } from "react-native";
import type { InvoraKitProps as KitProps } from '../../meta';
import { useKitTemplateFont } from '../../kit-template-text';

const W = 1080, H = 1440;

export default function KitTemplate(p: KitProps) {
  const { title: t, meta: m, lineHeight: lh } = useKitTemplateFont();
  const c = p.palette;
  return (
    <View style={{ width: W, height: H, backgroundColor: c.surface, flexDirection: "row" }}>
      <View style={{ width: W * 0.5, height: H, overflow: "hidden" }}>
        <Image source={{ uri: p.coverUri }} style={{ width: W * 0.5, height: H }} resizeMode="cover" />
      </View>
      <View style={{ width: W * 0.5, height: H, padding: 60, justifyContent: "space-between" }}>
        <View>
          <Text style={{ color: c.accent, fontSize: m(16), letterSpacing: 6, fontWeight: "700" }}>LETTRE OUVERTE</Text>
          <View style={{ width: 40, height: 2, backgroundColor: c.accent, marginTop: 12 }} />
        </View>
        <View>
          <Text style={{ color: c.ink, fontSize: t(90), fontWeight: "300", fontStyle: "italic", lineHeight: lh(t(90)), letterSpacing: -2 }}>{p.title}</Text>
          <View style={{ height: 1, backgroundColor: c.accent, marginVertical: 24, width: 80 }} />
          <Text style={{ color: c.ink, fontSize: m(18), lineHeight: lh(m(28)), opacity: 0.8 }}>{p.subtitle}</Text>
          <Text style={{ color: c.ink, fontSize: m(18), lineHeight: lh(m(28)), opacity: 0.8, marginTop: 14 }}>
            Nous vous convions à un moment de partage et de vision pour l'année à venir.
          </Text>
        </View>
        <View style={{ borderTopWidth: 1, borderTopColor: c.accent, paddingTop: 18 }}>
          <Text style={{ color: c.accent, fontSize: m(12), letterSpacing: 4, fontWeight: "700" }}>{p.dateLabel.toUpperCase()} · {p.location.toUpperCase()}</Text>
          <Text style={{ color: c.ink, fontSize: m(14), marginTop: 6, opacity: 0.7 }}>{p.locationAddress}</Text>
          <Text style={{ color: c.ink, fontSize: m(16), marginTop: 12, fontStyle: "italic" }}>— {p.organizer}</Text>
        </View>
      </View>
    </View>
  );
}
