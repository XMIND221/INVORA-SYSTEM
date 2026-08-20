import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../_shared/types";
import { eyebrow } from "../../_shared/types";

const W = 1080, H = 1920;

export default function KitTemplate(p: KitProps) {
  const s = StyleSheet.create({
    root: { width: W, height: H, backgroundColor: p.palette.surface, position: "relative", overflow: "hidden" },
    photo: { width: "100%", height: "100%" },
    veil: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.4)" },
    topBand: { position: "absolute", top: 0, left: 0, right: 0, height: 220, backgroundColor: p.palette.primary, paddingHorizontal: 80, justifyContent: "center" },
    badge: { alignSelf: "flex-start", paddingHorizontal: 18, paddingVertical: 8, backgroundColor: p.palette.text, marginBottom: 14 },
    badgeTxt: { color: p.palette.primary, fontSize: 18, letterSpacing: 4, fontWeight: "900" },
    eye: { color: p.palette.text, fontSize: 26, letterSpacing: 6, fontWeight: "800" },
    bigNum: { position: "absolute", left: 60, top: 360, fontSize: 380, color: p.palette.primary, fontWeight: "900", opacity: 0.95, letterSpacing: -12 },
    titleWrap: { position: "absolute", left: 80, right: 80, bottom: 440 },
    title: { fontSize: 200, lineHeight: 180, color: p.palette.text, fontWeight: "900", letterSpacing: -6 },
    rule: { width: 220, height: 10, backgroundColor: p.palette.primary, marginTop: 28 },
    sub: { position: "absolute", left: 80, right: 80, bottom: 280, color: p.palette.text, fontSize: 38, fontWeight: "800", letterSpacing: 2 },
    botBand: { position: "absolute", left: 0, right: 0, bottom: 0, height: 200, backgroundColor: p.palette.text, paddingHorizontal: 80, justifyContent: "center" },
    addr: { color: p.palette.surface, fontSize: 26, fontWeight: "700" },
    org: { color: p.palette.primary, fontSize: 22, letterSpacing: 6, marginTop: 8, fontWeight: "800" },
  });
  return (
    <View style={s.root}>
      <Image source={{ uri: p.coverUri }} style={s.photo} resizeMode="cover" />
      <View style={s.veil} />
      <View style={s.topBand}>
        <View style={s.badge}><Text style={s.badgeTxt}>MATCH DAY</Text></View>
        <Text style={s.eye}>{eyebrow(p.dateLabel, p.location)}</Text>
      </View>
      <Text style={s.bigNum}>90′</Text>
      <View style={s.titleWrap}>
        <Text style={s.title} numberOfLines={2}>{p.title.toUpperCase()}</Text>
        <View style={s.rule} />
      </View>
      {p.subtitle ? <Text style={s.sub}>{p.subtitle.toUpperCase()}</Text> : null}
      <View style={s.botBand}>
        {p.locationAddress ? <Text style={s.addr}>{p.locationAddress}</Text> : null}
        {p.organizer ? <Text style={s.org}>{p.organizer}</Text> : null}
      </View>
    </View>
  );
}
