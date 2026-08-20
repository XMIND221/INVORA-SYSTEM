import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../types";

const MODULES = [
  { n: "01", l: "Cadrage stratégique" },
  { n: "02", l: "Atelier prototypage" },
  { n: "03", l: "Restitution & feuille de route" },
];

export default function KitTemplate(props: KitProps) {
  const { title, subtitle, dateLabel, location, coverUri, organizer, palette } = props;
  return (
    <View style={[s.root, { backgroundColor: palette.surface }]}>
      <View style={s.left}>
        <Image source={{ uri: coverUri }} resizeMode="cover" style={s.img} />
        <View style={[s.leftFoot, { backgroundColor: palette.ink, opacity: 0.6 }]} />
        <View style={s.leftBadge}>
          <Text style={[s.leftKick, { color: palette.accent }]}>FOCUS · 12 PLACES</Text>
          <Text style={[s.leftOrg, { color: palette.text }]}>{organizer}</Text>
        </View>
      </View>
      <View style={[s.right, { backgroundColor: palette.primary }]}>
        <View>
          <Text style={[s.eyebrow, { color: palette.accent }]}>ATELIER FERMÉ</Text>
          <Text style={[s.title, { color: palette.text }]} numberOfLines={2}>{title}</Text>
          {subtitle ? <Text style={[s.sub, { color: palette.text }]}>{subtitle}</Text> : null}
        </View>
        <View style={s.mods}>
          {MODULES.map((m) => (
            <View key={m.n} style={[s.mod, { borderColor: palette.text }]}>
              <Text style={[s.modN, { color: palette.accent }]}>{m.n}</Text>
              <Text style={[s.modL, { color: palette.text }]}>{m.l}</Text>
            </View>
          ))}
        </View>
        <View style={s.foot}>
          <Text style={[s.fT, { color: palette.accent }]}>{dateLabel.toUpperCase()}</Text>
          <Text style={[s.fT, { color: palette.text }]}>{location.toUpperCase()}</Text>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { width: 1032, height: 650, flexDirection: "row", overflow: "hidden" },
  left: { width: 360, height: 650, position: "relative" },
  img: { width: 360, height: 650 },
  leftFoot: { position: "absolute", left: 0, right: 0, bottom: 0, height: 180 },
  leftBadge: { position: "absolute", left: 28, right: 28, bottom: 28 },
  leftKick: { fontSize: 12, letterSpacing: 4, fontWeight: "800", marginBottom: 6 },
  leftOrg: { fontSize: 22, fontWeight: "800" },
  right: { flex: 1, padding: 48, justifyContent: "space-between" },
  eyebrow: { fontSize: 13, letterSpacing: 5, fontWeight: "800", marginBottom: 12 },
  title: { fontSize: 44, lineHeight: 48, fontWeight: "800", letterSpacing: -0.5 },
  sub: { fontSize: 16, opacity: 0.75, marginTop: 8 },
  mods: { marginVertical: 14 },
  mod: { flexDirection: "row", alignItems: "center", paddingVertical: 14, borderTopWidth: 1, opacity: 0.95 },
  modN: { width: 60, fontSize: 22, fontWeight: "800", fontFamily: "Menlo, ui-monospace, monospace" },
  modL: { fontSize: 18, fontWeight: "600" },
  foot: { flexDirection: "row", justifyContent: "space-between", paddingTop: 14, borderTopWidth: 1, borderColor: "rgba(255,255,255,0.18)" },
  fT: { fontSize: 14, letterSpacing: 3, fontWeight: "800" },
});
