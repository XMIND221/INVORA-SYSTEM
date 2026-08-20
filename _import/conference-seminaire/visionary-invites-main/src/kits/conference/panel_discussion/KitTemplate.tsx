import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../types";
import { eyebrow } from "../../types";

const AVATARS = [
  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300&q=80",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&q=80",
  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=300&q=80",
];

export default function KitTemplate(props: KitProps) {
  const { title, subtitle, dateLabel, location, coverUri, organizer, palette } = props;
  return (
    <View style={[s.root, { backgroundColor: palette.ink }]}>
      <View style={s.heroBox}>
        <Image source={{ uri: coverUri }} resizeMode="cover" style={s.hero} />
        <View style={s.heroVeil} />
        <View style={s.heroTop}>
          <Text style={[s.brand, { color: palette.text }]}>{organizer.toUpperCase()}</Text>
          <View style={[s.live, { borderColor: palette.accent }]}>
            <View style={[s.liveDot, { backgroundColor: palette.accent }]} />
            <Text style={[s.liveT, { color: palette.accent }]}>PANEL OUVERT</Text>
          </View>
        </View>
      </View>
      <View style={[s.body, { backgroundColor: palette.primary }]}>
        <Text style={[s.eyebrow, { color: palette.accent }]}>{eyebrow(dateLabel, location, " · ")}</Text>
        <Text style={[s.title, { color: palette.text }]}>{title}</Text>
        {subtitle ? <Text style={[s.sub, { color: palette.text }]}>{subtitle}</Text> : null}
        <View style={s.avatarsRow}>
          {AVATARS.map((u, i) => (
            <View key={i} style={[s.avBox, { borderColor: palette.accent, marginLeft: i === 0 ? 0 : -28 }]}>
              <Image source={{ uri: u }} resizeMode="cover" style={s.avImg} />
            </View>
          ))}
          <View style={s.avMeta}>
            <Text style={[s.avMetaK, { color: palette.accent }]}>04 VOIX · 01 SCÈNE</Text>
            <Text style={[s.avMetaV, { color: palette.text }]}>Modéré en direct</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { width: 1080, height: 1920, overflow: "hidden" },
  heroBox: { width: 1080, height: 1180, position: "relative" },
  hero: { width: 1080, height: 1180 },
  heroVeil: { position: "absolute", top: 0, left: 0, width: 1080, height: 1180, backgroundColor: "rgba(0,0,0,0.22)" },
  heroTop: { position: "absolute", top: 70, left: 80, right: 80, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  brand: { fontSize: 22, letterSpacing: 4, fontWeight: "800" },
  live: { flexDirection: "row", alignItems: "center", borderWidth: 1, paddingHorizontal: 16, paddingVertical: 8, gap: 10 },
  liveDot: { width: 10, height: 10, borderRadius: 5 },
  liveT: { fontSize: 16, letterSpacing: 4, fontWeight: "800" },
  body: { flex: 1, paddingHorizontal: 80, paddingTop: 70, paddingBottom: 90 },
  eyebrow: { fontSize: 20, letterSpacing: 6, fontWeight: "700", marginBottom: 24 },
  title: { fontSize: 96, lineHeight: 100, fontWeight: "900", letterSpacing: -2 },
  sub: { fontSize: 26, marginTop: 22, opacity: 0.78, maxWidth: 820 },
  avatarsRow: { flexDirection: "row", alignItems: "center", marginTop: 60 },
  avBox: { width: 120, height: 120, borderRadius: 60, borderWidth: 4, overflow: "hidden" },
  avImg: { width: 112, height: 112, borderRadius: 56 },
  avMeta: { marginLeft: 28 },
  avMetaK: { fontSize: 14, letterSpacing: 4, fontWeight: "800", marginBottom: 6 },
  avMetaV: { fontSize: 22, fontWeight: "600", opacity: 0.85 },
});
