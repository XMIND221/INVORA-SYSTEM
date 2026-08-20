import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../types";
import { parseTitle } from "../../types";

export default function KitTemplate(props: KitProps) {
  const { title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette } = props;
  const t = parseTitle(title);
  return (
    <View style={[s.root, { backgroundColor: palette.ink }]}>
      <View style={s.photoBox}>
        <Image source={{ uri: coverUri }} resizeMode="cover" style={s.photo} />
        <View style={s.photoVeil} />
      </View>
      <View style={s.sideBar}>
        <Text style={[s.sideT, { color: palette.accent }]}>OFFSITE · EXECUTIVE STRATEGY · 2026</Text>
      </View>
      <View style={s.topRow}>
        <Text style={[s.brand, { color: palette.text }]}>{organizer.toUpperCase()}</Text>
        <Text style={[s.issue, { color: palette.accent }]}>VOL 02 / OFFSITE</Text>
      </View>
      <View style={s.titleZone}>
        <Text style={[s.kicker, { color: palette.accent }]}>3 JOURS · 9 DIRIGEANTS · 1 CAP</Text>
        <Text style={[s.titleHuge, { color: palette.text }]}>{t.lineA}</Text>
        {t.lineB ? <Text style={[s.titleHuge, { color: palette.text }]}>{t.lineB}</Text> : null}
        {subtitle ? <Text style={[s.sub, { color: palette.text }]}>{subtitle}</Text> : null}
      </View>
      <View style={[s.dateBlock, { backgroundColor: palette.accent }]}>
        <Text style={[s.dateK, { color: palette.ink }]}>RDV</Text>
        <Text style={[s.dateV, { color: palette.ink }]}>{dateLabel}</Text>
        <View style={[s.dateRule, { backgroundColor: palette.ink }]} />
        <Text style={[s.dateLoc, { color: palette.ink }]}>{location}</Text>
        {locationAddress ? <Text style={[s.dateAddr, { color: palette.ink }]}>{locationAddress}</Text> : null}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { width: 1080, height: 1920, overflow: "hidden", position: "relative" },
  photoBox: { position: "absolute", top: 0, left: 0, width: 1080, height: 1920 },
  photo: { width: 1080, height: 1920 },
  photoVeil: { position: "absolute", top: 0, left: 0, width: 1080, height: 1920, backgroundColor: "rgba(6,24,42,0.55)" },
  sideBar: { position: "absolute", left: 30, top: 0, bottom: 0, width: 36, justifyContent: "center" },
  sideT: { transform: [{ rotate: "-90deg" }], fontSize: 14, letterSpacing: 6, fontWeight: "800", width: 1000, textAlign: "center" },
  topRow: { position: "absolute", top: 80, left: 110, right: 80, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  brand: { fontSize: 22, letterSpacing: 5, fontWeight: "800" },
  issue: { fontSize: 14, letterSpacing: 4, fontWeight: "800" },
  titleZone: { position: "absolute", left: 110, right: 80, top: 700 },
  kicker: { fontSize: 18, letterSpacing: 5, fontWeight: "800", marginBottom: 26 },
  titleHuge: { fontSize: 140, lineHeight: 138, fontWeight: "900", letterSpacing: -3, fontFamily: "Georgia, serif" },
  sub: { fontSize: 26, marginTop: 24, maxWidth: 700, opacity: 0.85, fontStyle: "italic" },
  dateBlock: { position: "absolute", right: 80, bottom: 100, width: 360, padding: 36 },
  dateK: { fontSize: 13, letterSpacing: 4, fontWeight: "800" },
  dateV: { fontSize: 32, fontWeight: "900", marginTop: 8 },
  dateRule: { width: 40, height: 2, marginVertical: 16 },
  dateLoc: { fontSize: 22, fontWeight: "800" },
  dateAddr: { fontSize: 14, opacity: 0.75, marginTop: 4 },
});
