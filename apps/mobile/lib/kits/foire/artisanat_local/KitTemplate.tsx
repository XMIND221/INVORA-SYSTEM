import { View, Text, Image } from "react-native";
import type { InvoraKitProps as KitProps } from '../../meta';
import { useKitTemplateFont } from '../../kit-template-text';

const W = 1080, H = 1920;

const Diamond = ({ color }: { color: string }) => (
  <View style={{ width: 28, height: 28, backgroundColor: color, transform: [{ rotate: "45deg" }] }} />
);

export default function KitTemplate(p: KitProps) {
  const { title: t, meta: m, lineHeight: lh } = useKitTemplateFont();
  const c = p.palette;
  const tiles = Array.from({ length: 16 });
  return (
    <View style={{ width: W, height: H, backgroundColor: c.surface, padding: 40 }}>
      <View style={{ borderWidth: 4, borderColor: c.accent, flex: 1, padding: 30 }}>
        <View style={{ borderWidth: 2, borderColor: c.accent, flex: 1, padding: 24 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-around", marginBottom: 24 }}>
            {tiles.map((_, i) => <Diamond key={i} color={i % 2 === 0 ? c.accent : c.ink} />)}
          </View>
          <Text style={{ color: c.accent, fontSize: m(22), letterSpacing: 8, fontWeight: "800", textAlign: "center" }}>{p.organizer.toUpperCase()}</Text>
          <Text style={{ color: c.ink, fontSize: t(80), fontWeight: "300", fontStyle: "italic", textAlign: "center", marginTop: 18, letterSpacing: -1, lineHeight: lh(t(84)) }}>{p.title}</Text>
          <Text style={{ color: c.ink, opacity: 0.75, fontSize: m(22), textAlign: "center", marginTop: 12 }}>{p.subtitle}</Text>
          <View style={{ height: 720, width: "100%", marginTop: 28, borderWidth: 3, borderColor: c.accent, overflow: "hidden" }}>
            <Image source={{ uri: p.coverUri }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-around", marginTop: 24 }}>
            {tiles.map((_, i) => <Diamond key={i} color={i % 2 === 0 ? c.ink : c.accent} />)}
          </View>
          <View style={{ marginTop: "auto", alignItems: "center", gap: 6 }}>
            <Text style={{ color: c.accent, fontSize: m(20), letterSpacing: 6, fontWeight: "800" }}>{p.dateLabel.toUpperCase()}</Text>
            <Text style={{ color: c.ink, fontSize: m(18) }}>{p.location} · {p.locationAddress}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}
