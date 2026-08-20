import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../_shared/types";
import { eyebrow } from "../../_shared/types";

const W = 1080, H = 1440;

export default function KitTemplate(p: KitProps) {
  const s = StyleSheet.create({
    root: { width: W, height: H, backgroundColor: p.palette.surface, padding: 90, alignItems: "center" },
    eye: { fontSize: 22, letterSpacing: 8, color: p.palette.primary, fontWeight: "700" },
    ornTop: { width: 60, height: 60, marginTop: 24, alignItems: "center", justifyContent: "center" },
    ornDot: { width: 14, height: 14, borderRadius: 7, backgroundColor: p.palette.accent },
    ornLine: { width: 1, height: 30, backgroundColor: p.palette.accent, marginTop: 4 },
    photoWrap: { width: 560, height: 700, borderRadius: 280, overflow: "hidden", marginTop: 30, borderWidth: 3, borderColor: p.palette.accent },
    photo: { width: "100%", height: "100%" },
    title: { fontSize: 92, lineHeight: 96, color: p.palette.ink, fontFamily: "Georgia", textAlign: "center", marginTop: 40 },
    sub: { fontSize: 24, color: p.palette.text, fontStyle: "italic", marginTop: 14, textAlign: "center" },
    foot: { position: "absolute", bottom: 70, left: 90, right: 90, alignItems: "center" },
    addr: { fontSize: 20, color: p.palette.text, opacity: 0.8 },
    org: { marginTop: 10, fontSize: 18, letterSpacing: 5, color: p.palette.primary, textTransform: "uppercase" },
  });
  return (
    <View style={s.root}>
      <Text style={s.eye}>{eyebrow(p.dateLabel, p.location, " ✦ ")}</Text>
      <View style={s.ornTop}><View style={s.ornDot} /><View style={s.ornLine} /></View>
      <View style={s.photoWrap}>
        <Image source={{ uri: p.coverUri }} style={s.photo} resizeMode="cover" />
      </View>
      <Text style={s.title} numberOfLines={2}>{p.title}</Text>
      {p.subtitle ? <Text style={s.sub}>{p.subtitle}</Text> : null}
      <View style={s.foot}>
        {p.locationAddress ? <Text style={s.addr}>{p.locationAddress}</Text> : null}
        {p.organizer ? <Text style={s.org}>— {p.organizer} —</Text> : null}
      </View>
    </View>
  );
}
