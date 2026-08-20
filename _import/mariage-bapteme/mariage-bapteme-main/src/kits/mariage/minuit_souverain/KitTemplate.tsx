// @ts-nocheck — React Native source consumed by INVORA mobile app (not web)
/**
 * Minuit Souverain — React Native template
 * Format: affiche 1080×1920
 * templateId: full-bleed-bottom-overlay
 * photoComposition: full-bleed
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

export type MinuitSouverainProps = {
  title: string;
  subtitle: string;
  dateLabel: string;
  location: string;
  locationAddress: string;
  coverUri: string;
  organizer: string;
  palette: KitPalette;
};

const W = 1080;
const H = 1920;

function parseCoupleTitle(title: string): string[] {
  const m = title.match(/^(.+?)\s+(?:&|et)\s+(.+)$/i);
  return m ? [m[1].trim(), m[2].trim()] : [title];
}
function eyebrow(date: string, location: string, sep: "·" | "|" = "·") {
  return `${date.toUpperCase()} ${sep} ${location.toUpperCase()}`;
}

export default function MinuitSouverain({
  title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette,
}: MinuitSouverainProps) {
  const names = parseCoupleTitle(title);
  return (
    <View style={[styles.root, { backgroundColor: palette.surface, width: W, height: H }]}>
      {/* photo hero — composition: full-bleed */}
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
  eyebrow: { position: "absolute", top: 115, left: 0, right: 0, alignItems: "center" },
  eyebrowText: { fontSize: 22, letterSpacing: 6, fontWeight: "500" },
  titleWrap: { position: "absolute", top: 1056, left: 0, right: 0, alignItems: "center", paddingHorizontal: 86 },
  titleLine: { fontSize: 119, fontFamily: "CormorantGaramond-Italic", lineHeight: 130, textAlign: "center" },
  titleSingle: { fontSize: 97, fontFamily: "CormorantGaramond-Italic", textAlign: "center" },
  amp: { fontSize: 76, fontFamily: "CormorantGaramond-Italic", marginVertical: 8 },
  subtitle: { fontSize: 30, fontStyle: "italic", marginTop: 18, opacity: 0.9, textAlign: "center" },
  footer: { position: "absolute", bottom: 77, left: 0, right: 0, alignItems: "center" },
  footerText: { fontSize: 24, opacity: 0.85 },
  footerOrg: { fontSize: 19, letterSpacing: 5, marginTop: 8 },
});

export const MINUIT_SOUVERAIN_META = {
  "categorySlug": "mariage",
  "name": "minuit_souverain",
  "label": "Minuit Souverain",
  "primarySupportKind": "affiche",
  "palette": {
    "primary": "#0D1B2A",
    "accent": "#D4AF37",
    "text": "#FFFFFF",
    "surface": "#0D1B2A",
    "ink": "#FFFFFF"
  },
  "mood": [
    "elegant",
    "modern",
    "intense"
  ],
  "tags": [
    "plein",
    "nuit",
    "overlay"
  ],
  "brief": "Photo plein cadre dominant, bandeau noir bas avec texte overlay or.",
  "templateId": "full-bleed-bottom-overlay",
  "photoComposition": "full-bleed"
} as const;
