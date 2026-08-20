import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../_shared/types";
import { eyebrow } from "../../_shared/types";

const W = 1032, H = 650;

export default function KitTemplate(p: KitProps) {
  const s = StyleSheet.create({
    root: { width: W, height: H, backgroundColor: p.palette.surface, overflow: "hidden" },
    photoBand: { height: 260, position: "relative" },
    photo: { width: "100%", height: "100%" },
    veil: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(10,20,50,0.5)" },
    eyeOver: { position: "absolute", top: 24, left: 30, color: p.palette.accent, fontSize: 14, letterSpacing: 5, fontWeight: "800" },
    body: { flex: 1, padding: 30, flexDirection: "row", gap: 28 },
    main: { flex: 1, justifyContent: "space-between" },
    title: { fontSize: 46, color: p.palette.text, fontWeight: "900", letterSpacing: -1, lineHeight: 48 },
    sub: { color: p.palette.text, fontSize: 14, opacity: 0.85, marginTop: 6 },
    grid: { flexDirection: "row", gap: 22 },
    cl: { fontSize: 10, letterSpacing: 3, color: p.palette.accent, textTransform: "uppercase" },
    cv: { fontSize: 16, color: p.palette.text, fontWeight: "700", marginTop: 4 },
    side: { width: 220, backgroundColor: p.palette.accent, padding: 18, justifyContent: "space-between" },
    sideL: { color: p.palette.text, fontSize: 11, letterSpacing: 4, fontWeight: "900" },
    sideV: { color: p.palette.surface, fontSize: 56, fontWeight: "900", letterSpacing: -2 },
    sideO: { color: p.palette.text, fontSize: 10, letterSpacing: 3, textTransform: "uppercase", opacity: 0.95 },
  });
  return (
    <View style={s.root}>
      <View style={s.photoBand}>
        <Image source={{ uri: p.coverUri }} style={s.photo} resizeMode="cover" />
        <View style={s.veil} />
        <Text style={s.eyeOver}>{eyebrow(p.dateLabel, p.location)}</Text>
      </View>
      <View style={s.body}>
        <View style={s.main}>
          <View>
            <Text style={s.title} numberOfLines={2}>{p.title.toUpperCase()}</Text>
            {p.subtitle ? <Text style={s.sub}>{p.subtitle}</Text> : null}
          </View>
          <View style={s.grid}>
            <View><Text style={s.cl}>Validité</Text><Text style={s.cv}>{p.dateLabel}</Text></View>
            <View><Text style={s.cl}>Stade</Text><Text style={s.cv}>{p.locationAddress || p.location}</Text></View>
          </View>
        </View>
        <View style={s.side}>
          <Text style={s.sideL}>PLACE</Text>
          <Text style={s.sideV}>142B</Text>
          {p.organizer ? <Text style={s.sideO}>{p.organizer}</Text> : null}
        </View>
      </View>
    </View>
  );
}
