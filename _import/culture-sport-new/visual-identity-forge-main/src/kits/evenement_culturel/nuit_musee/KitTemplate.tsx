import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../_shared/types";
import { eyebrow } from "../../_shared/types";

const W = 1080, H = 1440;

export default function KitTemplate(p: KitProps) {
  const s = StyleSheet.create({
    root: { width: W, height: H, backgroundColor: p.palette.surface, flexDirection: "row" },
    spine: { width: W * 0.38, padding: 70, justifyContent: "space-between" },
    eye: { fontSize: 22, letterSpacing: 6, color: p.palette.accent, textTransform: "uppercase", fontWeight: "700" },
    titleBlock: { transform: [{ rotate: "-90deg" }], width: H - 280, position: "absolute", top: (H - 280) / 2 + 80, left: -((H - 280) / 2) + 200 },
    titleV: { fontSize: 110, color: p.palette.text, fontFamily: "Georgia", letterSpacing: 4 },
    bottom: {},
    sub: { fontSize: 26, color: p.palette.text, fontStyle: "italic", marginBottom: 20, lineHeight: 38 },
    addr: { fontSize: 22, color: p.palette.text, opacity: 0.8, marginBottom: 10 },
    org: { fontSize: 20, letterSpacing: 4, color: p.palette.accent, textTransform: "uppercase" },
    photoWrap: { flex: 1, overflow: "hidden", position: "relative" },
    photo: { width: "100%", height: "100%", opacity: 0.95 },
    veil: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.2)" },
    seal: { position: "absolute", top: 60, right: 60, width: 110, height: 110, borderRadius: 55, borderWidth: 2, borderColor: p.palette.accent, alignItems: "center", justifyContent: "center" },
    sealTxt: { color: p.palette.accent, fontSize: 12, letterSpacing: 3, textAlign: "center" },
  });
  return (
    <View style={s.root}>
      <View style={s.spine}>
        <Text style={s.eye}>{eyebrow(p.dateLabel, p.location, " │ ")}</Text>
        <View style={s.titleBlock}>
          <Text style={s.titleV} numberOfLines={1}>{p.title}</Text>
        </View>
        <View style={s.bottom}>
          {p.subtitle ? <Text style={s.sub}>{p.subtitle}</Text> : null}
          {p.locationAddress ? <Text style={s.addr}>{p.locationAddress}</Text> : null}
          {p.organizer ? <Text style={s.org}>{p.organizer}</Text> : null}
        </View>
      </View>
      <View style={s.photoWrap}>
        <Image source={{ uri: p.coverUri }} style={s.photo} resizeMode="cover" />
        <View style={s.veil} />
        <View style={s.seal}>
          <Text style={s.sealTxt}>{"INVITATION\n· NOCTURNE ·"}</Text>
        </View>
      </View>
    </View>
  );
}
