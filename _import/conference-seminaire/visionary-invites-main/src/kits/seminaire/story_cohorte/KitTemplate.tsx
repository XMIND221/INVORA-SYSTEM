import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../types";
import { eyebrow } from "../../types";

export default function KitTemplate(props: KitProps) {
  const { title, subtitle, dateLabel, location, coverUri, organizer, palette } = props;
  return (
    <View style={[s.root, { backgroundColor: palette.ink }]}>
      <Image source={{ uri: coverUri }} resizeMode="cover" style={s.hero} />
      <View style={s.topVeil} />
      <View style={s.botVeil} />
      <View style={[s.botBlock, { backgroundColor: "rgba(0,0,0,0.45)" }]} />
      <View style={s.topRow}>
        <View style={[s.chip, { backgroundColor: palette.accent }]}>
          <Text style={[s.chipT, { color: palette.ink }]}>COHORTE · 24 PARTICIPANTS</Text>
        </View>
        <Text style={[s.brand, { color: palette.text }]}>{organizer.toUpperCase()}</Text>
      </View>
      <View style={s.midQuote}>
        <Text style={[s.quote, { color: palette.text }]}>“Apprendre ensemble, transformer en groupe.”</Text>
      </View>
      <View style={s.bottom}>
        <Text style={[s.eyebrow, { color: palette.accent }]}>{eyebrow(dateLabel, location, " · ")}</Text>
        <Text style={[s.title, { color: palette.text }]}>{title}</Text>
        {subtitle ? <Text style={[s.sub, { color: palette.text }]}>{subtitle}</Text> : null}
        <View style={s.indexRow}>
          <Text style={[s.idx, { color: palette.accent }]}>01 ⁄ 05</Text>
          <View style={[s.bars, { borderColor: palette.text }]}>
            <View style={[s.bar, { backgroundColor: palette.accent, width: 70 }]} />
          </View>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { width: 1080, height: 1920, overflow: "hidden", position: "relative" },
  hero: { position: "absolute", top: 0, left: 0, width: 1080, height: 1920 },
  topVeil: { position: "absolute", top: 0, left: 0, width: 1080, height: 380, backgroundColor: "rgba(0,0,0,0.45)" },
  botVeil: { position: "absolute", left: 0, right: 0, bottom: 700, width: 1080, height: 1, backgroundColor: "rgba(255,255,255,0.001)" },
  botBlock: { position: "absolute", left: 0, right: 0, bottom: 0, height: 700 },
  topRow: { position: "absolute", top: 80, left: 80, right: 80, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  chip: { paddingHorizontal: 18, paddingVertical: 10 },
  chipT: { fontSize: 14, letterSpacing: 3, fontWeight: "800" },
  brand: { fontSize: 20, letterSpacing: 4, fontWeight: "800" },
  midQuote: { position: "absolute", top: 920, left: 80, right: 80 },
  quote: { fontSize: 40, lineHeight: 50, fontWeight: "600", fontStyle: "italic", textAlign: "center", fontFamily: "Georgia, serif" },
  bottom: { position: "absolute", left: 80, right: 80, bottom: 110 },
  eyebrow: { fontSize: 18, letterSpacing: 5, fontWeight: "800", marginBottom: 18 },
  title: { fontSize: 92, lineHeight: 96, fontWeight: "900", letterSpacing: -2 },
  sub: { fontSize: 24, marginTop: 18, opacity: 0.85 },
  indexRow: { flexDirection: "row", alignItems: "center", marginTop: 38, gap: 22 },
  idx: { fontSize: 18, letterSpacing: 3, fontWeight: "800", fontFamily: "Menlo, ui-monospace, monospace" },
  bars: { flex: 1, height: 6, borderWidth: 1, padding: 1 },
  bar: { height: 2 },
});
