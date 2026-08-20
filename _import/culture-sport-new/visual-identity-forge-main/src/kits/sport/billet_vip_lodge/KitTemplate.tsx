import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import type { KitProps } from "../../_shared/types";
import { eyebrow } from "../../_shared/types";

const W = 1200, H = 500;

export default function KitTemplate(p: KitProps) {
  const s = StyleSheet.create({
    root: { width: W, height: H, backgroundColor: p.palette.surface, flexDirection: "row", alignItems: "center", padding: 30 },
    medal: { width: H - 60, height: H - 60, borderRadius: (H - 60) / 2, overflow: "hidden", borderWidth: 4, borderColor: p.palette.accent },
    photo: { width: "100%", height: "100%" },
    body: { flex: 1, paddingHorizontal: 38, justifyContent: "space-between", height: "100%", paddingVertical: 10 },
    chip: { alignSelf: "flex-start", paddingHorizontal: 14, paddingVertical: 6, borderWidth: 2, borderColor: p.palette.accent },
    chipTxt: { color: p.palette.accent, fontSize: 12, letterSpacing: 5, fontWeight: "900" },
    title: { fontSize: 60, color: p.palette.text, fontWeight: "900", letterSpacing: -1, lineHeight: 62, marginTop: 8 },
    sub: { color: p.palette.text, fontSize: 16, opacity: 0.85, marginTop: 6 },
    rule: { width: 90, height: 3, backgroundColor: p.palette.accent, marginVertical: 16 },
    rows: { flexDirection: "row", gap: 30 },
    cl: { fontSize: 10, letterSpacing: 3, color: p.palette.accent, textTransform: "uppercase" },
    cv: { fontSize: 16, color: p.palette.text, marginTop: 4 },
    sealCol: { width: 180, alignItems: "center", justifyContent: "center" },
    seal: { width: 130, height: 130, borderRadius: 65, borderWidth: 3, borderColor: p.palette.accent, alignItems: "center", justifyContent: "center" },
    sealLab: { color: p.palette.accent, fontSize: 10, letterSpacing: 3 },
    sealVal: { color: p.palette.text, fontSize: 32, fontWeight: "900" },
    sealOrg: { color: p.palette.accent, fontSize: 9, letterSpacing: 3, marginTop: 12 },
  });
  return (
    <View style={s.root}>
      <View style={s.medal}>
        <Image source={{ uri: p.coverUri }} style={s.photo} resizeMode="cover" />
      </View>
      <View style={s.body}>
        <View>
          <View style={s.chip}><Text style={s.chipTxt}>VIP · LOGE OR</Text></View>
          <Text style={s.title} numberOfLines={2}>{p.title.toUpperCase()}</Text>
          {p.subtitle ? <Text style={s.sub}>{p.subtitle}</Text> : null}
        </View>
        <View>
          <View style={s.rule} />
          <View style={s.rows}>
            <View><Text style={s.cl}>Date</Text><Text style={s.cv}>{p.dateLabel}</Text></View>
            <View><Text style={s.cl}>Lieu</Text><Text style={s.cv}>{p.locationAddress || p.location}</Text></View>
          </View>
        </View>
      </View>
      <View style={s.sealCol}>
        <View style={s.seal}>
          <Text style={s.sealLab}>LOGE</Text>
          <Text style={s.sealVal}>04</Text>
        </View>
        {p.organizer ? <Text style={s.sealOrg}>{p.organizer}</Text> : null}
      </View>
    </View>
  );
}
