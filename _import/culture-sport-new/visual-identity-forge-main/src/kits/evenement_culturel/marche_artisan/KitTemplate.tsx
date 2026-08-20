import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../_shared/types";
import { eyebrow } from "../../_shared/types";

const W = 1080, H = 1920;

export default function KitTemplate(p: KitProps) {
  const s = StyleSheet.create({
    root: { width: W, height: H, backgroundColor: p.palette.surface },
    top: { height: H * 0.22, backgroundColor: p.palette.primary, padding: 70, justifyContent: "center" },
    topEye: { fontSize: 22, letterSpacing: 8, color: p.palette.accent, fontWeight: "700" },
    topTitle: { fontSize: 78, color: p.palette.surface, fontFamily: "Georgia", marginTop: 16 },
    photoWrap: { height: H * 0.46, position: "relative", overflow: "hidden" },
    photo: { width: "100%", height: "100%" },
    veil: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.18)" },
    pill: { position: "absolute", bottom: 30, alignSelf: "center", paddingHorizontal: 40, paddingVertical: 14, backgroundColor: p.palette.accent },
    pillTxt: { color: p.palette.primary, fontSize: 22, letterSpacing: 5, fontWeight: "800" },
    bot: { height: H * 0.32, padding: 70, justifyContent: "space-between" },
    sub: { fontSize: 32, color: p.palette.text, fontStyle: "italic", lineHeight: 44 },
    cols: { flexDirection: "row", gap: 30 },
    col: { flex: 1, borderTopWidth: 2, borderTopColor: p.palette.primary, paddingTop: 14 },
    colL: { fontSize: 16, letterSpacing: 4, color: p.palette.primary, textTransform: "uppercase" },
    colV: { fontSize: 24, color: p.palette.text, marginTop: 6 },
    org: { fontSize: 18, letterSpacing: 5, color: p.palette.primary, textTransform: "uppercase" },
  });
  return (
    <View style={s.root}>
      <View style={s.top}>
        <Text style={s.topEye}>{eyebrow(p.dateLabel, p.location)}</Text>
        <Text style={s.topTitle} numberOfLines={2}>{p.title}</Text>
      </View>
      <View style={s.photoWrap}>
        <Image source={{ uri: p.coverUri }} style={s.photo} resizeMode="cover" />
        <View style={s.veil} />
        <View style={s.pill}><Text style={s.pillTxt}>MARCHÉ DES MAINS</Text></View>
      </View>
      <View style={s.bot}>
        {p.subtitle ? <Text style={s.sub}>{p.subtitle}</Text> : null}
        <View style={s.cols}>
          <View style={s.col}><Text style={s.colL}>Lieu</Text><Text style={s.colV}>{p.locationAddress || p.location}</Text></View>
          <View style={s.col}><Text style={s.colL}>Accès</Text><Text style={s.colV}>Entrée libre</Text></View>
        </View>
        {p.organizer ? <Text style={s.org}>— {p.organizer}</Text> : null}
      </View>
    </View>
  );
}
