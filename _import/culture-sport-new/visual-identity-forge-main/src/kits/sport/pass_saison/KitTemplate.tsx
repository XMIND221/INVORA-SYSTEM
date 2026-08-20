import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../_shared/types";
import { eyebrow } from "../../_shared/types";

const W = 1032, H = 650;

export default function KitTemplate(p: KitProps) {
  const s = StyleSheet.create({
    root: { width: W, height: H, backgroundColor: p.palette.surface, padding: 26, flexDirection: "row" },
    stripL: { width: 14, backgroundColor: p.palette.accent, marginRight: 22 },
    photo: { width: 260, height: "100%", marginRight: 24 },
    img: { width: "100%", height: "100%" },
    body: { flex: 1, justifyContent: "space-between" },
    head: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
    eye: { fontSize: 12, letterSpacing: 5, color: p.palette.accent, fontWeight: "800" },
    stampWrap: { borderWidth: 2, borderColor: p.palette.accent, padding: 10, transform: [{ rotate: "-4deg" }] },
    stampTxt: { color: p.palette.accent, fontSize: 11, letterSpacing: 3, fontWeight: "900" },
    title: { fontSize: 52, color: p.palette.text, fontWeight: "900", letterSpacing: -1, marginTop: 10, lineHeight: 54 },
    sub: { color: p.palette.text, fontSize: 16, opacity: 0.85, marginTop: 6 },
    grid: { flexDirection: "row", gap: 24, marginTop: 14 },
    cell: { borderTopWidth: 2, borderTopColor: p.palette.accent, paddingTop: 8, flex: 1 },
    cl: { fontSize: 10, letterSpacing: 3, color: p.palette.accent, textTransform: "uppercase" },
    cv: { fontSize: 16, color: p.palette.text, marginTop: 4, fontWeight: "700" },
    foot: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 12 },
    org: { color: p.palette.text, fontSize: 11, letterSpacing: 4, opacity: 0.85, textTransform: "uppercase" },
    barcode: { flexDirection: "row", gap: 2 },
    bar: { width: 2, backgroundColor: p.palette.text, height: 36 },
    barTh: { width: 4, backgroundColor: p.palette.text, height: 36 },
  });
  const bars = [1,2,1,2,1,1,2,1,1,2,1,2,2,1,1,2,1,1,2,1,1,2];
  return (
    <View style={s.root}>
      <View style={s.stripL} />
      <View style={s.photo}>
        <Image source={{ uri: p.coverUri }} style={s.img} resizeMode="cover" />
      </View>
      <View style={s.body}>
        <View>
          <View style={s.head}>
            <Text style={s.eye}>{eyebrow(p.dateLabel, p.location)}</Text>
            <View style={s.stampWrap}><Text style={s.stampTxt}>PASS · SAISON</Text></View>
          </View>
          <Text style={s.title} numberOfLines={2}>{p.title.toUpperCase()}</Text>
          {p.subtitle ? <Text style={s.sub}>{p.subtitle}</Text> : null}
          <View style={s.grid}>
            <View style={s.cell}><Text style={s.cl}>Abonné</Text><Text style={s.cv}>K. DIALLO</Text></View>
            <View style={s.cell}><Text style={s.cl}>Numéro</Text><Text style={s.cv}>#0427</Text></View>
            <View style={s.cell}><Text style={s.cl}>Tribune</Text><Text style={s.cv}>Nord</Text></View>
          </View>
        </View>
        <View style={s.foot}>
          {p.organizer ? <Text style={s.org}>— {p.organizer}</Text> : null}
          <View style={s.barcode}>{bars.map((b, i) => <View key={i} style={b === 2 ? s.barTh : s.bar} />)}</View>
        </View>
      </View>
    </View>
  );
}
