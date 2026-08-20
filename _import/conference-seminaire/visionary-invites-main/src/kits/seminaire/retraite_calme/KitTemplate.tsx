import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../types";
import { eyebrow } from "../../types";

export default function KitTemplate(props: KitProps) {
  const { title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette } = props;
  return (
    <View style={[s.root, { backgroundColor: palette.surface }]}>
      <View style={s.head}>
        <Text style={[s.org, { color: palette.primary }]}>{organizer.toUpperCase()}</Text>
        <View style={[s.dotRule, { backgroundColor: palette.accent }]} />
        <Text style={[s.kicker, { color: palette.accent }]}>RETRAITE · CIRCLE FERMÉ</Text>
      </View>
      <View style={s.ovalWrap}>
        <View style={[s.oval, { borderColor: palette.accent }]}>
          <Image source={{ uri: coverUri }} resizeMode="cover" style={s.ovalImg} />
        </View>
        <Text style={[s.ovalCap, { color: palette.primary }]}>{eyebrow(dateLabel, location, " · ")}</Text>
      </View>
      <View style={s.body}>
        <Text style={[s.title, { color: palette.text }]}>{title}</Text>
        {subtitle ? <Text style={[s.sub, { color: palette.primary }]}>{subtitle}</Text> : null}
      </View>
      <View style={s.foot}>
        <View style={s.footCol}>
          <Text style={[s.fK, { color: palette.accent }]}>LIEU</Text>
          <Text style={[s.fV, { color: palette.text }]}>{location}</Text>
          {locationAddress ? <Text style={[s.fA, { color: palette.primary }]}>{locationAddress}</Text> : null}
        </View>
        <View style={s.footCol}>
          <Text style={[s.fK, { color: palette.accent }]}>FORMAT</Text>
          <Text style={[s.fV, { color: palette.text }]}>Résidentiel · 3 jours</Text>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { width: 1080, height: 1920, overflow: "hidden", paddingHorizontal: 90, paddingTop: 90, paddingBottom: 90 },
  head: { alignItems: "center" },
  org: { fontSize: 22, letterSpacing: 6, fontWeight: "800" },
  dotRule: { width: 60, height: 2, marginVertical: 18 },
  kicker: { fontSize: 14, letterSpacing: 6, fontWeight: "700" },
  ovalWrap: { alignItems: "center", marginTop: 80 },
  oval: { width: 720, height: 940, borderRadius: 360, borderWidth: 4, overflow: "hidden" },
  ovalImg: { width: 712, height: 932, borderRadius: 360 },
  ovalCap: { fontSize: 16, letterSpacing: 5, fontWeight: "700", marginTop: 30 },
  body: { marginTop: 50, alignItems: "center", paddingHorizontal: 30 },
  title: { fontSize: 80, lineHeight: 84, fontWeight: "700", textAlign: "center", letterSpacing: -1.5, fontFamily: "Georgia, serif" },
  sub: { fontSize: 22, marginTop: 18, textAlign: "center", opacity: 0.78, fontStyle: "italic" },
  foot: { marginTop: "auto", flexDirection: "row", justifyContent: "space-between" },
  footCol: { flex: 1 },
  fK: { fontSize: 12, letterSpacing: 4, fontWeight: "800", marginBottom: 6 },
  fV: { fontSize: 22, fontWeight: "700" },
  fA: { fontSize: 14, opacity: 0.7, marginTop: 4 },
});
