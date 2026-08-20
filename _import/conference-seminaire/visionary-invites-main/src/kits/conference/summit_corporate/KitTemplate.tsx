import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../types";
import { eyebrow, parseTitle } from "../../types";

export default function KitTemplate(props: KitProps) {
  const { title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette } = props;
  const t = parseTitle(title);
  return (
    <View style={[s.root, { backgroundColor: palette.primary }]}>
      <View style={s.head}>
        <View style={[s.logoBox, { borderColor: palette.accent }]}>
          <Text style={[s.logoT, { color: palette.accent }]}>{organizer.split(" ").map((w) => w[0]).join("").slice(0, 3).toUpperCase()}</Text>
        </View>
        <View style={s.headRight}>
          <Text style={[s.org, { color: palette.text }]}>{organizer}</Text>
          <Text style={[s.tag, { color: palette.accent }]}>EXECUTIVE SUMMIT</Text>
        </View>
      </View>
      <View style={s.center}>
        <View style={[s.serifRule, { backgroundColor: palette.accent }]} />
        <Text style={[s.eyebrow, { color: palette.accent }]}>{eyebrow(dateLabel, location, " · ")}</Text>
        <Text style={[s.title, { color: palette.text }]}>{t.lineA}</Text>
        {t.lineB ? <Text style={[s.title, { color: palette.text }]}>{t.lineB}</Text> : null}
        {subtitle ? <Text style={[s.sub, { color: palette.text }]}>{subtitle}</Text> : null}
      </View>
      <View style={s.venue}>
        <Image source={{ uri: coverUri }} resizeMode="cover" style={s.venueImg} />
        <View style={s.venueVeil} />
        <View style={s.venueFoot}>
          <Text style={[s.venueLoc, { color: palette.text }]}>{location.toUpperCase()}</Text>
          {locationAddress ? <Text style={[s.venueAddr, { color: palette.text }]}>{locationAddress}</Text> : null}
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { width: 1080, height: 1920, overflow: "hidden" },
  head: { paddingHorizontal: 90, paddingTop: 80, flexDirection: "row", alignItems: "center", gap: 28 },
  logoBox: { width: 110, height: 110, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  logoT: { fontSize: 36, fontWeight: "800", letterSpacing: 2 },
  headRight: { flex: 1 },
  org: { fontSize: 24, fontWeight: "700" },
  tag: { fontSize: 16, letterSpacing: 5, fontWeight: "700", marginTop: 6 },
  center: { paddingHorizontal: 90, marginTop: 110 },
  serifRule: { width: 90, height: 3, marginBottom: 40 },
  eyebrow: { fontSize: 22, letterSpacing: 6, fontWeight: "700", marginBottom: 30 },
  title: { fontSize: 116, lineHeight: 118, fontWeight: "800", letterSpacing: -2, fontFamily: "Georgia, serif" },
  sub: { fontSize: 28, marginTop: 30, opacity: 0.8, maxWidth: 820 },
  venue: { position: "absolute", left: 0, right: 0, bottom: 0, height: 640 },
  venueImg: { width: 1080, height: 640 },
  venueVeil: { position: "absolute", top: 0, left: 0, width: 1080, height: 640, backgroundColor: "rgba(0,0,0,0.32)" },
  venueFoot: { position: "absolute", left: 90, right: 90, bottom: 80 },
  venueLoc: { fontSize: 36, letterSpacing: 4, fontWeight: "800" },
  venueAddr: { fontSize: 20, opacity: 0.85, marginTop: 8 },
});
