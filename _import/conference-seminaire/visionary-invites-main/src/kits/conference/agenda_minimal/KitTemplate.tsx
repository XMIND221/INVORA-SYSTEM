import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../types";
import { eyebrow } from "../../types";

const SLOTS = [
  { t: "08:30", l: "Accueil & café" },
  { t: "09:30", l: "Keynote d'ouverture" },
  { t: "11:00", l: "Panel — IA & Souveraineté" },
  { t: "14:00", l: "Ateliers parallèles" },
  { t: "17:00", l: "Cocktail networking" },
];

export default function KitTemplate(props: KitProps) {
  const { title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette } = props;
  return (
    <View style={[s.root, { backgroundColor: palette.surface }]}>
      <View style={s.band}>
        <Image source={{ uri: coverUri }} resizeMode="cover" style={s.bandImg} />
      </View>
      <View style={s.body}>
        <View style={s.header}>
          <Text style={[s.brand, { color: palette.primary }]}>{organizer.toUpperCase()}</Text>
          <Text style={[s.eyebrow, { color: palette.accent }]}>{eyebrow(dateLabel, location, " | ")}</Text>
        </View>
        <Text style={[s.title, { color: palette.ink }]}>{title}</Text>
        {subtitle ? <Text style={[s.sub, { color: palette.primary }]}>{subtitle}</Text> : null}
        <View style={[s.rule, { backgroundColor: palette.ink }]} />
        <Text style={[s.section, { color: palette.primary }]}>PROGRAMME</Text>
        <View style={s.list}>
          {SLOTS.map((row, i) => (
            <View key={i} style={[s.row, { borderColor: palette.ink }]}>
              <Text style={[s.time, { color: palette.accent }]}>{row.t}</Text>
              <Text style={[s.label, { color: palette.ink }]}>{row.l}</Text>
            </View>
          ))}
        </View>
        <View style={s.footer}>
          <Text style={[s.fLoc, { color: palette.ink }]}>{location}</Text>
          {locationAddress ? <Text style={[s.fAddr, { color: palette.primary }]}>{locationAddress}</Text> : null}
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { width: 1080, height: 1440, overflow: "hidden" },
  band: { width: 1080, height: 380 },
  bandImg: { width: 1080, height: 380 },
  body: { paddingHorizontal: 90, paddingTop: 60, paddingBottom: 70, flex: 1 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 36 },
  brand: { fontSize: 18, letterSpacing: 5, fontWeight: "700" },
  eyebrow: { fontSize: 16, letterSpacing: 4, fontWeight: "700" },
  title: { fontSize: 84, lineHeight: 88, fontWeight: "800", letterSpacing: -1.5 },
  sub: { fontSize: 24, marginTop: 14, opacity: 0.75 },
  rule: { height: 2, marginVertical: 36 },
  section: { fontSize: 16, letterSpacing: 6, fontWeight: "700", marginBottom: 18 },
  list: {},
  row: { flexDirection: "row", alignItems: "center", paddingVertical: 22, borderTopWidth: 1 },
  time: { width: 160, fontSize: 28, fontWeight: "800", letterSpacing: 1 },
  label: { fontSize: 26, fontWeight: "600", flex: 1 },
  footer: { marginTop: "auto", paddingTop: 30 },
  fLoc: { fontSize: 26, fontWeight: "700" },
  fAddr: { fontSize: 18, opacity: 0.7, marginTop: 4 },
});
