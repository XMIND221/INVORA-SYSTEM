// @ts-nocheck — React Native source consumed by INVORA mobile app (not web)
/**
 * Coucher d'Union — React Native template
 * Format: digital 1032×650
 * templateId: digital-pass-medallion
 * photoComposition: pass-medallion
 *
 * NOTE: This is the canonical RN source used by INVORA mobile app.
 * The web preview (KitTemplate.web.tsx) renders the exact same composition
 * with the same props in the Lovable preview environment.
 */
import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";

export type KitPalette = {
  primary: string;
  accent: string;
  text: string;
  surface: string;
  ink: string;
};

export type CoucherDUnionProps = {
  title: string;
  subtitle: string;
  dateLabel: string;
  location: string;
  locationAddress: string;
  coverUri: string;
  organizer: string;
  palette: KitPalette;
};

const W = 1032;
const H = 650;

function parseCoupleTitle(title: string): string[] {
  const m = title.match(/^(.+?)\s+(?:&|et)\s+(.+)$/i);
  return m ? [m[1].trim(), m[2].trim()] : [title];
}
function eyebrow(date: string, location: string, sep: "·" | "|" = "·") {
  return `${date.toUpperCase()} ${sep} ${location.toUpperCase()}`;
}

export default function CoucherDUnion({
  title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette,
}: CoucherDUnionProps) {
  const names = parseCoupleTitle(title);
  return (
    <View style={[styles.root, { backgroundColor: palette.surface, width: W, height: H }]}>
      {/* photo hero — composition: pass-medallion */}
      <Image source={{ uri: coverUri }} resizeMode="cover" style={styles.cover} />
      <View style={[styles.scrim, { backgroundColor: "rgba(0,0,0,0.35)" }]} pointerEvents="none" />

      {/* eyebrow */}
      <View style={styles.eyebrow}>
        <Text style={[styles.eyebrowText, { color: palette.accent }]}>{eyebrow(dateLabel, location)}</Text>
      </View>

      {/* title */}
      <View style={styles.titleWrap}>
        {names.length === 2 ? (
          <>
            <Text style={[styles.titleLine, { color: palette.text }]}>{names[0]}</Text>
            <Text style={[styles.amp, { color: palette.accent }]}>&</Text>
            <Text style={[styles.titleLine, { color: palette.text }]}>{names[1]}</Text>
          </>
        ) : (
          <Text style={[styles.titleSingle, { color: palette.text }]}>{title}</Text>
        )}
        <Text style={[styles.subtitle, { color: palette.text }]}>{subtitle}</Text>
      </View>

      {/* footer */}
      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: palette.text }]}>{locationAddress}</Text>
        <Text style={[styles.footerOrg, { color: palette.accent }]}>{organizer.toUpperCase()}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { position: "relative", overflow: "hidden" },
  cover: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%" },
  scrim: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  eyebrow: { position: "absolute", top: 39, left: 0, right: 0, alignItems: "center" },
  eyebrowText: { fontSize: 21, letterSpacing: 6, fontWeight: "500" },
  titleWrap: { position: "absolute", top: 358, left: 0, right: 0, alignItems: "center", paddingHorizontal: 83 },
  titleLine: { fontSize: 114, fontFamily: "CormorantGaramond-Italic", lineHeight: 124, textAlign: "center" },
  titleSingle: { fontSize: 93, fontFamily: "CormorantGaramond-Italic", textAlign: "center" },
  amp: { fontSize: 72, fontFamily: "CormorantGaramond-Italic", marginVertical: 8 },
  subtitle: { fontSize: 29, fontStyle: "italic", marginTop: 18, opacity: 0.9, textAlign: "center" },
  footer: { position: "absolute", bottom: 26, left: 0, right: 0, alignItems: "center" },
  footerText: { fontSize: 23, opacity: 0.85 },
  footerOrg: { fontSize: 19, letterSpacing: 5, marginTop: 8 },
});

export const COUCHER_D_UNION_META = {
  "categorySlug": "mariage",
  "name": "coucher_d_union",
  "label": "Coucher d'Union",
  "primarySupportKind": "digital",
  "palette": {
    "primary": "#C25450",
    "accent": "#F5D67C",
    "text": "#2A0F0D",
    "surface": "#FBEDD9",
    "ink": "#1A0808"
  },
  "mood": [
    "intimate",
    "warm",
    "modern"
  ],
  "tags": [
    "pass",
    "médaillon",
    "digital"
  ],
  "brief": "Pass digital horizontal avec médaillon photo circulaire et carte d'invitation.",
  "templateId": "digital-pass-medallion",
  "photoComposition": "pass-medallion"
} as const;
