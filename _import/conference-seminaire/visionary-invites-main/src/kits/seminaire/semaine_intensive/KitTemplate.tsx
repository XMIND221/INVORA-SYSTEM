import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../types";
import { eyebrow } from "../../types";

const DAYS = [
  { d: "LUN", t: "Cadrage" },
  { d: "MAR", t: "Méthode" },
  { d: "MER", t: "Atelier" },
  { d: "JEU", t: "Cas réel" },
  { d: "VEN", t: "Restitution" },
];

export default function KitTemplate(props: KitProps) {
  const { title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette } = props;
  return (
    <View style={[s.root, { backgroundColor: palette.surface }]}>
      <View style={s.head}>
        <Text style={[s.brand, { color: palette.primary }]}>{organizer.toUpperCase()}</Text>
        <View style={[s.pill, { backgroundColor: palette.accent }]}>
          <Text style={[s.pillT, { color: palette.surface }]}>5 JOURS INTENSIFS</Text>
        </View>
      </View>
      <Text style={[s.eyebrow, { color: palette.accent }]}>{eyebrow(dateLabel, location, " · ")}</Text>
      <Text style={[s.title, { color: palette.text }]}>{title}</Text>
      {subtitle ? <Text style={[s.sub, { color: palette.primary }]}>{subtitle}</Text> : null}
      <View style={s.band}>
        <Image source={{ uri: coverUri }} resizeMode="cover" style={s.bandImg} />
        <View style={[s.spine, { backgroundColor: palette.accent }]}>
          <Text style={[s.spineT, { color: palette.surface }]}>INTENSIVE · COHORT 2026</Text>
        </View>
      </View>
      <View style={s.days}>
        {DAYS.map((d, i) => (
          <View key={d.d} style={[s.day, { borderColor: palette.primary, backgroundColor: i === 2 ? palette.primary : "transparent" }]}>
            <Text style={[s.dayD, { color: i === 2 ? palette.surface : palette.primary }]}>{d.d}</Text>
            <View style={[s.dayRule, { backgroundColor: i === 2 ? palette.accent : palette.primary, opacity: i === 2 ? 1 : 0.3 }]} />
            <Text style={[s.dayT, { color: i === 2 ? palette.surface : palette.text }]}>{d.t}</Text>
          </View>
        ))}
      </View>
      <View style={s.foot}>
        <View>
          <Text style={[s.fk, { color: palette.accent }]}>LIEU</Text>
          <Text style={[s.fv, { color: palette.text }]}>{location}</Text>
          {locationAddress ? <Text style={[s.fa, { color: palette.primary }]}>{locationAddress}</Text> : null}
        </View>
        <View style={[s.qr, { borderColor: palette.primary }]}>
          <Text style={[s.qrT, { color: palette.primary }]}>RSVP</Text>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { width: 1080, height: 1440, overflow: "hidden", paddingHorizontal: 70, paddingTop: 70, paddingBottom: 70 },
  head: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  brand: { fontSize: 20, letterSpacing: 5, fontWeight: "800" },
  pill: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 999 },
  pillT: { fontSize: 13, letterSpacing: 3, fontWeight: "800" },
  eyebrow: { fontSize: 15, letterSpacing: 5, fontWeight: "800", marginTop: 34 },
  title: { fontSize: 90, lineHeight: 92, fontWeight: "900", letterSpacing: -2, marginTop: 12 },
  sub: { fontSize: 20, marginTop: 12, opacity: 0.75 },
  band: { marginTop: 32, height: 280, position: "relative", overflow: "hidden" },
  bandImg: { width: 940, height: 280 },
  spine: { position: "absolute", left: 0, top: 0, bottom: 0, width: 60, alignItems: "center", justifyContent: "center" },
  spineT: { transform: [{ rotate: "-90deg" }], fontSize: 14, letterSpacing: 5, fontWeight: "800", width: 280, textAlign: "center" },
  days: { flexDirection: "row", marginTop: 36, gap: 14 },
  day: { flex: 1, borderWidth: 2, padding: 18, minHeight: 140 },
  dayD: { fontSize: 22, fontWeight: "900", letterSpacing: 3 },
  dayRule: { width: 28, height: 2, marginVertical: 12 },
  dayT: { fontSize: 16, fontWeight: "700" },
  foot: { marginTop: "auto", flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", paddingTop: 30 },
  fk: { fontSize: 12, letterSpacing: 4, fontWeight: "800", marginBottom: 6 },
  fv: { fontSize: 22, fontWeight: "700" },
  fa: { fontSize: 14, opacity: 0.7, marginTop: 4 },
  qr: { width: 110, height: 110, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  qrT: { fontSize: 18, letterSpacing: 3, fontWeight: "800" },
});
