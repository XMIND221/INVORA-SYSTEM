import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../_shared/types";
import { eyebrow } from "../../_shared/types";

const W = 1200, H = 500;

export default function KitTemplate(p: KitProps) {
  const s = StyleSheet.create({
    root: { width: W, height: H, backgroundColor: p.palette.surface, padding: 22, flexDirection: "row" },
    frame: { flex: 1, borderWidth: 2, borderColor: p.palette.accent, flexDirection: "row" },
    spine: { width: 60, backgroundColor: p.palette.accent, alignItems: "center", justifyContent: "center" },
    spineTxt: { color: p.palette.surface, fontSize: 14, letterSpacing: 8, fontWeight: "900", transform: [{ rotate: "-90deg" }] },
    photoBand: { width: 240, position: "relative" },
    photo: { width: "100%", height: "100%" },
    veil: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.45)" },
    body: { flex: 1, padding: 30, justifyContent: "space-between" },
    eye: { fontSize: 12, letterSpacing: 6, color: p.palette.accent, fontWeight: "900" },
    title: { fontSize: 64, fontWeight: "900", color: p.palette.text, letterSpacing: -2, lineHeight: 64, marginTop: 8 },
    sub: { fontSize: 16, color: p.palette.text, opacity: 0.9, marginTop: 8 },
    rule: { width: 90, height: 3, backgroundColor: p.palette.accent, marginVertical: 14 },
    rows: { flexDirection: "row", gap: 26 },
    cl: { fontSize: 10, letterSpacing: 3, color: p.palette.accent, textTransform: "uppercase" },
    cv: { fontSize: 16, color: p.palette.text, fontWeight: "700", marginTop: 4 },
    sideCol: { width: 180, backgroundColor: p.palette.accent, alignItems: "center", justifyContent: "center", padding: 18 },
    sideL: { color: p.palette.surface, fontSize: 11, letterSpacing: 4, fontWeight: "900" },
    sideV: { color: p.palette.surface, fontSize: 28, fontWeight: "900", marginTop: 4 },
    sideOrn: { width: 60, height: 60, borderRadius: 30, borderWidth: 3, borderColor: p.palette.surface, marginTop: 10, alignItems: "center", justifyContent: "center" },
    sideOrnTxt: { color: p.palette.surface, fontSize: 22, fontWeight: "900" },
    sideOrg: { color: p.palette.surface, fontSize: 9, letterSpacing: 3, marginTop: 12 },
  });
  return (
    <View style={s.root}>
      <View style={s.frame}>
        <View style={s.spine}>
          <Text style={s.spineTxt} numberOfLines={1}>FINALE 2025</Text>
        </View>
        <View style={s.photoBand}>
          <Image source={{ uri: p.coverUri }} style={s.photo} resizeMode="cover" />
          <View style={s.veil} />
        </View>
        <View style={s.body}>
          <View>
            <Text style={s.eye}>{eyebrow(p.dateLabel, p.location)}</Text>
            <Text style={s.title} numberOfLines={2}>{p.title.toUpperCase()}</Text>
            {p.subtitle ? <Text style={s.sub}>{p.subtitle}</Text> : null}
          </View>
          <View>
            <View style={s.rule} />
            <View style={s.rows}>
              <View><Text style={s.cl}>Coup d'envoi</Text><Text style={s.cv}>{p.dateLabel}</Text></View>
              <View><Text style={s.cl}>Stade</Text><Text style={s.cv}>{p.locationAddress || p.location}</Text></View>
            </View>
          </View>
        </View>
        <View style={s.sideCol}>
          <Text style={s.sideL}>CARRÉ OR</Text>
          <Text style={s.sideV}>F · 14</Text>
          <View style={s.sideOrn}><Text style={s.sideOrnTxt}>★</Text></View>
          {p.organizer ? <Text style={s.sideOrg}>{p.organizer}</Text> : null}
        </View>
      </View>
    </View>
  );
}
