import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../_shared/types";
import { eyebrow } from "../../_shared/types";

const W = 1032, H = 650;

export default function KitTemplate(p: KitProps) {
  const s = StyleSheet.create({
    root: { width: W, height: H, backgroundColor: p.palette.surface, flexDirection: "row", padding: 28 },
    left: { width: H - 56, height: H - 56, borderRadius: (H - 56) / 2, overflow: "hidden", borderWidth: 4, borderColor: p.palette.accent },
    photo: { width: "100%", height: "100%" },
    right: { flex: 1, paddingLeft: 38, paddingRight: 20, paddingVertical: 18, justifyContent: "space-between" },
    eye: { fontSize: 14, letterSpacing: 5, color: p.palette.accent, fontWeight: "700" },
    title: { fontSize: 56, color: p.palette.text, fontFamily: "Georgia", lineHeight: 60, marginTop: 6 },
    sub: { fontSize: 16, color: p.palette.text, fontStyle: "italic", marginTop: 8 },
    rule: { width: 80, height: 2, backgroundColor: p.palette.accent, marginVertical: 14 },
    grid: { flexDirection: "row", justifyContent: "space-between" },
    cell: { flex: 1 },
    cellLab: { fontSize: 10, letterSpacing: 3, color: p.palette.accent, textTransform: "uppercase" },
    cellVal: { fontSize: 14, color: p.palette.text, marginTop: 4 },
    foot: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
    org: { fontSize: 11, letterSpacing: 4, color: p.palette.text, textTransform: "uppercase", opacity: 0.85 },
    seal: { width: 64, height: 64, borderRadius: 32, borderWidth: 2, borderColor: p.palette.accent, alignItems: "center", justifyContent: "center" },
    sealTxt: { color: p.palette.accent, fontSize: 8, letterSpacing: 2, textAlign: "center" },
  });
  return (
    <View style={s.root}>
      <View style={s.left}>
        <Image source={{ uri: p.coverUri }} style={s.photo} resizeMode="cover" />
      </View>
      <View style={s.right}>
        <View>
          <Text style={s.eye}>{eyebrow(p.dateLabel, p.location)}</Text>
          <Text style={s.title} numberOfLines={2}>{p.title}</Text>
          {p.subtitle ? <Text style={s.sub}>{p.subtitle}</Text> : null}
        </View>
        <View style={s.rule} />
        <View style={s.grid}>
          <View style={s.cell}><Text style={s.cellLab}>Pass</Text><Text style={s.cellVal}>Multi-sites</Text></View>
          <View style={s.cell}><Text style={s.cellLab}>Sites</Text><Text style={s.cellVal}>07 lieux</Text></View>
          <View style={s.cell}><Text style={s.cellLab}>Validité</Text><Text style={s.cellVal}>{p.dateLabel}</Text></View>
        </View>
        <View style={s.foot}>
          {p.organizer ? <Text style={s.org}>— {p.organizer}</Text> : null}
          <View style={s.seal}><Text style={s.sealTxt}>{"INVORA\n· SCEAU ·"}</Text></View>
        </View>
      </View>
    </View>
  );
}
