import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../types";
import { eyebrow } from "../../types";

export default function KitTemplate(props: KitProps) {
  const { title, subtitle, dateLabel, location, coverUri, organizer, palette } = props;
  return (
    <View style={[s.root, { backgroundColor: palette.primary }]}>
      <View style={[s.frame, { borderColor: palette.accent }]} />
      <View style={s.left}>
        <View style={[s.medOuter, { borderColor: palette.accent }]}>
          <View style={[s.medInner, { borderColor: palette.accent }]}>
            <Image source={{ uri: coverUri }} resizeMode="cover" style={s.medImg} />
          </View>
        </View>
        <Text style={[s.medCap, { color: palette.accent }]}>CIRCULUS</Text>
      </View>
      <View style={s.right}>
        <Text style={[s.org, { color: palette.accent }]}>{organizer.toUpperCase()}</Text>
        <View style={[s.thinRule, { backgroundColor: palette.accent, opacity: 0.6 }]} />
        <Text style={[s.eyebrow, { color: palette.text }]}>CERCLE FERMÉ · ACCÈS NOMINATIF</Text>
        <Text style={[s.title, { color: palette.text }]} numberOfLines={2}>{title}</Text>
        {subtitle ? <Text style={[s.sub, { color: palette.text }]}>{subtitle}</Text> : null}
        <View style={[s.divider, { backgroundColor: palette.text, opacity: 0.15 }]} />
        <Text style={[s.metaV, { color: palette.text }]}>{eyebrow(dateLabel, location, " · ")}</Text>
        <Text style={[s.sign, { color: palette.accent }]}>— sceau du mentor —</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { width: 1032, height: 650, flexDirection: "row", overflow: "hidden" },
  frame: { position: "absolute", top: 22, left: 22, right: 22, bottom: 22, borderWidth: 1, opacity: 0.7 },
  left: { width: 360, alignItems: "center", justifyContent: "center" },
  medOuter: { width: 280, height: 280, borderRadius: 140, borderWidth: 2, padding: 14, alignItems: "center", justifyContent: "center" },
  medInner: { width: 248, height: 248, borderRadius: 124, borderWidth: 1, overflow: "hidden" },
  medImg: { width: 246, height: 246, borderRadius: 123 },
  medCap: { marginTop: 20, fontSize: 14, letterSpacing: 6, fontWeight: "800", fontFamily: "Georgia, serif" },
  right: { flex: 1, paddingHorizontal: 50, paddingVertical: 60 },
  org: { fontSize: 16, letterSpacing: 5, fontWeight: "800" },
  thinRule: { width: 50, height: 1, marginVertical: 14 },
  eyebrow: { fontSize: 11, letterSpacing: 4, fontWeight: "800", opacity: 0.7, marginBottom: 18 },
  title: { fontSize: 44, lineHeight: 48, fontWeight: "700", letterSpacing: -0.5, fontFamily: "Georgia, serif" },
  sub: { fontSize: 16, fontStyle: "italic", marginTop: 10, opacity: 0.8 },
  divider: { height: 1, marginVertical: 22 },
  metaV: { fontSize: 18, fontWeight: "700", letterSpacing: 2 },
  sign: { marginTop: 30, fontSize: 12, letterSpacing: 4, fontStyle: "italic" },
});
