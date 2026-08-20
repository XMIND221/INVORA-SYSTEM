import { View, Text, Image } from "react-native";
import type { KitProps } from "@/kits/types";

const W = 1200, H = 500;

export default function KitTemplate(p: KitProps) {
  return (
    <View style={{ width: W, height: H, backgroundColor: p.palette.surface, flexDirection: "row" }}>
      {/* photo gauche */}
      <View style={{ width: 320, height: H, position: "relative" }}>
        <Image source={{ uri: p.coverUri }} resizeMode="cover" style={{ width: 320, height: H }} />
        <View style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.4)" }} />
        <View style={{ position: "absolute", bottom: 22, left: 22, right: 22 }}>
          <Text style={{ color: p.palette.accent, fontFamily: "Space Grotesk, sans-serif", fontSize: 10, letterSpacing: 3 }}>ORCHESTRE</Text>
          <Text style={{ color: p.palette.text, fontFamily: "Playfair Display, serif", fontSize: 26, lineHeight: 28, marginTop: 6, fontStyle: "italic" }}>{p.title}</Text>
        </View>
      </View>
      {/* perfo */}
      <View style={{ width: 22, height: H, justifyContent: "space-around", alignItems: "center" }}>
        {Array.from({ length: 22 }).map((_, i) => (<View key={i} style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: p.palette.accent, opacity: 0.5 }} />))}
      </View>
      {/* corps */}
      <View style={{ flex: 1, padding: 32, backgroundColor: p.palette.surface }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={{ color: p.palette.accent, fontFamily: "Cormorant Garamond, serif", fontSize: 18, letterSpacing: 5, fontStyle: "italic" }}>— BILLET ORCHESTRE —</Text>
          <Text style={{ color: p.palette.text, fontFamily: "Space Grotesk, sans-serif", fontSize: 11, letterSpacing: 3, opacity: 0.6 }}>{p.organizer.toUpperCase()}</Text>
        </View>
        {/* grille places */}
        <View style={{ flexDirection: "row", marginTop: 18, gap: 24 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: p.palette.text, fontFamily: "Space Grotesk, sans-serif", fontSize: 10, letterSpacing: 3, opacity: 0.6 }}>RANGÉE</Text>
            <Text style={{ color: p.palette.text, fontFamily: "Playfair Display, serif", fontSize: 64, lineHeight: 64, fontStyle: "italic" }}>C</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: p.palette.text, fontFamily: "Space Grotesk, sans-serif", fontSize: 10, letterSpacing: 3, opacity: 0.6 }}>SIÈGE</Text>
            <Text style={{ color: p.palette.text, fontFamily: "Playfair Display, serif", fontSize: 64, lineHeight: 64, fontStyle: "italic" }}>24</Text>
          </View>
          <View style={{ flex: 2 }}>
            <Text style={{ color: p.palette.text, fontFamily: "Space Grotesk, sans-serif", fontSize: 10, letterSpacing: 3, opacity: 0.6 }}>SÉANCE</Text>
            <Text style={{ color: p.palette.text, fontFamily: "Playfair Display, serif", fontSize: 28, lineHeight: 30, marginTop: 4 }}>{p.dateLabel}</Text>
            <Text style={{ color: p.palette.text, fontFamily: "Cormorant Garamond, serif", fontSize: 16, fontStyle: "italic", marginTop: 4, opacity: 0.7 }}>{p.location} · {p.locationAddress}</Text>
          </View>
        </View>
        {/* mini plan */}
        <View style={{ position: "absolute", bottom: 24, right: 32, flexDirection: "row", gap: 4 }}>
          {Array.from({ length: 18 }).map((_, i) => (
            <View key={i} style={{ width: 8, height: 14, backgroundColor: i === 9 ? p.palette.accent : "rgba(244,236,216,0.18)" }} />
          ))}
        </View>
      </View>
    </View>
  );
}
