import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../types";
import { eyebrow } from "../../types";

export default function KitTemplate(props: KitProps) {
  const { title, subtitle, dateLabel, location, coverUri, organizer, palette } = props;
  return (
    <View style={[s.root, { backgroundColor: palette.ink }]}>
      <Image source={{ uri: coverUri }} resizeMode="cover" style={s.hero} />
      <View style={s.veil} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <View key={i} style={[s.scan, { top: 300 + i * 240, backgroundColor: palette.accent }]} />
      ))}
      <View style={[s.glitch, { backgroundColor: palette.accent }]} />
      <View style={[s.header, { borderColor: palette.accent }]}>
        <Text style={[s.prompt, { color: palette.accent }]}>~ {organizer.toLowerCase().replace(/\s+/g, "_")} $</Text>
        <Text style={[s.headDot, { color: palette.accent }]}>●  ●  ●</Text>
      </View>
      <View style={s.mid}>
        <Text style={[s.line, { color: palette.accent }]}>{">"} init {eyebrow(dateLabel, location, " · ")}</Text>
        <Text style={[s.line, { color: palette.text }]}>{">"} loading manifesto.txt</Text>
        <View style={s.titleBlock}>
          <Text style={[s.titleAcc, { color: palette.accent }]}>// </Text>
          <Text style={[s.title, { color: palette.text }]}>{title}</Text>
        </View>
        {subtitle ? <Text style={[s.sub, { color: palette.text }]}>{subtitle}</Text> : null}
      </View>
      <View style={s.foot}>
        <View style={[s.cursor, { backgroundColor: palette.accent }]} />
        <Text style={[s.footT, { color: palette.accent }]}>execute --enter</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { width: 1080, height: 1920, overflow: "hidden", position: "relative" },
  hero: { position: "absolute", top: 0, left: 0, width: 1080, height: 1920, opacity: 0.55 },
  veil: { position: "absolute", top: 0, left: 0, width: 1080, height: 1920, backgroundColor: "rgba(2,6,23,0.55)" },
  scan: { position: "absolute", left: 0, right: 0, height: 2, opacity: 0.12 },
  glitch: { position: "absolute", top: 760, left: 60, width: 320, height: 6, opacity: 0.6 },
  header: { position: "absolute", top: 80, left: 60, right: 60, borderWidth: 1, padding: 22, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  prompt: { fontSize: 22, fontFamily: "Menlo, ui-monospace, monospace", fontWeight: "700" },
  headDot: { fontSize: 18, letterSpacing: 6, opacity: 0.7 },
  mid: { position: "absolute", top: 280, left: 60, right: 60 },
  line: { fontSize: 22, fontFamily: "Menlo, ui-monospace, monospace", marginBottom: 12, opacity: 0.85 },
  titleBlock: { flexDirection: "row", flexWrap: "wrap", marginTop: 50 },
  titleAcc: { fontSize: 100, fontFamily: "Menlo, ui-monospace, monospace", fontWeight: "800" },
  title: { fontSize: 100, lineHeight: 106, fontWeight: "900", letterSpacing: -2, flex: 1, flexShrink: 1 },
  sub: { fontSize: 26, marginTop: 36, opacity: 0.8, fontFamily: "Menlo, ui-monospace, monospace" },
  foot: { position: "absolute", left: 60, right: 60, bottom: 110, flexDirection: "row", alignItems: "center", gap: 18 },
  cursor: { width: 22, height: 32 },
  footT: { fontSize: 26, fontFamily: "Menlo, ui-monospace, monospace", fontWeight: "700", letterSpacing: 2 },
});
