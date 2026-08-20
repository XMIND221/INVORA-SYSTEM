import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../types";

export default function KitTemplate(props: KitProps) {
  const { title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette } = props;
  return (
    <View style={[s.root, { backgroundColor: palette.surface }]}>
      <View style={s.photoCol}>
        <Image source={{ uri: coverUri }} resizeMode="cover" style={s.photo} />
        <View style={[s.photoTag, { backgroundColor: palette.accent }]}>
          <Text style={[s.photoTagT, { color: palette.ink }]}>ACCES</Text>
        </View>
      </View>
      <View style={[s.mid, { backgroundColor: palette.surface }]}>
        <Text style={[s.eyebrow, { color: palette.accent }]}>BILLET · ENTRÉE GÉNÉRALE</Text>
        <Text style={[s.title, { color: palette.ink }]} numberOfLines={2}>{title}</Text>
        {subtitle ? <Text style={[s.sub, { color: palette.primary }]}>{subtitle}</Text> : null}
        <View style={s.metaRow}>
          <Meta k="DATE" v={dateLabel} c={palette.accent} t={palette.ink} />
          <Meta k="LIEU" v={location} c={palette.accent} t={palette.ink} />
          <Meta k="ORG." v={organizer} c={palette.accent} t={palette.ink} />
        </View>
        {locationAddress ? <Text style={[s.addr, { color: palette.primary }]}>{locationAddress}</Text> : null}
      </View>
      <View style={s.tear}>
        {Array.from({ length: 18 }).map((_, i) => (
          <View key={i} style={[s.tearDot, { backgroundColor: palette.primary }]} />
        ))}
      </View>
      <View style={[s.stub, { backgroundColor: palette.primary }]}>
        <Text style={[s.stubLabel, { color: palette.accent }]}>N°</Text>
        <Text style={[s.stubN, { color: palette.text }]}>00428</Text>
        <View style={[s.stubRule, { backgroundColor: palette.accent }]} />
        <Text style={[s.stubFoot, { color: palette.text }]}>SEAT · A·12</Text>
      </View>
    </View>
  );
}

function Meta({ k, v, c, t }: { k: string; v: string; c: string; t: string }) {
  return (
    <View style={{ marginRight: 36 }}>
      <Text style={[s.mk, { color: c }]}>{k}</Text>
      <Text style={[s.mv, { color: t }]}>{v}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  root: { width: 1200, height: 500, flexDirection: "row", overflow: "hidden" },
  photoCol: { width: 360, height: 500, position: "relative" },
  photo: { width: 360, height: 500 },
  photoTag: { position: "absolute", top: 28, left: 28, paddingHorizontal: 14, paddingVertical: 8 },
  photoTagT: { fontSize: 14, fontWeight: "800", letterSpacing: 3 },
  mid: { flex: 1, paddingHorizontal: 50, paddingVertical: 46 },
  eyebrow: { fontSize: 14, letterSpacing: 4, fontWeight: "800", marginBottom: 14 },
  title: { fontSize: 44, lineHeight: 48, fontWeight: "800", letterSpacing: -0.5 },
  sub: { fontSize: 16, marginTop: 8, opacity: 0.7 },
  metaRow: { flexDirection: "row", marginTop: 30 },
  mk: { fontSize: 11, letterSpacing: 3, fontWeight: "800", marginBottom: 4 },
  mv: { fontSize: 18, fontWeight: "700" },
  addr: { fontSize: 13, opacity: 0.65, marginTop: 16 },
  tear: { width: 4, height: 500, justifyContent: "space-around", alignItems: "center" },
  tearDot: { width: 4, height: 10, borderRadius: 2, opacity: 0.4 },
  stub: { width: 220, height: 500, padding: 32, justifyContent: "space-between" },
  stubLabel: { fontSize: 14, letterSpacing: 3, fontWeight: "800" },
  stubN: { fontSize: 60, fontWeight: "900", letterSpacing: -1 },
  stubRule: { width: 50, height: 3 },
  stubFoot: { fontSize: 14, letterSpacing: 3, fontWeight: "700", opacity: 0.8 },
});
