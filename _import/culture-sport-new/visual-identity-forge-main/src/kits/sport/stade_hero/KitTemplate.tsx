import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../_shared/types";
import { eyebrow } from "../../_shared/types";

const W = 1080, H = 1920;

export default function KitTemplate(p: KitProps) {
  const s = StyleSheet.create({
    root: { width: W, height: H, backgroundColor: p.palette.surface, overflow: "hidden", position: "relative" },
    photo: { width: "100%", height: "100%" },
    veil: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.45)" },
    slash: {
      position: "absolute", left: -100, top: 1200, width: 1400, height: 220,
      backgroundColor: p.palette.primary, transform: [{ rotate: "-8deg" }],
    },
    accent: {
      position: "absolute", left: -100, top: 1180, width: 1400, height: 18,
      backgroundColor: p.palette.accent, transform: [{ rotate: "-8deg" }],
    },
    top: { position: "absolute", top: 90, left: 80, right: 80, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    eye: { fontSize: 26, letterSpacing: 6, color: p.palette.text, fontWeight: "800" },
    num: { fontSize: 26, color: p.palette.accent, fontWeight: "900" },
    titleWrap: { position: "absolute", left: 80, top: 1230, right: 80, transform: [{ rotate: "-8deg" }] },
    title: { fontSize: 170, lineHeight: 160, color: p.palette.text, fontWeight: "900", letterSpacing: -4, fontStyle: "italic" },
    sub: { position: "absolute", left: 80, right: 80, bottom: 220, color: p.palette.text, fontSize: 30, fontWeight: "700", letterSpacing: 1 },
    foot: { position: "absolute", left: 80, right: 80, bottom: 100, flexDirection: "row", justifyContent: "space-between" },
    addr: { color: p.palette.text, fontSize: 22, opacity: 0.95 },
    org: { color: p.palette.accent, fontSize: 22, letterSpacing: 5, fontWeight: "800" },
  });
  return (
    <View style={s.root}>
      <Image source={{ uri: p.coverUri }} style={s.photo} resizeMode="cover" />
      <View style={s.veil} />
      <View style={s.accent} />
      <View style={s.slash} />
      <View style={s.top}>
        <Text style={s.eye}>{eyebrow(p.dateLabel, p.location)}</Text>
        <Text style={s.num}>// 01</Text>
      </View>
      <View style={s.titleWrap}>
        <Text style={s.title} numberOfLines={2}>{p.title.toUpperCase()}</Text>
      </View>
      {p.subtitle ? <Text style={s.sub}>{p.subtitle.toUpperCase()}</Text> : null}
      <View style={s.foot}>
        {p.locationAddress ? <Text style={s.addr}>{p.locationAddress}</Text> : null}
        {p.organizer ? <Text style={s.org}>{p.organizer}</Text> : null}
      </View>
    </View>
  );
}
