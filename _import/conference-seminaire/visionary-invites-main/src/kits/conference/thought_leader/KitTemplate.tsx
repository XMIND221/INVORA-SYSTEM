import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../types";
import { eyebrow } from "../../types";

export default function KitTemplate(props: KitProps) {
  const { title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette } = props;
  return (
    <View style={[s.root, { backgroundColor: palette.surface }]}>
      <View style={s.left}>
        <Image source={{ uri: coverUri }} resizeMode="cover" style={s.portrait} />
        <View style={[s.tag, { backgroundColor: palette.accent }]}>
          <Text style={[s.tagT, { color: palette.surface }]}>IN CONVERSATION</Text>
        </View>
      </View>
      <View style={s.right}>
        <Text style={[s.brand, { color: palette.primary }]}>{organizer.toUpperCase()}</Text>
        <View style={[s.thinRule, { backgroundColor: palette.primary }]} />
        <Text style={[s.issue, { color: palette.accent }]}>VOL. 07 · ÉDITION SPÉCIALE</Text>
        <Text style={[s.title, { color: palette.ink }]}>{title}</Text>
        {subtitle ? <Text style={[s.lede, { color: palette.primary }]}>« {subtitle} »</Text> : null}
        <View style={[s.divider, { backgroundColor: palette.primary, opacity: 0.2 }]} />
        <View style={s.metaCol}>
          <Text style={[s.metaK, { color: palette.accent }]}>QUAND</Text>
          <Text style={[s.metaV, { color: palette.ink }]}>{eyebrow(dateLabel, location, " · ")}</Text>
          {locationAddress ? <Text style={[s.metaAddr, { color: palette.primary }]}>{locationAddress}</Text> : null}
        </View>
        <Text style={[s.footN, { color: palette.primary }]}>N° INV-2026 · CONVERSATION ÉDITORIALE</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { width: 1080, height: 1440, flexDirection: "row", overflow: "hidden" },
  left: { width: 540, height: 1440, position: "relative" },
  portrait: { width: 540, height: 1440 },
  tag: { position: "absolute", left: 0, bottom: 80, paddingHorizontal: 24, paddingVertical: 14 },
  tagT: { fontSize: 16, letterSpacing: 4, fontWeight: "800" },
  right: { flex: 1, paddingHorizontal: 60, paddingVertical: 80 },
  brand: { fontSize: 18, letterSpacing: 5, fontWeight: "800" },
  thinRule: { width: 80, height: 2, marginTop: 18, marginBottom: 18 },
  issue: { fontSize: 13, letterSpacing: 5, fontWeight: "700", marginBottom: 60 },
  title: { fontSize: 72, lineHeight: 76, fontWeight: "800", letterSpacing: -1.5, fontFamily: "Georgia, serif" },
  lede: { fontSize: 22, fontStyle: "italic", marginTop: 32, lineHeight: 32, opacity: 0.8 },
  divider: { height: 1, marginVertical: 40 },
  metaCol: {},
  metaK: { fontSize: 12, letterSpacing: 4, fontWeight: "800", marginBottom: 6 },
  metaV: { fontSize: 22, fontWeight: "700" },
  metaAddr: { fontSize: 15, opacity: 0.7, marginTop: 4 },
  footN: { position: "absolute", left: 60, bottom: 60, fontSize: 11, letterSpacing: 3, opacity: 0.6 },
});
