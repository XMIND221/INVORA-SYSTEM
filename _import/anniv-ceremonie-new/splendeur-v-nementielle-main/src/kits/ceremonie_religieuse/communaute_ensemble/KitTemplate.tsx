import { View, Text, Image } from "react-native";
import type { KitProps } from "@/lib/kit-types";
import { eyebrow } from "@/lib/kit-types";

const W = 1032;
const H = 650;

export default function CommunauteEnsemble({ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }: KitProps) {
  return (
    <View style={{ width: W, height: H, backgroundColor: palette.surface, overflow: "hidden", flexDirection: "row" }}>
      {/* Header bar top */}
      <View style={{ position: "absolute", top: 0, left: 0, right: 0, height: 60, backgroundColor: palette.primary, paddingHorizontal: 30, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Text style={{ color: palette.accent, fontSize: 14, letterSpacing: 8, fontWeight: "800" }}>INVORA · CÉRÉMONIE</Text>
        <Text style={{ color: palette.text, fontSize: 12, letterSpacing: 4 }}>{eyebrow(dateLabel, location)}</Text>
      </View>

      {/* Left photo */}
      <View style={{ marginTop: 60, width: 320, padding: 20 }}>
        <View style={{ flex: 1, overflow: "hidden", borderWidth: 3, borderColor: palette.accent }}>
          <Image source={{ uri: coverUri }} resizeMode="cover" style={{ width: "100%", height: "100%" }} />
        </View>
      </View>

      {/* Perforation */}
      <View style={{ marginTop: 80, marginBottom: 30, width: 1, borderLeftWidth: 1, borderStyle: "dashed", borderColor: palette.accent }} />

      {/* Program */}
      <View style={{ flex: 1, marginTop: 80, padding: 24 }}>
        <Text style={{ fontSize: 30, color: palette.text, fontFamily: "serif", fontStyle: "italic" }}>{title}</Text>
        {subtitle ? <Text style={{ marginTop: 4, fontSize: 14, color: palette.accent, letterSpacing: 4 }}>{subtitle?.toUpperCase()}</Text> : null}
        <View style={{ marginTop: 18, height: 1, backgroundColor: palette.accent, opacity: 0.35 }} />

        {[
          { t: "07h00", l: "Accueil & récitation" },
          { t: "09h30", l: "Cérémonie principale" },
          { t: "13h00", l: "Repas communautaire" },
        ].map((r) => (
          <View key={r.t} style={{ marginTop: 12, flexDirection: "row", justifyContent: "space-between", borderBottomWidth: 1, borderColor: palette.accent + "30", paddingBottom: 6 }}>
            <Text style={{ color: palette.accent, fontSize: 14, letterSpacing: 2, fontWeight: "800" }}>{r.t}</Text>
            <Text style={{ color: palette.text, fontSize: 14, letterSpacing: 1 }}>{r.l}</Text>
          </View>
        ))}

        <View style={{ marginTop: 20, flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={{ color: palette.text, fontSize: 11, letterSpacing: 3 }}>{locationAddress?.toUpperCase()}</Text>
          <Text style={{ color: palette.accent, fontSize: 11, letterSpacing: 4, fontWeight: "700" }}>{organizer?.toUpperCase()}</Text>
        </View>
      </View>
    </View>
  );
}