import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../_shared/types";
import { eyebrow } from "../../_shared/types";

const W = 1200, H = 500;

export default function KitTemplate(p: KitProps) {
  const dots = Array.from({ length: 22 });
  const s = StyleSheet.create({
    root: { width: W, height: H, backgroundColor: p.palette.surface, flexDirection: "row", overflow: "hidden" },
    photoStrip: { width: 340, height: H, position: "relative" },
    photo: { width: "100%", height: "100%" },
    veil: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.35)" },
    photoLab: { position: "absolute", left: 24, bottom: 24, color: p.palette.accent, fontSize: 13, letterSpacing: 4, fontWeight: "700" },
    perf: { width: 24, height: H, alignItems: "center", justifyContent: "space-evenly", backgroundColor: p.palette.surface },
    dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: p.palette.primary, opacity: 0.5 },
    body: { flex: 1, padding: 36, justifyContent: "space-between" },
    eye: { fontSize: 14, letterSpacing: 5, color: p.palette.accent, fontWeight: "700" },
    title: { fontSize: 54, color: p.palette.text, fontFamily: "Georgia", lineHeight: 58, marginTop: 6 },
    sub: { fontSize: 18, color: p.palette.text, fontStyle: "italic", marginTop: 8, opacity: 0.85 },
    grid: { flexDirection: "row", gap: 36 },
    cell: {},
    cl: { fontSize: 10, letterSpacing: 3, color: p.palette.accent, textTransform: "uppercase" },
    cv: { fontSize: 16, color: p.palette.text, marginTop: 4 },
    stub: { width: 200, padding: 24, backgroundColor: p.palette.primary, alignItems: "center", justifyContent: "center" },
    stubLab: { color: p.palette.accent, fontSize: 11, letterSpacing: 4, marginBottom: 8 },
    stubVal: { color: p.palette.surface, fontSize: 28, fontFamily: "Georgia" },
    stubOrg: { color: p.palette.accent, fontSize: 10, letterSpacing: 3, marginTop: 12 },
  });
  return (
    <View style={s.root}>
      <View style={s.photoStrip}>
        <Image source={{ uri: p.coverUri }} style={s.photo} resizeMode="cover" />
        <View style={s.veil} />
        <Text style={s.photoLab}>{eyebrow(p.dateLabel, p.location)}</Text>
      </View>
      <View style={s.perf}>{dots.map((_, i) => <View key={i} style={s.dot} />)}</View>
      <View style={s.body}>
        <View>
          <Text style={s.eye}>BILLET D'ENTRÉE</Text>
          <Text style={s.title} numberOfLines={2}>{p.title}</Text>
          {p.subtitle ? <Text style={s.sub}>{p.subtitle}</Text> : null}
        </View>
        <View style={s.grid}>
          <View style={s.cell}><Text style={s.cl}>Lieu</Text><Text style={s.cv}>{p.locationAddress || p.location}</Text></View>
          <View style={s.cell}><Text style={s.cl}>Catégorie</Text><Text style={s.cv}>Carré d'honneur</Text></View>
        </View>
      </View>
      <View style={s.stub}>
        <Text style={s.stubLab}>SIÈGE</Text>
        <Text style={s.stubVal}>R12 · 08</Text>
        {p.organizer ? <Text style={s.stubOrg}>{p.organizer}</Text> : null}
      </View>
    </View>
  );
}
