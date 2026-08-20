import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../_shared/types";
import { eyebrow } from "../../_shared/types";

const W = 1080, H = 1920;

export default function KitTemplate(p: KitProps) {
  const s = StyleSheet.create({
    root: { width: W, height: H, backgroundColor: p.palette.surface, overflow: "hidden", position: "relative" },
    photo: { width: "100%", height: "100%", opacity: 0.95 },
    topGrad: { position: "absolute", top: 0, left: 0, right: 0, height: 480, backgroundColor: "rgba(0,0,0,0.55)" },
    botGrad: { position: "absolute", bottom: 0, left: 0, right: 0, height: 900, backgroundColor: "rgba(0,0,0,0.6)" },
    top: { position: "absolute", top: 80, left: 80, right: 80, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    eye: { fontSize: 28, letterSpacing: 8, color: p.palette.accent, fontWeight: "800" },
    tag: { fontSize: 22, color: p.palette.text, letterSpacing: 4 },
    titleWrap: { position: "absolute", left: 70, right: 70, bottom: 280, transform: [{ rotate: "-4deg" }] },
    title: { fontSize: 200, lineHeight: 190, color: p.palette.text, fontWeight: "900", letterSpacing: -4, fontFamily: "Helvetica" },
    bar: { width: 160, height: 8, backgroundColor: p.palette.primary, marginTop: 36 },
    sub: { position: "absolute", left: 80, right: 80, bottom: 180, fontSize: 32, color: p.palette.text, fontStyle: "italic", lineHeight: 44 },
    foot: { position: "absolute", left: 80, right: 80, bottom: 80, flexDirection: "row", justifyContent: "space-between" },
    org: { fontSize: 22, letterSpacing: 5, color: p.palette.accent, textTransform: "uppercase" },
    addr: { fontSize: 22, color: p.palette.text, opacity: 0.85 },
  });
  return (
    <View style={s.root}>
      <Image source={{ uri: p.coverUri }} style={s.photo} resizeMode="cover" />
      <View style={s.topGrad} />
      <View style={s.botGrad} />
      <View style={s.top}>
        <Text style={s.eye}>{eyebrow(p.dateLabel, p.location)}</Text>
        <Text style={s.tag}>STORY · 01</Text>
      </View>
      <View style={s.titleWrap}>
        <Text style={s.title}>{p.title}</Text>
        <View style={s.bar} />
      </View>
      {p.subtitle ? <Text style={s.sub}>{p.subtitle}</Text> : null}
      <View style={s.foot}>
        {p.organizer ? <Text style={s.org}>@ {p.organizer}</Text> : null}
        {p.locationAddress ? <Text style={s.addr}>{p.locationAddress}</Text> : null}
      </View>
    </View>
  );
}
