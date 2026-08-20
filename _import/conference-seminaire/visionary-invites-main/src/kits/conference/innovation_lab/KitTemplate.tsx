import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../types";
import { eyebrow } from "../../types";

export default function KitTemplate(props: KitProps) {
  const { title, subtitle, dateLabel, location, coverUri, organizer, palette } = props;
  const cols = 8, rows = 14;
  return (
    <View style={[s.root, { backgroundColor: palette.ink }]}>
      <Image source={{ uri: coverUri }} resizeMode="cover" style={s.hero} />
      <View style={s.veil} />
      <View style={s.grid} pointerEvents="none">
        {Array.from({ length: rows }).map((_, r) => (
          <View key={r} style={[s.gridRow, { borderColor: palette.accent, opacity: 0.18 }]} />
        ))}
        {Array.from({ length: cols }).map((_, c) => (
          <View key={"c" + c} style={[s.gridCol, { left: (1080 / cols) * c, borderColor: palette.accent, opacity: 0.18 }]} />
        ))}
      </View>
      <View style={s.topRow}>
        <View style={[s.tag, { borderColor: palette.accent }]}>
          <View style={[s.dot, { backgroundColor: palette.accent }]} />
          <Text style={[s.tagT, { color: palette.accent }]}>LIVE LAB</Text>
        </View>
        <Text style={[s.brand, { color: palette.text }]}>{organizer.toUpperCase()}</Text>
      </View>
      <View style={s.bottom}>
        <Text style={[s.eyebrow, { color: palette.accent }]}>{eyebrow(dateLabel, location, " · ")}</Text>
        <Text style={[s.title, { color: palette.text }]}>{title}</Text>
        {subtitle ? <Text style={[s.sub, { color: palette.text }]}>{subtitle}</Text> : null}
        <View style={s.statRow}>
          <Stat n="24" l="SESSIONS" c={palette.accent} t={palette.text} />
          <Stat n="60+" l="SPEAKERS" c={palette.accent} t={palette.text} />
          <Stat n="3J" l="LAB" c={palette.accent} t={palette.text} />
        </View>
      </View>
    </View>
  );
}

function Stat({ n, l, c, t }: { n: string; l: string; c: string; t: string }) {
  return (
    <View style={s.stat}>
      <Text style={[s.statN, { color: c }]}>{n}</Text>
      <Text style={[s.statL, { color: t }]}>{l}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  root: { width: 1080, height: 1920, overflow: "hidden", position: "relative" },
  hero: { position: "absolute", top: 0, left: 0, width: 1080, height: 1920, opacity: 0.6 },
  veil: { position: "absolute", top: 0, left: 0, width: 1080, height: 1920, backgroundColor: "rgba(0,0,0,0.45)" },
  grid: { position: "absolute", top: 0, left: 0, width: 1080, height: 1920 },
  gridRow: { width: 1080, height: 1920 / 14, borderTopWidth: 1 },
  gridCol: { position: "absolute", top: 0, width: 1, height: 1920, borderLeftWidth: 1 },
  topRow: { position: "absolute", top: 80, left: 80, right: 80, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  tag: { flexDirection: "row", alignItems: "center", borderWidth: 1, paddingHorizontal: 16, paddingVertical: 8, gap: 10 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  tagT: { fontSize: 18, letterSpacing: 4, fontWeight: "700" },
  brand: { fontSize: 20, letterSpacing: 4, fontWeight: "700" },
  bottom: { position: "absolute", left: 80, right: 80, bottom: 110 },
  eyebrow: { fontSize: 22, letterSpacing: 6, fontWeight: "700", marginBottom: 24 },
  title: { fontSize: 132, lineHeight: 130, fontWeight: "900", letterSpacing: -3 },
  sub: { fontSize: 28, marginTop: 22, opacity: 0.85, maxWidth: 800 },
  statRow: { flexDirection: "row", gap: 60, marginTop: 60 },
  stat: {},
  statN: { fontSize: 64, fontWeight: "900", letterSpacing: -1 },
  statL: { fontSize: 16, letterSpacing: 4, fontWeight: "700", marginTop: 4 },
});
