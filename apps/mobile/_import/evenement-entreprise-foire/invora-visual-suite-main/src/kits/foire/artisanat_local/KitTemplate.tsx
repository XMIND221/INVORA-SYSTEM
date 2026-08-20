import { View, Text, Image } from "react-native";
import type { KitProps } from "../../types";

const W = 1080, H = 1920;

const Diamond = ({ color }: { color: string }) => (
  <View style={{ width: 28, height: 28, backgroundColor: color, transform: [{ rotate: "45deg" }] }} />
);

export default function KitTemplate(p: KitProps) {
  const c = p.palette;
  const tiles = Array.from({ length: 16 });
  return (
    <View style={{ width: W, height: H, backgroundColor: c.surface, padding: 40 }}>
      <View style={{ borderWidth: 4, borderColor: c.accent, flex: 1, padding: 30 }}>
        <View style={{ borderWidth: 2, borderColor: c.accent, flex: 1, padding: 24 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-around", marginBottom: 24 }}>
            {tiles.map((_, i) => <Diamond key={i} color={i % 2 === 0 ? c.accent : c.ink} />)}
          </View>
          <Text style={{ color: c.accent, fontSize: 22, letterSpacing: 8, fontWeight: "800", textAlign: "center" }}>{p.organizer.toUpperCase()}</Text>
          <Text style={{ color: c.ink, fontSize: 80, fontWeight: "300", fontStyle: "italic", textAlign: "center", marginTop: 18, letterSpacing: -1, lineHeight: 84 }}>{p.title}</Text>
          <Text style={{ color: c.ink, opacity: 0.75, fontSize: 22, textAlign: "center", marginTop: 12 }}>{p.subtitle}</Text>
          <View style={{ height: 720, width: "100%", marginTop: 28, borderWidth: 3, borderColor: c.accent, overflow: "hidden" }}>
            <Image source={{ uri: p.coverUri }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-around", marginTop: 24 }}>
            {tiles.map((_, i) => <Diamond key={i} color={i % 2 === 0 ? c.ink : c.accent} />)}
          </View>
          <View style={{ marginTop: "auto", alignItems: "center", gap: 6 }}>
            <Text style={{ color: c.accent, fontSize: 20, letterSpacing: 6, fontWeight: "800" }}>{p.dateLabel.toUpperCase()}</Text>
            <Text style={{ color: c.ink, fontSize: 18 }}>{p.location} · {p.locationAddress}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}
