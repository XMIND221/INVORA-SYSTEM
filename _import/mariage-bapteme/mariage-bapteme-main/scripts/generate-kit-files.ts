/**
 * One-off generator: writes kit.meta.json + KitTemplate.tsx (RN source) per kit.
 * Run: bun scripts/generate-kit-files.ts
 */
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

type Format = "affiche" | "invitation" | "story" | "digital" | "billet";
const FORMAT_DIMS: Record<Format, { w: number; h: number }> = {
  affiche: { w: 1080, h: 1920 },
  invitation: { w: 1080, h: 1440 },
  story: { w: 1080, h: 1920 },
  digital: { w: 1032, h: 650 },
  billet: { w: 1200, h: 500 },
};

type KitDef = {
  categorySlug: string;
  name: string;
  label: string;
  primarySupportKind: Format;
  palette: { primary: string; accent: string; text: string; surface: string; ink: string };
  mood: string[];
  tags: string[];
  brief: string;
  templateId: string;
  photoComposition: string;
};

const kits: KitDef[] = [
  // MARIAGE
  { categorySlug: "mariage", name: "voute_des_promesses", label: "Voûte des Promesses", primarySupportKind: "affiche", palette: { primary: "#B8893C", accent: "#E8D9B5", text: "#2A1F12", surface: "#FBF6EA", ink: "#1A1208" }, mood: ["elegant","festive","cultural"], tags: ["arche","or","voûte"], brief: "Arche dorée voûtée enchâssant la photo, double cadre or sacralisant l'union.", templateId: "voute-arch-double-frame", photoComposition: "arch" },
  { categorySlug: "mariage", name: "memoire_des_lignages", label: "Mémoire des Lignages", primarySupportKind: "invitation", palette: { primary: "#8B5E34", accent: "#C9A876", text: "#3A2818", surface: "#F2E8D5", ink: "#1F1408" }, mood: ["elegant","cultural","intimate"], tags: ["parchemin","héritage","ovale"], brief: "Parchemin héritage avec portrait ovale centré, calligraphie patrimoniale.", templateId: "parchment-oval-heritage", photoComposition: "oval" },
  { categorySlug: "mariage", name: "serment_editorial", label: "Serment Éditorial", primarySupportKind: "affiche", palette: { primary: "#1F1F1F", accent: "#C9A14A", text: "#1A1A1A", surface: "#F7F4EE", ink: "#0A0A0A" }, mood: ["modern","elegant","editorial"], tags: ["magazine","split","éditorial"], brief: "Split magazine 55/45 — photo colonne gauche, typographie monumentale à droite.", templateId: "magazine-split-55", photoComposition: "magazine-split" },
  { categorySlug: "mariage", name: "canopee_nuptiale", label: "Canopée Nuptiale", primarySupportKind: "invitation", palette: { primary: "#3A5A3F", accent: "#D4B976", text: "#1F2E22", surface: "#F1ECDA", ink: "#0F1A12" }, mood: ["botanique","elegant","intimate"], tags: ["arche","canopée","végétal"], brief: "Grande arche végétale botanique encadrant la photo entière.", templateId: "botanical-canopy-arch", photoComposition: "arch" },
  { categorySlug: "mariage", name: "minuit_souverain", label: "Minuit Souverain", primarySupportKind: "affiche", palette: { primary: "#0D1B2A", accent: "#D4AF37", text: "#FFFFFF", surface: "#0D1B2A", ink: "#FFFFFF" }, mood: ["elegant","modern","intense"], tags: ["plein","nuit","overlay"], brief: "Photo plein cadre dominant, bandeau noir bas avec texte overlay or.", templateId: "full-bleed-bottom-overlay", photoComposition: "full-bleed" },
  { categorySlug: "mariage", name: "couronnement_kente", label: "Couronnement Kente", primarySupportKind: "affiche", palette: { primary: "#C7892D", accent: "#1A3A6B", text: "#2A1A08", surface: "#F5EBD2", ink: "#1A1208" }, mood: ["festive","cultural","afro-luxe"], tags: ["kente","or","cultural"], brief: "Photo encadrée or entre deux bandes kente verticales colorées.", templateId: "kente-bands-frame", photoComposition: "triptych" },
  { categorySlug: "mariage", name: "crepuscule_boheme", label: "Crépuscule Bohème", primarySupportKind: "story", palette: { primary: "#E8A87C", accent: "#5B3A2E", text: "#FFFFFF", surface: "#2A1810", ink: "#FFFFFF" }, mood: ["intimate","bohème","modern"], tags: ["story","gradient","plein"], brief: "Story photo plein écran + gradient bas saturé palette.accent.", templateId: "story-fullbleed-gradient", photoComposition: "story-overlay" },
  { categorySlug: "mariage", name: "cristal_de_reception", label: "Cristal de Réception", primarySupportKind: "invitation", palette: { primary: "#A8C8D8", accent: "#D4AF37", text: "#1A2E3A", surface: "#EEF5F8", ink: "#0F1A22" }, mood: ["elegant","modern","luminous"], tags: ["cristal","glacé","lumineux"], brief: "Photo dans cadre glacé lumineux, halos et reflets cristallins.", templateId: "crystal-frame-luminous", photoComposition: "octagon" },
  { categorySlug: "mariage", name: "coucher_d_union", label: "Coucher d'Union", primarySupportKind: "digital", palette: { primary: "#C25450", accent: "#F5D67C", text: "#2A0F0D", surface: "#FBEDD9", ink: "#1A0808" }, mood: ["intimate","warm","modern"], tags: ["pass","médaillon","digital"], brief: "Pass digital horizontal avec médaillon photo circulaire et carte d'invitation.", templateId: "digital-pass-medallion", photoComposition: "pass-medallion" },
  { categorySlug: "mariage", name: "affiche_cinema_nuptial", label: "Affiche Cinéma Nuptial", primarySupportKind: "affiche", palette: { primary: "#1A1A1A", accent: "#E8C26B", text: "#F5F1E8", surface: "#0F0F0F", ink: "#F5F1E8" }, mood: ["editorial","modern","dramatic"], tags: ["cinéma","générique","héro"], brief: "Photo héro 75% haut, crédits style générique de film en bas.", templateId: "cinema-poster-credits", photoComposition: "cinema-top" },
  // BAPTÊME
  { categorySlug: "bapteme", name: "halo_angelique", label: "Halo Angélique", primarySupportKind: "affiche", palette: { primary: "#D4AF37", accent: "#E8D9B5", text: "#3A2F1F", surface: "#FBF6EA", ink: "#1F1808" }, mood: ["elegant","sacré","intimate"], tags: ["halo","cercle","ivoire"], brief: "Cercle doré radieux, photo dans le halo, fond ivoire.", templateId: "halo-circle-ivory", photoComposition: "circle" },
  { categorySlug: "bapteme", name: "palme_benediction", label: "Palme Bénédiction", primarySupportKind: "invitation", palette: { primary: "#5A7A4F", accent: "#C9A876", text: "#22321F", surface: "#F1ECDA", ink: "#10180D" }, mood: ["botanique","sacré","douceur"], tags: ["palme","ovale","végétal"], brief: "Arche végétale discrète en palmes, photo ovale centrée.", templateId: "palm-oval-arch", photoComposition: "oval" },
  { categorySlug: "bapteme", name: "berceau_de_lumiere", label: "Berceau de Lumière", primarySupportKind: "invitation", palette: { primary: "#F2C2BD", accent: "#A8C8D8", text: "#3A2828", surface: "#FBF1ED", ink: "#1A1010" }, mood: ["douceur","intimate","pastel"], tags: ["polaroid","pastel","berceau"], brief: "Polaroid centré tilté, pastels palette.accent en taches diffuses.", templateId: "polaroid-pastel-tilt", photoComposition: "polaroid" },
  { categorySlug: "bapteme", name: "grace_kente", label: "Grâce Kente", primarySupportKind: "invitation", palette: { primary: "#C7892D", accent: "#5A7A4F", text: "#2A1A08", surface: "#FBF1DD", ink: "#1F1208" }, mood: ["cultural","festive","afro-luxe"], tags: ["kente","famille","cultural"], brief: "Bandes kente horizontales encadrant photo rectangle.", templateId: "kente-rect-frame", photoComposition: "diptych" },
  { categorySlug: "bapteme", name: "chapelle_de_pierre", label: "Chapelle de Pierre", primarySupportKind: "affiche", palette: { primary: "#7A6E5D", accent: "#D4AF37", text: "#2A2418", surface: "#E8E0CE", ink: "#1A1408" }, mood: ["sacré","intemporel","intimate"], tags: ["pierre","chapelle","texture"], brief: "Texture pierre dominante, photo centrale en cadre taillé.", templateId: "stone-chapel-centered", photoComposition: "octagon" },
  { categorySlug: "bapteme", name: "vitrail_sacre", label: "Vitrail Sacré", primarySupportKind: "affiche", palette: { primary: "#3A5A8B", accent: "#D4AF37", text: "#FBF6EA", surface: "#1A2A4A", ink: "#FBF6EA" }, mood: ["sacré","elegant","dramatic"], tags: ["vitrail","ogive","lumineux"], brief: "Photo sous ogive gothique, accents lumineux palette.primary.", templateId: "stained-glass-arch", photoComposition: "arch" },
  { categorySlug: "bapteme", name: "cercle_familial", label: "Cercle Familial", primarySupportKind: "invitation", palette: { primary: "#A8784A", accent: "#E8D9B5", text: "#3A2818", surface: "#FBF6EA", ink: "#1F1408" }, mood: ["intimate","famille","elegant"], tags: ["médaillon","famille","serif"], brief: "Médaillon photo circulaire + noms parents en serif élégant.", templateId: "medallion-parents-serif", photoComposition: "circle" },
  { categorySlug: "bapteme", name: "parchemin_de_naissance", label: "Parchemin de Naissance", primarySupportKind: "affiche", palette: { primary: "#8B5E34", accent: "#D4AF37", text: "#3A2818", surface: "#F2E8D5", ink: "#1F1408" }, mood: ["intimate","héritage","elegant"], tags: ["parchemin","split","naissance"], brief: "Split 40/60 texte parchemin gauche, photo droite plein cadre.", templateId: "parchment-split-40-60", photoComposition: "magazine-split" },
  { categorySlug: "bapteme", name: "story_communaute", label: "Story Communauté", primarySupportKind: "story", palette: { primary: "#F2C2BD", accent: "#A8784A", text: "#FFFFFF", surface: "#3A2818", ink: "#FFFFFF" }, mood: ["intimate","douceur","communauté"], tags: ["story","famille","plein"], brief: "Story full bleed photo + gradient bas léger pour textes.", templateId: "story-soft-bottom", photoComposition: "story-overlay" },
  { categorySlug: "bapteme", name: "pass_famille", label: "Pass Famille", primarySupportKind: "digital", palette: { primary: "#A8784A", accent: "#5A7A4F", text: "#2A1A08", surface: "#FBF1DD", ink: "#1F1208" }, mood: ["intimate","famille","modern"], tags: ["pass","médaillon","bandeau"], brief: "Pass digital médaillon + bandeau dateLabel · location.", templateId: "family-pass-medallion", photoComposition: "pass-medallion" },
];

const root = "src/kits";

for (const k of kits) {
  const dir = join(root, k.categorySlug, k.name);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

  // 1. kit.meta.json
  writeFileSync(join(dir, "kit.meta.json"), JSON.stringify(k, null, 2) + "\n");

  // 2. KitTemplate.tsx — React Native source (generic shell mirroring the web composition)
  const dims = FORMAT_DIMS[k.primarySupportKind];
  const rn = `/**
 * ${k.label} — React Native template
 * Format: ${k.primarySupportKind} ${dims.w}×${dims.h}
 * templateId: ${k.templateId}
 * photoComposition: ${k.photoComposition}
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

export type ${pascal(k.name)}Props = {
  title: string;
  subtitle: string;
  dateLabel: string;
  location: string;
  locationAddress: string;
  coverUri: string;
  organizer: string;
  palette: KitPalette;
};

const W = ${dims.w};
const H = ${dims.h};

function parseCoupleTitle(title: string): string[] {
  const m = title.match(/^(.+?)\\s+(?:&|et)\\s+(.+)$/i);
  return m ? [m[1].trim(), m[2].trim()] : [title];
}
function eyebrow(date: string, location: string, sep: "·" | "|" = "·") {
  return \`\${date.toUpperCase()} \${sep} \${location.toUpperCase()}\`;
}

export default function ${pascal(k.name)}({
  title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette,
}: ${pascal(k.name)}Props) {
  const names = parseCoupleTitle(title);
  return (
    <View style={[styles.root, { backgroundColor: palette.surface, width: W, height: H }]}>
      {/* photo hero — composition: ${k.photoComposition} */}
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
  eyebrow: { position: "absolute", top: ${Math.round(dims.h * 0.06)}, left: 0, right: 0, alignItems: "center" },
  eyebrowText: { fontSize: ${Math.round(dims.w * 0.02)}, letterSpacing: 6, fontWeight: "500" },
  titleWrap: { position: "absolute", top: ${Math.round(dims.h * 0.55)}, left: 0, right: 0, alignItems: "center", paddingHorizontal: ${Math.round(dims.w * 0.08)} },
  titleLine: { fontSize: ${Math.round(dims.w * 0.11)}, fontFamily: "CormorantGaramond-Italic", lineHeight: ${Math.round(dims.w * 0.12)}, textAlign: "center" },
  titleSingle: { fontSize: ${Math.round(dims.w * 0.09)}, fontFamily: "CormorantGaramond-Italic", textAlign: "center" },
  amp: { fontSize: ${Math.round(dims.w * 0.07)}, fontFamily: "CormorantGaramond-Italic", marginVertical: 8 },
  subtitle: { fontSize: ${Math.round(dims.w * 0.028)}, fontStyle: "italic", marginTop: 18, opacity: 0.9, textAlign: "center" },
  footer: { position: "absolute", bottom: ${Math.round(dims.h * 0.04)}, left: 0, right: 0, alignItems: "center" },
  footerText: { fontSize: ${Math.round(dims.w * 0.022)}, opacity: 0.85 },
  footerOrg: { fontSize: ${Math.round(dims.w * 0.018)}, letterSpacing: 5, marginTop: 8 },
});

export const ${k.name.toUpperCase()}_META = ${JSON.stringify(k, null, 2)} as const;
`;
  writeFileSync(join(dir, "KitTemplate.tsx"), rn);
}

function pascal(s: string) {
  return s.split("_").map(p => p.charAt(0).toUpperCase() + p.slice(1)).join("");
}

console.log(`Wrote ${kits.length * 2} files for ${kits.length} kits.`);
