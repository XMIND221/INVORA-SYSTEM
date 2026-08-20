import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../_shared/types";
import { eyebrow } from "../../_shared/types";

const W = 1080, H = 1920;

export default function KitTemplate(p: KitProps) {
  const s = StyleSheet.create({
    root: { width: W, height: H, backgroundColor: p.palette.surface, overflow: "hidden" },
    photoWrap: { position: "absolute", top: 0, left: 0, right: 0, height: H * 0.66, overflow: "hidden" },
    photo: { width: "100%", height: "100%", opacity: 0.92 },
    veil: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.18)" },
    band: { position: "absolute", left: 0, right: 0, bottom: 0, height: H * 0.40, backgroundColor: p.palette.surface, paddingHorizontal: 90, paddingTop: 120 },
    eye: { fontSize: 24, letterSpacing: 6, color: p.palette.primary, fontWeight: "600" },
    rule: { width: 90, height: 2, backgroundColor: p.palette.accent, marginTop: 30, marginBottom: 38 },
    title: { fontSize: 120, lineHeight: 120, color: p.palette.ink, fontFamily: "Georgia", fontWeight: "400" },
    sub: { marginTop: 30, fontSize: 30, color: p.palette.text, fontStyle: "italic", lineHeight: 44 },
    org: { position: "absolute", bottom: 70, left: 90, right: 90, fontSize: 22, letterSpacing: 4, color: p.palette.primary, textTransform: "uppercase" },
    addr: { marginTop: 14, fontSize: 26, color: p.palette.text },
    notch: { position: "absolute", top: H * 0.66 - 1, left: "50%", marginLeft: -60, width: 120, height: 4, backgroundColor: p.palette.accent },
  });
  return (
    <View style={s.root}>
      <View style={s.photoWrap}>
        <Image source={{ uri: p.coverUri }} style={s.photo} resizeMode="cover" />
        <View style={s.veil} />
      </View>
      <View style={s.notch} />
      <View style={s.band}>
        <Text style={s.eye}>{eyebrow(p.dateLabel, p.location)}</Text>
        <View style={s.rule} />
        <Text style={s.title}>{p.title}</Text>
        {p.subtitle ? <Text style={s.sub}>{p.subtitle}</Text> : null}
        {p.locationAddress ? <Text style={s.addr}>{p.locationAddress}</Text> : null}
        {p.organizer ? <Text style={s.org}>— {p.organizer}</Text> : null}
      </View>
    </View>
  );
}
