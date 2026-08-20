import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../_shared/types";
import { eyebrow } from "../../_shared/types";

const W = 1032, H = 650;

export default function KitTemplate(p: KitProps) {
  const s = StyleSheet.create({
    root: { width: W, height: H, backgroundColor: p.palette.surface, padding: 36, flexDirection: "row" },
    card: { flex: 1, flexDirection: "row", backgroundColor: p.palette.surface, borderWidth: 2, borderColor: p.palette.accent, padding: 26 },
    photoWrap: { width: 280, height: "100%", overflow: "hidden", position: "relative" },
    photo: { width: "100%", height: "100%" },
    stamp: { position: "absolute", top: 14, left: 14, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 2, borderColor: p.palette.accent, transform: [{ rotate: "-8deg" }] },
    stampTxt: { color: p.palette.accent, fontSize: 11, letterSpacing: 3, fontWeight: "800" },
    body: { flex: 1, paddingLeft: 32, paddingVertical: 8, justifyContent: "space-between" },
    eye: { fontSize: 13, letterSpacing: 5, color: p.palette.accent, fontWeight: "700" },
    title: { fontSize: 52, fontFamily: "Georgia", color: p.palette.text, lineHeight: 56, marginTop: 6 },
    sub: { fontSize: 16, fontStyle: "italic", color: p.palette.text, marginTop: 8, opacity: 0.85 },
    rows: { gap: 8 },
    row: { flexDirection: "row", justifyContent: "space-between", borderBottomWidth: 1, borderColor: p.palette.accent + "55", paddingBottom: 6 },
    rowL: { fontSize: 11, letterSpacing: 3, color: p.palette.accent, textTransform: "uppercase" },
    rowV: { fontSize: 14, color: p.palette.text },
    org: { fontSize: 11, letterSpacing: 4, color: p.palette.accent, textTransform: "uppercase" },
  });
  return (
    <View style={s.root}>
      <View style={s.card}>
        <View style={s.photoWrap}>
          <Image source={{ uri: p.coverUri }} style={s.photo} resizeMode="cover" />
          <View style={s.stamp}><Text style={s.stampTxt}>RÉTROSPECTIVE</Text></View>
        </View>
        <View style={s.body}>
          <View>
            <Text style={s.eye}>{eyebrow(p.dateLabel, p.location)}</Text>
            <Text style={s.title} numberOfLines={2}>{p.title}</Text>
            {p.subtitle ? <Text style={s.sub}>{p.subtitle}</Text> : null}
          </View>
          <View style={s.rows}>
            <View style={s.row}><Text style={s.rowL}>Période</Text><Text style={s.rowV}>{p.dateLabel}</Text></View>
            <View style={s.row}><Text style={s.rowL}>Lieu</Text><Text style={s.rowV}>{p.locationAddress || p.location}</Text></View>
          </View>
          {p.organizer ? <Text style={s.org}>— {p.organizer}</Text> : null}
        </View>
      </View>
    </View>
  );
}
