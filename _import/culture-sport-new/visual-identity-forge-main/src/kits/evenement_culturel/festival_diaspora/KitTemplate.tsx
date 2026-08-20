import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../_shared/types";
import { eyebrow } from "../../_shared/types";

const W = 1080, H = 1920;
const FRAME = 70;

export default function KitTemplate(p: KitProps) {
  const dots = Array.from({ length: 14 });
  const s = StyleSheet.create({
    root: { width: W, height: H, backgroundColor: p.palette.primary, padding: FRAME },
    border: { flex: 1, borderWidth: 6, borderColor: p.palette.accent, padding: 18, position: "relative" },
    zellige: { position: "absolute", top: 6, left: 6, right: 6, bottom: 6, borderWidth: 2, borderColor: p.palette.accent, opacity: 0.5 },
    inner: { flex: 1, overflow: "hidden", position: "relative" },
    photo: { width: "100%", height: "100%", opacity: 0.95 },
    veil: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.28)" },
    eyeWrap: { position: "absolute", top: 60, left: 0, right: 0, alignItems: "center" },
    eye: { fontSize: 28, letterSpacing: 8, color: p.palette.accent, fontWeight: "700" },
    titleWrap: { position: "absolute", bottom: 220, left: 60, right: 60, alignItems: "center" },
    title: { fontSize: 130, lineHeight: 130, color: p.palette.text, textAlign: "center", fontFamily: "Georgia" },
    sub: { marginTop: 32, fontSize: 30, color: p.palette.text, textAlign: "center", fontStyle: "italic" },
    foot: { position: "absolute", bottom: 70, left: 60, right: 60, alignItems: "center" },
    dotsRow: { flexDirection: "row", gap: 10, marginBottom: 24 },
    dot: { width: 8, height: 8, backgroundColor: p.palette.accent, transform: [{ rotate: "45deg" }] },
    org: { fontSize: 22, letterSpacing: 5, color: p.palette.accent, textTransform: "uppercase" },
    addr: { marginTop: 10, fontSize: 22, color: p.palette.text, opacity: 0.85 },
  });
  return (
    <View style={s.root}>
      <View style={s.border}>
        <View style={s.zellige} />
        <View style={s.inner}>
          <Image source={{ uri: p.coverUri }} style={s.photo} resizeMode="cover" />
          <View style={s.veil} />
          <View style={s.eyeWrap}>
            <Text style={s.eye}>{eyebrow(p.dateLabel, p.location, " ◆ ")}</Text>
          </View>
          <View style={s.titleWrap}>
            <Text style={s.title}>{p.title}</Text>
            {p.subtitle ? <Text style={s.sub}>{p.subtitle}</Text> : null}
          </View>
          <View style={s.foot}>
            <View style={s.dotsRow}>{dots.map((_, i) => <View key={i} style={s.dot} />)}</View>
            {p.organizer ? <Text style={s.org}>{p.organizer}</Text> : null}
            {p.locationAddress ? <Text style={s.addr}>{p.locationAddress}</Text> : null}
          </View>
        </View>
      </View>
    </View>
  );
}
