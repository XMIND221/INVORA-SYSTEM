import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../types";

export default function KitTemplate(props: KitProps) {
  const { title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette } = props;
  return (
    <View style={[s.root, { backgroundColor: palette.surface }]}>
      <View style={s.head}>
        <Text style={[s.org, { color: palette.primary }]}>{organizer.toUpperCase()}</Text>
        <Text style={[s.num, { color: palette.accent }]}>N° 014 / 2026</Text>
      </View>
      <View style={[s.rule, { backgroundColor: palette.primary }]} />
      <Text style={[s.salut, { color: palette.primary }]}>Aux membres du cercle,</Text>
      <Text style={[s.body, { color: palette.text }]}>
        Vous êtes convié·e à prendre part à la session restreinte qui se tiendra dans un cadre choisi pour la qualité de ses échanges.
      </Text>
      <View style={s.photoBox}>
        <Image source={{ uri: coverUri }} resizeMode="cover" style={s.photo} />
      </View>
      <Text style={[s.title, { color: palette.text }]}>{title}</Text>
      {subtitle ? <Text style={[s.sub, { color: palette.primary }]}>{subtitle}</Text> : null}
      <View style={s.table}>
        <Row k="LE" v={dateLabel} c={palette.accent} t={palette.text} />
        <Row k="À" v={location} c={palette.accent} t={palette.text} />
        {locationAddress ? <Row k="" v={locationAddress} c={palette.accent} t={palette.text} faded /> : null}
        <Row k="DRESS" v="Tenue de ville" c={palette.accent} t={palette.text} />
      </View>
      <Text style={[s.sign, { color: palette.primary }]}>— Signé : Bureau Exécutif</Text>
    </View>
  );
}

function Row({ k, v, c, t, faded }: { k: string; v: string; c: string; t: string; faded?: boolean }) {
  return (
    <View style={s.row}>
      <Text style={[s.rowK, { color: c }]}>{k}</Text>
      <Text style={[s.rowV, { color: t, opacity: faded ? 0.65 : 1, fontSize: faded ? 16 : 22, fontWeight: faded ? "500" : "700" }]}>{v}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  root: { width: 1080, height: 1440, overflow: "hidden", paddingHorizontal: 100, paddingTop: 80, paddingBottom: 80 },
  head: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  org: { fontSize: 18, letterSpacing: 5, fontWeight: "800" },
  num: { fontSize: 14, letterSpacing: 3, fontWeight: "700" },
  rule: { height: 1, marginVertical: 30 },
  salut: { fontSize: 22, fontStyle: "italic", marginBottom: 14, fontFamily: "Georgia, serif" },
  body: { fontSize: 20, lineHeight: 30, opacity: 0.85, fontFamily: "Georgia, serif" },
  photoBox: { width: 880, height: 360, marginTop: 36, overflow: "hidden" },
  photo: { width: 880, height: 360 },
  title: { fontSize: 56, lineHeight: 58, fontWeight: "700", marginTop: 40, letterSpacing: -1, fontFamily: "Georgia, serif" },
  sub: { fontSize: 18, fontStyle: "italic", marginTop: 10, opacity: 0.75 },
  table: { marginTop: 30 },
  row: { flexDirection: "row", paddingVertical: 8, alignItems: "baseline" },
  rowK: { width: 90, fontSize: 11, letterSpacing: 4, fontWeight: "800" },
  rowV: { fontSize: 22, fontWeight: "700" },
  sign: { marginTop: "auto", fontSize: 14, letterSpacing: 3, fontStyle: "italic", opacity: 0.7 },
});
