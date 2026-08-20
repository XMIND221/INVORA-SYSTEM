import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../types";
import { eyebrow } from "../../types";

export default function KitTemplate(props: KitProps) {
  const { title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette } = props;
  return (
    <View style={[s.root, { backgroundColor: palette.surface }]}>
      <View style={[s.frame, { borderColor: palette.primary }]} />
      <View style={[s.frameIn, { borderColor: palette.accent }]} />
      <View style={s.crest}>
        <View style={[s.crestShield, { borderColor: palette.primary }]}>
          <Text style={[s.crestT, { color: palette.primary }]}>F·A</Text>
        </View>
        <Text style={[s.crestOrg, { color: palette.primary }]}>{organizer.toUpperCase()}</Text>
        <Text style={[s.crestSub, { color: palette.accent }]}>FORUM ACADÉMIQUE · MMXXVI</Text>
      </View>
      <View style={s.archWrap}>
        <View style={[s.arch, { backgroundColor: palette.primary }]}>
          <Image source={{ uri: coverUri }} resizeMode="cover" style={s.archImg} />
        </View>
      </View>
      <View style={s.text}>
        <Text style={[s.eyebrow, { color: palette.accent }]}>{eyebrow(dateLabel, location, " · ")}</Text>
        <Text style={[s.title, { color: palette.text }]}>{title}</Text>
        {subtitle ? <Text style={[s.sub, { color: palette.primary }]}>{subtitle}</Text> : null}
        {locationAddress ? <Text style={[s.addr, { color: palette.primary }]}>{locationAddress}</Text> : null}
      </View>
      <Text style={[s.foot, { color: palette.primary }]}>— TENU SOUS LE SCEAU DE LA CONNAISSANCE —</Text>
    </View>
  );
}

const s = StyleSheet.create({
  root: { width: 1080, height: 1440, overflow: "hidden", position: "relative" },
  frame: { position: "absolute", top: 40, left: 40, right: 40, bottom: 40, borderWidth: 2 },
  frameIn: { position: "absolute", top: 56, left: 56, right: 56, bottom: 56, borderWidth: 1 },
  crest: { alignItems: "center", marginTop: 100 },
  crestShield: { width: 90, height: 90, borderWidth: 2, alignItems: "center", justifyContent: "center", transform: [{ rotate: "45deg" }] },
  crestT: { fontSize: 22, fontWeight: "800", letterSpacing: 2, transform: [{ rotate: "-45deg" }], fontFamily: "Georgia, serif" },
  crestOrg: { fontSize: 18, letterSpacing: 5, fontWeight: "700", marginTop: 22 },
  crestSub: { fontSize: 13, letterSpacing: 4, fontWeight: "700", marginTop: 8 },
  archWrap: { alignItems: "center", marginTop: 40 },
  arch: { width: 480, height: 560, borderTopLeftRadius: 240, borderTopRightRadius: 240, overflow: "hidden" },
  archImg: { width: 480, height: 560 },
  text: { paddingHorizontal: 110, alignItems: "center", marginTop: 36 },
  eyebrow: { fontSize: 16, letterSpacing: 5, fontWeight: "700", marginBottom: 14 },
  title: { fontSize: 56, lineHeight: 60, fontWeight: "700", textAlign: "center", letterSpacing: -0.5, fontFamily: "Georgia, serif" },
  sub: { fontSize: 18, marginTop: 14, opacity: 0.78, textAlign: "center", fontStyle: "italic" },
  addr: { fontSize: 14, marginTop: 10, opacity: 0.65, textAlign: "center" },
  foot: { position: "absolute", left: 0, right: 0, bottom: 90, textAlign: "center", fontSize: 12, letterSpacing: 5, fontWeight: "700", opacity: 0.7 },
});
