import { View, Text, Image } from "react-native";
import type { KitProps } from "@/kits/types";
import { eyebrow } from "@/kits/types";

const W = 1080, H = 1920;

export default function KitTemplate(p: KitProps) {
  return (
    <View style={{ width: W, height: H, backgroundColor: p.palette.primary, overflow: "hidden" }}>
      {/* full bleed photo */}
      <Image source={{ uri: p.coverUri }} resizeMode="cover" style={{ position: "absolute", inset: 0, width: W, height: H, opacity: 0.85 }} />
      {/* vignettes haut + bas */}
      <View style={{ position: "absolute", top: 0, left: 0, right: 0, height: 300, backgroundColor: "rgba(0,0,0,0.45)" }} />
      <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 700, backgroundColor: "rgba(0,0,0,0.55)" }} />
      {/* top eyebrow */}
      <View style={{ position: "absolute", top: 100, left: 60, right: 60, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text style={{ color: p.palette.text, fontFamily: "Space Grotesk, sans-serif", fontSize: 22, letterSpacing: 6, fontWeight: "700" }}>{p.location.toUpperCase()}</Text>
        <View style={{ paddingHorizontal: 18, paddingVertical: 8, borderWidth: 1, borderColor: p.palette.accent }}>
          <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 18, letterSpacing: 4 }}>LIVE</Text>
        </View>
      </View>
      {/* mega title bas */}
      <View style={{ position: "absolute", bottom: 220, left: 50, right: 50 }}>
        <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 22, letterSpacing: 6, marginBottom: 20 }}>{p.dateLabel.toUpperCase()}</Text>
        <Text style={{ color: p.palette.text, fontFamily: "Archivo Black, sans-serif", fontSize: 200, lineHeight: 180, letterSpacing: -8 }}>
          {p.title}
        </Text>
        {p.subtitle ? (
          <Text style={{ color: p.palette.text, fontFamily: "Space Grotesk, sans-serif", fontSize: 24, marginTop: 24, opacity: 0.9, lineHeight: 32 }}>{p.subtitle}</Text>
        ) : null}
      </View>
      {/* footer */}
      <View style={{ position: "absolute", bottom: 60, left: 60, right: 60, flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={{ color: p.palette.text, fontFamily: "Space Grotesk, sans-serif", fontSize: 20, letterSpacing: 2, opacity: 0.8 }}>{p.locationAddress}</Text>
        <Text style={{ color: p.palette.text, fontFamily: "Space Grotesk, sans-serif", fontSize: 20, letterSpacing: 2, opacity: 0.8 }}>{p.organizer}</Text>
      </View>
    </View>
  );
}
