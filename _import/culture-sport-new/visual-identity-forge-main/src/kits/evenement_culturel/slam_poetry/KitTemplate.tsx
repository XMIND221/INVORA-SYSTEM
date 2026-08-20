import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../_shared/types";
import { eyebrow } from "../../_shared/types";

const W = 1080, H = 1920;

export default function KitTemplate(p: KitProps) {
  const s = StyleSheet.create({
    root: { width: W, height: H, backgroundColor: p.palette.surface, position: "relative", overflow: "hidden" },
    octa: {
      position: "absolute",
      top: 200, left: 90, width: 900, height: 1200,
      backgroundColor: p.palette.primary,
      transform: [{ rotate: "45deg" }, { scale: 0.72 }],
    },
    photoMask: {
      position: "absolute",
      top: 280, left: 140, width: 800, height: 1040,
      overflow: "hidden",
      transform: [{ rotate: "0deg" }],
    },
    photo: { width: "100%", height: "100%", opacity: 0.95 },
    veil: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.3)" },
    eyeTop: { position: "absolute", top: 110, left: 0, right: 0, textAlign: "center", fontSize: 24, letterSpacing: 8, color: p.palette.ink, fontWeight: "800" },
    titleWrap: { position: "absolute", left: 0, right: 0, top: 740, alignItems: "center", paddingHorizontal: 100 },
    title: { fontSize: 160, lineHeight: 150, color: p.palette.text, fontWeight: "900", letterSpacing: -3, fontFamily: "Helvetica", textAlign: "center" },
    sub: { marginTop: 24, color: p.palette.accent, fontSize: 28, fontStyle: "italic", textAlign: "center" },
    foot: { position: "absolute", bottom: 90, left: 0, right: 0, alignItems: "center" },
    org: { fontSize: 22, letterSpacing: 6, color: p.palette.ink, textTransform: "uppercase" },
  });
  return (
    <View style={s.root}>
      <View style={s.octa} />
      <View style={s.photoMask}>
        <Image source={{ uri: p.coverUri }} style={s.photo} resizeMode="cover" />
        <View style={s.veil} />
      </View>
      <Text style={s.eyeTop}>{eyebrow(p.dateLabel, p.location, " ★ ")}</Text>
      <View style={s.titleWrap}>
        <Text style={s.title}>{p.title.toUpperCase()}</Text>
        {p.subtitle ? <Text style={s.sub}>{p.subtitle}</Text> : null}
      </View>
      <View style={s.foot}>
        {p.organizer ? <Text style={s.org}>— {p.organizer} —</Text> : null}
      </View>
    </View>
  );
}
