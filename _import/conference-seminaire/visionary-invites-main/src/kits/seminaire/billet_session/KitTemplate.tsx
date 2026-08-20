import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../types";

export default function KitTemplate(props: KitProps) {
  const { title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette } = props;
  return (
    <View style={[s.root, { backgroundColor: palette.surface }]}>
      <View style={[s.stub, { backgroundColor: palette.primary }]}>
        <Text style={[s.stubK, { color: palette.accent }]}>SESSION</Text>
        <Text style={[s.stubN, { color: palette.text }]}>S·07</Text>
        <View style={[s.stubRule, { backgroundColor: palette.accent }]} />
        <Text style={[s.stubFoot, { color: palette.text }]}>SALLE BAOBAB</Text>
      </View>
      <View style={s.tear}>
        {Array.from({ length: 20 }).map((_, i) => (
          <View key={i} style={[s.tearDot, { backgroundColor: palette.primary }]} />
        ))}
      </View>
      <View style={s.mid}>
        <Text style={[s.org, { color: palette.primary }]}>{organizer.toUpperCase()}</Text>
        <Text style={[s.title, { color: palette.ink }]} numberOfLines={2}>{title}</Text>
        {subtitle ? <Text style={[s.sub, { color: palette.primary }]}>{subtitle}</Text> : null}
        <View style={[s.divider, { backgroundColor: palette.primary, opacity: 0.25 }]} />
        <View style={s.metaRow}>
          <Meta k="DATE" v={dateLabel} c={palette.accent} t={palette.ink} />
          <Meta k="LIEU" v={location} c={palette.accent} t={palette.ink} />
          {locationAddress ? <Meta k="ADRESSE" v={locationAddress} c={palette.accent} t={palette.ink} small /> : null}
        </View>
      </View>
      <View style={s.photoCol}>
        <Image source={{ uri: coverUri }} resizeMode="cover" style={s.photo} />
        <View style={[s.photoTag, { borderColor: palette.accent }]}>
          <Text style={[s.photoTagT, { color: palette.text }]}>ENTRÉE</Text>
        </View>
      </View>
    </View>
  );
}

function Meta({ k, v, c, t, small }: { k: string; v: string; c: string; t: string; small?: boolean }) {
  return (
    <View style={{ marginRight: 28, flexShrink: 1 }}>
      <Text style={[s.mk, { color: c }]}>{k}</Text>
      <Text style={[s.mv, { color: t, fontSize: small ? 14 : 18 }]} numberOfLines={2}>{v}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  root: { width: 1200, height: 500, flexDirection: "row", overflow: "hidden" },
  stub: { width: 210, padding: 32, justifyContent: "space-between" },
  stubK: { fontSize: 12, letterSpacing: 4, fontWeight: "800" },
  stubN: { fontSize: 70, fontWeight: "900", letterSpacing: -2 },
  stubRule: { width: 50, height: 3 },
  stubFoot: { fontSize: 14, letterSpacing: 3, fontWeight: "700", opacity: 0.85 },
  tear: { width: 4, justifyContent: "space-around", alignItems: "center" },
  tearDot: { width: 4, height: 10, borderRadius: 2, opacity: 0.35 },
  mid: { flex: 1, padding: 40, justifyContent: "center" },
  org: { fontSize: 13, letterSpacing: 5, fontWeight: "800", marginBottom: 8 },
  title: { fontSize: 36, lineHeight: 40, fontWeight: "800", letterSpacing: -0.5, fontFamily: "Georgia, serif" },
  sub: { fontSize: 15, marginTop: 6, opacity: 0.78, fontStyle: "italic" },
  divider: { height: 1, marginVertical: 18 },
  metaRow: { flexDirection: "row", flexWrap: "wrap" },
  mk: { fontSize: 10, letterSpacing: 3, fontWeight: "800", marginBottom: 3 },
  mv: { fontWeight: "700" },
  photoCol: { width: 340, position: "relative" },
  photo: { width: 340, height: 500 },
  photoTag: { position: "absolute", top: 28, right: 28, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 6 },
  photoTagT: { fontSize: 12, letterSpacing: 3, fontWeight: "800" },
});
