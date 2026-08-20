import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../types";
import { eyebrow } from "../../types";

const STEPS = [
  { n: "I", l: "Diagnostic & posture" },
  { n: "II", l: "Outils & cadres" },
  { n: "III", l: "Mise en situation" },
  { n: "IV", l: "Restitution croisée" },
  { n: "V", l: "Engagement personnel" },
];

export default function KitTemplate(props: KitProps) {
  const { title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette } = props;
  return (
    <View style={[s.root, { backgroundColor: palette.surface }]}>
      <View style={s.heroBox}>
        <Image source={{ uri: coverUri }} resizeMode="cover" style={s.hero} />
        <View style={s.heroVeil} />
        <View style={s.heroText}>
          <Text style={[s.org, { color: palette.accent }]}>{organizer.toUpperCase()}</Text>
          <Text style={[s.title, { color: palette.surface }]}>{title}</Text>
          {subtitle ? <Text style={[s.sub, { color: palette.surface }]}>{subtitle}</Text> : null}
        </View>
      </View>
      <View style={s.body}>
        <View style={s.headRow}>
          <Text style={[s.eyebrow, { color: palette.primary }]}>{eyebrow(dateLabel, location, " · ")}</Text>
          <Text style={[s.tag, { color: palette.accent }]}>PARCOURS · 5 TEMPS</Text>
        </View>
        <View style={[s.timeline, { borderColor: palette.primary }]}>
          {STEPS.map((st, i) => (
            <View key={st.n} style={s.tRow}>
              <View style={[s.tDot, { backgroundColor: palette.accent }]} />
              <Text style={[s.tN, { color: palette.primary }]}>{st.n}.</Text>
              <Text style={[s.tL, { color: palette.text }]}>{st.l}</Text>
            </View>
          ))}
        </View>
        {locationAddress ? <Text style={[s.addr, { color: palette.primary }]}>{location} — {locationAddress}</Text> : null}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { width: 1080, height: 1440, overflow: "hidden" },
  heroBox: { width: 1080, height: 580, position: "relative" },
  hero: { width: 1080, height: 580 },
  heroVeil: { position: "absolute", top: 0, left: 0, width: 1080, height: 580, backgroundColor: "rgba(15,58,46,0.45)" },
  heroText: { position: "absolute", left: 80, right: 80, bottom: 60 },
  org: { fontSize: 16, letterSpacing: 5, fontWeight: "800", marginBottom: 12 },
  title: { fontSize: 70, lineHeight: 74, fontWeight: "800", letterSpacing: -1, fontFamily: "Georgia, serif" },
  sub: { fontSize: 20, marginTop: 12, opacity: 0.9 },
  body: { flex: 1, paddingHorizontal: 80, paddingTop: 50, paddingBottom: 60 },
  headRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 30 },
  eyebrow: { fontSize: 15, letterSpacing: 4, fontWeight: "800" },
  tag: { fontSize: 13, letterSpacing: 4, fontWeight: "800" },
  timeline: { paddingLeft: 28, borderLeftWidth: 2 },
  tRow: { flexDirection: "row", alignItems: "center", paddingVertical: 18, gap: 16 },
  tDot: { width: 14, height: 14, borderRadius: 7, marginLeft: -36 },
  tN: { width: 50, fontSize: 22, fontWeight: "800", fontFamily: "Georgia, serif" },
  tL: { fontSize: 24, fontWeight: "600", flex: 1 },
  addr: { fontSize: 14, marginTop: "auto", opacity: 0.7 },
});
