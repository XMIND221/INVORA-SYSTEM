import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../types";
import { eyebrow } from "../../types";

export default function KitTemplate(props: KitProps) {
  const { title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette } = props;
  return (
    <View style={[s.root, { backgroundColor: palette.ink }]}>
      <View style={[s.left, { backgroundColor: palette.surface }]}>
        <Image source={{ uri: coverUri }} resizeMode="cover" style={s.portrait} />
        <View style={[s.leftGrad, { backgroundColor: palette.ink, opacity: 0.35 }]} />
        <View style={[s.leftRule, { backgroundColor: palette.accent }]} />
      </View>
      <View style={[s.right, { backgroundColor: palette.primary }]}>
        <View style={s.headRow}>
          <Text style={[s.brand, { color: palette.accent }]}>{organizer.toUpperCase()}</Text>
          <Text style={[s.id, { color: palette.text }]}>#SPK-026</Text>
        </View>
        <Text style={[s.role, { color: palette.accent }]}>SPEAKER</Text>
        <Text style={[s.name, { color: palette.text }]}>{title}</Text>
        {subtitle ? <Text style={[s.sub, { color: palette.text }]}>{subtitle}</Text> : null}
        <View style={[s.divider, { backgroundColor: palette.text, opacity: 0.15 }]} />
        <View style={s.metaBlock}>
          <Text style={[s.metaK, { color: palette.accent }]}>SESSION</Text>
          <Text style={[s.metaV, { color: palette.text }]}>{eyebrow(dateLabel, location, " · ")}</Text>
          {locationAddress ? <Text style={[s.metaAddr, { color: palette.text }]}>{locationAddress}</Text> : null}
        </View>
        <View style={s.footer}>
          <View>
            <Text style={[s.footK, { color: palette.text, opacity: 0.5 }]}>ACCESS</Text>
            <Text style={[s.footV, { color: palette.accent }]}>STAGE · GREEN ROOM</Text>
          </View>
          <View style={[s.dot, { borderColor: palette.accent }]}>
            <Text style={[s.dotT, { color: palette.accent }]}>SPK</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { width: 1032, height: 650, flexDirection: "row", overflow: "hidden" },
  left: { width: 420, height: 650, position: "relative" },
  portrait: { width: 420, height: 650 },
  leftGrad: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  leftRule: { position: "absolute", top: 0, right: 0, width: 6, height: 650 },
  right: { flex: 1, paddingHorizontal: 56, paddingVertical: 48, justifyContent: "space-between" },
  headRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  brand: { fontSize: 16, letterSpacing: 4, fontWeight: "700" },
  id: { fontSize: 14, letterSpacing: 2, opacity: 0.6 },
  role: { fontSize: 14, letterSpacing: 6, fontWeight: "700", marginTop: 24 },
  name: { fontSize: 56, fontWeight: "800", marginTop: 8, lineHeight: 60 },
  sub: { fontSize: 18, opacity: 0.75, marginTop: 10 },
  divider: { height: 1, marginVertical: 20 },
  metaBlock: {},
  metaK: { fontSize: 12, letterSpacing: 3, fontWeight: "700", marginBottom: 6 },
  metaV: { fontSize: 20, fontWeight: "600" },
  metaAddr: { fontSize: 14, opacity: 0.65, marginTop: 4 },
  footer: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  footK: { fontSize: 11, letterSpacing: 3 },
  footV: { fontSize: 16, fontWeight: "700", letterSpacing: 2, marginTop: 4 },
  dot: { width: 86, height: 86, borderRadius: 43, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  dotT: { fontSize: 18, fontWeight: "800", letterSpacing: 3 },
});
