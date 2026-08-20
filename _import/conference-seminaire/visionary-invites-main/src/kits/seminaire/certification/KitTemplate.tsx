import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../types";

export default function KitTemplate(props: KitProps) {
  const { title, subtitle, dateLabel, location, coverUri, organizer, palette } = props;
  return (
    <View style={[s.root, { backgroundColor: palette.primary }]}>
      <View style={[s.frame, { borderColor: palette.accent }]} />
      <View style={s.head}>
        <Text style={[s.org, { color: palette.accent }]}>{organizer.toUpperCase()}</Text>
        <Text style={[s.cert, { color: palette.text }]}>CERTIFICATION · 2026</Text>
      </View>
      <View style={s.body}>
        <View style={s.left}>
          <View style={[s.octa, { backgroundColor: palette.accent }]}>
            <View style={[s.octaIn, { backgroundColor: palette.ink }]}>
              <Image source={{ uri: coverUri }} resizeMode="cover" style={s.octaImg} />
            </View>
          </View>
          <Text style={[s.octaCap, { color: palette.accent }]}>SCEAU N° 0428</Text>
        </View>
        <View style={s.right}>
          <Text style={[s.kicker, { color: palette.accent }]}>NIVEAU EXPERT · VALIDÉ</Text>
          <Text style={[s.title, { color: palette.text }]} numberOfLines={2}>{title}</Text>
          {subtitle ? <Text style={[s.sub, { color: palette.text }]}>{subtitle}</Text> : null}
          <View style={[s.divider, { backgroundColor: palette.accent, opacity: 0.5 }]} />
          <View style={s.row}>
            <View style={s.col}>
              <Text style={[s.k, { color: palette.accent }]}>DÉLIVRÉ LE</Text>
              <Text style={[s.v, { color: palette.text }]}>{dateLabel}</Text>
            </View>
            <View style={s.col}>
              <Text style={[s.k, { color: palette.accent }]}>SESSION</Text>
              <Text style={[s.v, { color: palette.text }]}>{location}</Text>
            </View>
          </View>
        </View>
      </View>
      <View style={s.foot}>
        <Text style={[s.footT, { color: palette.text, opacity: 0.6 }]}>VÉRIFICATION : invora.app/cert/0428</Text>
        <Text style={[s.footT, { color: palette.accent }]}>★ ★ ★ ★ ★</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { width: 1032, height: 650, overflow: "hidden", padding: 32, position: "relative" },
  frame: { position: "absolute", top: 18, left: 18, right: 18, bottom: 18, borderWidth: 1 },
  head: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingTop: 8 },
  org: { fontSize: 16, letterSpacing: 5, fontWeight: "800" },
  cert: { fontSize: 12, letterSpacing: 4, fontWeight: "800", opacity: 0.85 },
  body: { flexDirection: "row", flex: 1, paddingHorizontal: 20, paddingTop: 28, alignItems: "center" },
  left: { width: 240, alignItems: "center" },
  octa: { width: 200, height: 200, transform: [{ rotate: "45deg" }], padding: 8, alignItems: "center", justifyContent: "center" },
  octaIn: { width: 184, height: 184, overflow: "hidden", alignItems: "center", justifyContent: "center" },
  octaImg: { width: 240, height: 240, transform: [{ rotate: "-45deg" }] },
  octaCap: { marginTop: 18, fontSize: 12, letterSpacing: 4, fontWeight: "800" },
  right: { flex: 1, paddingLeft: 30 },
  kicker: { fontSize: 11, letterSpacing: 4, fontWeight: "800", marginBottom: 10 },
  title: { fontSize: 38, lineHeight: 42, fontWeight: "800", letterSpacing: -0.5, fontFamily: "Georgia, serif" },
  sub: { fontSize: 15, fontStyle: "italic", marginTop: 8, opacity: 0.8 },
  divider: { height: 1, marginVertical: 18 },
  row: { flexDirection: "row" },
  col: { flex: 1 },
  k: { fontSize: 10, letterSpacing: 3, fontWeight: "800", marginBottom: 4 },
  v: { fontSize: 18, fontWeight: "700" },
  foot: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 8 },
  footT: { fontSize: 11, letterSpacing: 2, fontWeight: "700" },
});
