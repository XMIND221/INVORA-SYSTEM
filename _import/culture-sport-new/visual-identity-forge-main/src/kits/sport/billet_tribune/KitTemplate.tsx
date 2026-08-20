import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../_shared/types";
import { eyebrow } from "../../_shared/types";

const W = 1200, H = 500;

export default function KitTemplate(p: KitProps) {
  const s = StyleSheet.create({
    root: { width: W, height: H, backgroundColor: p.palette.surface, flexDirection: "row", overflow: "hidden" },
    body: { flex: 1, padding: 32, justifyContent: "space-between" },
    headRow: { flexDirection: "row", alignItems: "center", gap: 14 },
    chip: { paddingHorizontal: 14, paddingVertical: 6, backgroundColor: p.palette.accent },
    chipTxt: { color: p.palette.surface, fontSize: 13, letterSpacing: 4, fontWeight: "900" },
    eye: { fontSize: 13, letterSpacing: 4, color: p.palette.text, fontWeight: "700", opacity: 0.85 },
    title: { fontSize: 56, color: p.palette.text, fontWeight: "900", letterSpacing: -1, marginTop: 8, lineHeight: 58 },
    sub: { color: p.palette.text, fontSize: 16, opacity: 0.8, marginTop: 6 },
    photoBand: { width: 320, height: "100%", overflow: "hidden", position: "relative" },
    photo: { width: "100%", height: "100%" },
    photoVeil: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.35)" },
    rows: { flexDirection: "row", gap: 26, marginTop: 16 },
    cell: {},
    cl: { fontSize: 10, letterSpacing: 3, color: p.palette.accent, textTransform: "uppercase" },
    cv: { fontSize: 18, color: p.palette.text, fontWeight: "700", marginTop: 4 },
    stub: { width: 200, backgroundColor: p.palette.primary, justifyContent: "center", alignItems: "center", padding: 18 },
    stubL: { color: p.palette.accent, fontSize: 11, letterSpacing: 4, fontWeight: "800" },
    stubV: { color: p.palette.text, fontSize: 36, fontWeight: "900", marginTop: 6, letterSpacing: -1 },
    stubO: { color: p.palette.accent, fontSize: 9, letterSpacing: 3, marginTop: 10 },
  });
  return (
    <View style={s.root}>
      <View style={s.photoBand}>
        <Image source={{ uri: p.coverUri }} style={s.photo} resizeMode="cover" />
        <View style={s.photoVeil} />
      </View>
      <View style={s.body}>
        <View>
          <View style={s.headRow}>
            <View style={s.chip}><Text style={s.chipTxt}>TRIBUNE</Text></View>
            <Text style={s.eye}>{eyebrow(p.dateLabel, p.location)}</Text>
          </View>
          <Text style={s.title} numberOfLines={2}>{p.title.toUpperCase()}</Text>
          {p.subtitle ? <Text style={s.sub}>{p.subtitle}</Text> : null}
        </View>
        <View style={s.rows}>
          <View style={s.cell}><Text style={s.cl}>Porte</Text><Text style={s.cv}>12</Text></View>
          <View style={s.cell}><Text style={s.cl}>Rangée</Text><Text style={s.cv}>R08</Text></View>
          <View style={s.cell}><Text style={s.cl}>Lieu</Text><Text style={s.cv}>{p.locationAddress || p.location}</Text></View>
        </View>
      </View>
      <View style={s.stub}>
        <Text style={s.stubL}>SIÈGE</Text>
        <Text style={s.stubV}>A12</Text>
        {p.organizer ? <Text style={s.stubO}>{p.organizer}</Text> : null}
      </View>
    </View>
  );
}
