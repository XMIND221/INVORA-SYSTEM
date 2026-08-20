import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../_shared/types";
import { eyebrow } from "../../_shared/types";

const W = 1080, H = 1920;

export default function KitTemplate(p: KitProps) {
  const s = StyleSheet.create({
    root: { width: W, height: H, flexDirection: "row", overflow: "hidden" },
    leftCol: { flex: 1, backgroundColor: p.palette.primary, padding: 70, justifyContent: "space-between" },
    rightCol: { flex: 1, backgroundColor: p.palette.accent, padding: 70, justifyContent: "space-between" },
    bigVS: {
      position: "absolute", left: 0, right: 0, top: H / 2 - 120, alignItems: "center",
    },
    diamond: {
      width: 360, height: 360, backgroundColor: p.palette.surface, transform: [{ rotate: "45deg" }],
      alignItems: "center", justifyContent: "center", overflow: "hidden",
    },
    photoMask: { position: "absolute", width: 360, height: 360, transform: [{ rotate: "-45deg" }] },
    photo: { width: "100%", height: "100%" },
    vsTxt: { position: "absolute", color: p.palette.surface, fontSize: 92, fontWeight: "900", fontStyle: "italic", letterSpacing: -4 },
    side: { color: p.palette.text, fontWeight: "900", fontSize: 78, letterSpacing: -2, lineHeight: 78 },
    sideAlt: { color: p.palette.surface, fontWeight: "900", fontSize: 78, letterSpacing: -2, lineHeight: 78 },
    eye: { fontSize: 22, letterSpacing: 6, fontWeight: "800" },
    sub: { fontSize: 24, fontWeight: "700", letterSpacing: 1 },
    org: { fontSize: 18, letterSpacing: 5, fontWeight: "800", textTransform: "uppercase" },
  });
  const couple = (p.title.includes(" vs ") ? p.title.split(" vs ") : p.title.split(" "));
  const left = couple[0] || p.title;
  const right = couple.slice(1).join(" ") || "—";
  return (
    <View style={s.root}>
      <View style={s.leftCol}>
        <Text style={[s.eye, { color: p.palette.text }]}>{p.dateLabel.toUpperCase()}</Text>
        <Text style={s.side} numberOfLines={3}>{left.toUpperCase()}</Text>
        <Text style={[s.org, { color: p.palette.text }]}>DOMICILE</Text>
      </View>
      <View style={s.rightCol}>
        <Text style={[s.eye, { color: p.palette.surface }]}>{p.location.toUpperCase()}</Text>
        <Text style={s.sideAlt} numberOfLines={3}>{right.toUpperCase()}</Text>
        <Text style={[s.org, { color: p.palette.surface }]}>EXTÉRIEUR</Text>
      </View>
      <View style={s.bigVS}>
        <View style={s.diamond}>
          <View style={s.photoMask}>
            <Image source={{ uri: p.coverUri }} style={s.photo} resizeMode="cover" />
          </View>
        </View>
        <Text style={s.vsTxt}>VS</Text>
      </View>
      <View style={{ position: "absolute", bottom: 90, left: 0, right: 0, alignItems: "center" }}>
        {p.subtitle ? <Text style={[s.sub, { color: p.palette.text, backgroundColor: p.palette.ink, paddingHorizontal: 30, paddingVertical: 14 }]}>{p.subtitle.toUpperCase()}</Text> : null}
        {p.organizer ? <Text style={[s.org, { color: p.palette.ink, marginTop: 14 }]}>{p.organizer}</Text> : null}
      </View>
    </View>
  );
}
