import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../_shared/types";
import { eyebrow } from "../../_shared/types";

const W = 1080, H = 1920;

export default function KitTemplate(p: KitProps) {
  const s = StyleSheet.create({
    root: { width: W, height: H, backgroundColor: p.palette.surface, overflow: "hidden" },
    photoWrap: { height: H * 0.7, borderBottomLeftRadius: W / 2, borderBottomRightRadius: W / 2, overflow: "hidden", position: "relative" },
    photo: { width: "100%", height: "100%" },
    veil: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.35)" },
    top: { position: "absolute", top: 80, left: 70, right: 70, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    eye: { color: p.palette.accent, fontSize: 26, letterSpacing: 6, fontWeight: "800" },
    km: { color: p.palette.text, fontSize: 22, fontWeight: "900", letterSpacing: 2 },
    titleOver: { position: "absolute", left: 70, right: 70, top: H * 0.45 },
    title: { color: p.palette.text, fontWeight: "900", fontSize: 130, letterSpacing: -3, lineHeight: 124 },
    sub: { color: p.palette.text, fontSize: 24, opacity: 0.95, marginTop: 14, letterSpacing: 1 },
    bot: { position: "absolute", bottom: 0, left: 0, right: 0, height: H * 0.3, padding: 70 },
    bigDate: { color: p.palette.accent, fontWeight: "900", fontSize: 96, letterSpacing: -3, lineHeight: 96 },
    grid: { flexDirection: "row", gap: 40, marginTop: 30 },
    cl: { color: p.palette.primary, fontSize: 16, letterSpacing: 4, textTransform: "uppercase", fontWeight: "800" },
    cv: { color: p.palette.text, fontSize: 22, marginTop: 6, fontWeight: "700" },
    org: { position: "absolute", bottom: 60, right: 70, color: p.palette.accent, fontSize: 20, letterSpacing: 5, fontWeight: "800" },
  });
  return (
    <View style={s.root}>
      <View style={s.photoWrap}>
        <Image source={{ uri: p.coverUri }} style={s.photo} resizeMode="cover" />
        <View style={s.veil} />
        <View style={s.top}>
          <Text style={s.eye}>{eyebrow(p.dateLabel, p.location)}</Text>
          <Text style={s.km}>42,195 KM</Text>
        </View>
        <View style={s.titleOver}>
          <Text style={s.title} numberOfLines={2}>{p.title.toUpperCase()}</Text>
          {p.subtitle ? <Text style={s.sub}>{p.subtitle}</Text> : null}
        </View>
      </View>
      <View style={s.bot}>
        <Text style={s.bigDate}>06:00</Text>
        <View style={s.grid}>
          <View><Text style={s.cl}>Départ</Text><Text style={s.cv}>{p.locationAddress || p.location}</Text></View>
          <View><Text style={s.cl}>Dossards</Text><Text style={s.cv}>05h00</Text></View>
        </View>
        {p.organizer ? <Text style={s.org}>{p.organizer}</Text> : null}
      </View>
    </View>
  );
}
