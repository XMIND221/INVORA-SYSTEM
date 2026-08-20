import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../types";
import { eyebrow, parseTitle } from "../../types";

export default function KitTemplate(props: KitProps) {
  const { title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette } = props;
  const t = parseTitle(title);
  return (
    <View style={[s.root, { backgroundColor: palette.ink }]}>
      <Image source={{ uri: coverUri }} resizeMode="cover" style={s.hero} />
      <View style={s.heroVeil} />
      <View style={s.topBar}>
        <Text style={[s.brand, { color: palette.text, borderColor: palette.text }]}>{organizer.toUpperCase()}</Text>
        <Text style={[s.eyebrow, { color: palette.accent }]}>{eyebrow(dateLabel, location, " · ")}</Text>
      </View>
      <View style={[s.bottom, { backgroundColor: palette.primary }]}>
        <View style={[s.rule, { backgroundColor: palette.accent }]} />
        <Text style={[s.kicker, { color: palette.accent }]}>KEYNOTE · MAIN STAGE</Text>
        <Text style={[s.title, { color: palette.text }]}>{t.lineA}</Text>
        {t.lineB ? <Text style={[s.title, { color: palette.text }]}>{t.lineB}</Text> : null}
        {subtitle ? <Text style={[s.subtitle, { color: palette.text }]}>{subtitle}</Text> : null}
        <View style={s.metaRow}>
          <View style={s.metaCol}>
            <Text style={[s.metaLabel, { color: palette.accent }]}>DATE</Text>
            <Text style={[s.metaValue, { color: palette.text }]}>{dateLabel}</Text>
          </View>
          <View style={s.metaCol}>
            <Text style={[s.metaLabel, { color: palette.accent }]}>LIEU</Text>
            <Text style={[s.metaValue, { color: palette.text }]}>{location}</Text>
            {locationAddress ? <Text style={[s.metaAddr, { color: palette.text }]}>{locationAddress}</Text> : null}
          </View>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { width: 1080, height: 1920, overflow: "hidden", position: "relative" },
  hero: { position: "absolute", top: 0, left: 0, width: 1080, height: 1280, opacity: 0.92 },
  heroVeil: { position: "absolute", top: 0, left: 0, width: 1080, height: 1280, backgroundColor: "rgba(0,0,0,0.18)" },
  topBar: { position: "absolute", top: 60, left: 80, right: 80, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  brand: { fontSize: 22, letterSpacing: 4, fontWeight: "700", borderWidth: 1, paddingHorizontal: 18, paddingVertical: 8 },
  eyebrow: { fontSize: 22, letterSpacing: 4, fontWeight: "600" },
  bottom: { position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: 80, paddingTop: 70, paddingBottom: 90 },
  rule: { width: 120, height: 4, marginBottom: 36 },
  kicker: { fontSize: 22, letterSpacing: 6, fontWeight: "700", marginBottom: 24 },
  title: { fontSize: 124, lineHeight: 124, fontWeight: "800", letterSpacing: -2 },
  subtitle: { marginTop: 28, fontSize: 32, opacity: 0.78, maxWidth: 760 },
  metaRow: { flexDirection: "row", marginTop: 60, gap: 80 },
  metaCol: { flex: 1 },
  metaLabel: { fontSize: 18, letterSpacing: 4, fontWeight: "700", marginBottom: 10 },
  metaValue: { fontSize: 32, fontWeight: "700" },
  metaAddr: { fontSize: 22, marginTop: 6, opacity: 0.75 },
});
