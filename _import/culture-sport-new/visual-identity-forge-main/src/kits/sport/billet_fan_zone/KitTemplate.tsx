import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../_shared/types";
import { eyebrow } from "../../_shared/types";

const W = 1200, H = 500;

export default function KitTemplate(p: KitProps) {
  const dots = Array.from({ length: 18 });
  const s = StyleSheet.create({
    root: { width: W, height: H, backgroundColor: p.palette.surface, flexDirection: "row", overflow: "hidden" },
    photoBand: { width: 280, height: "100%", position: "relative" },
    photo: { width: "100%", height: "100%" },
    veil: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.4)" },
    chipOver: { position: "absolute", top: 20, left: 20, backgroundColor: p.palette.accent, paddingHorizontal: 12, paddingVertical: 6 },
    chipTxt: { color: p.palette.surface, fontSize: 11, letterSpacing: 4, fontWeight: "900" },
    perf: { width: 18, alignItems: "center", justifyContent: "space-evenly", backgroundColor: p.palette.surface },
    dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: p.palette.accent },
    body: { flex: 1, padding: 30, justifyContent: "space-between" },
    eye: { fontSize: 12, letterSpacing: 5, color: p.palette.accent, fontWeight: "800" },
    title: { fontSize: 60, fontWeight: "900", color: p.palette.text, letterSpacing: -1, marginTop: 6, lineHeight: 60 },
    sub: { fontSize: 16, color: p.palette.text, opacity: 0.85, marginTop: 6 },
    rows: { flexDirection: "row", gap: 30, marginTop: 12 },
    cl: { fontSize: 10, letterSpacing: 3, color: p.palette.accent, textTransform: "uppercase" },
    cv: { fontSize: 16, color: p.palette.text, fontWeight: "700", marginTop: 4 },
    stub: { width: 200, padding: 22, backgroundColor: p.palette.accent, justifyContent: "center", alignItems: "center" },
    stubL: { color: p.palette.text, fontSize: 11, letterSpacing: 4, fontWeight: "900" },
    stubV: { color: p.palette.text, fontSize: 30, fontWeight: "900", marginTop: 6 },
    stubO: { color: p.palette.text, fontSize: 9, letterSpacing: 3, marginTop: 10, opacity: 0.9 },
  });
  return (
    <View style={s.root}>
      <View style={s.photoBand}>
        <Image source={{ uri: p.coverUri }} style={s.photo} resizeMode="cover" />
        <View style={s.veil} />
        <View style={s.chipOver}><Text style={s.chipTxt}>FAN ZONE</Text></View>
      </View>
      <View style={s.perf}>{dots.map((_, i) => <View key={i} style={s.dot} />)}</View>
      <View style={s.body}>
        <View>
          <Text style={s.eye}>{eyebrow(p.dateLabel, p.location)}</Text>
          <Text style={s.title} numberOfLines={2}>{p.title.toUpperCase()}</Text>
          {p.subtitle ? <Text style={s.sub}>{p.subtitle}</Text> : null}
        </View>
        <View style={s.rows}>
          <View><Text style={s.cl}>Lieu</Text><Text style={s.cv}>{p.locationAddress || p.location}</Text></View>
          <View><Text style={s.cl}>Accès</Text><Text style={s.cv}>Gratuit</Text></View>
          <View><Text style={s.cl}>Ouverture</Text><Text style={s.cv}>17h00</Text></View>
        </View>
      </View>
      <View style={s.stub}>
        <Text style={s.stubL}>ENTRÉE</Text>
        <Text style={s.stubV}>FZ · 02</Text>
        {p.organizer ? <Text style={s.stubO}>{p.organizer}</Text> : null}
      </View>
    </View>
  );
}
