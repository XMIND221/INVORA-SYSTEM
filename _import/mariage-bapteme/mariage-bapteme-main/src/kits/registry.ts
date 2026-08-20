import type { KitMeta, KitProps } from "./types";
import couple1 from "@/assets/kits/mariage-couple-1.jpg";
import couple2 from "@/assets/kits/mariage-couple-2.jpg";
import couple3 from "@/assets/kits/mariage-couple-3.jpg";
import couple4 from "@/assets/kits/mariage-couple-4.jpg";
import bap1 from "@/assets/kits/bapteme-1.jpg";
import bap2 from "@/assets/kits/bapteme-2.jpg";

import { VouteDesPromesses } from "./mariage/voute_des_promesses/KitTemplate.web";
import { MemoireDesLignages } from "./mariage/memoire_des_lignages/KitTemplate.web";
import { SermentEditorial } from "./mariage/serment_editorial/KitTemplate.web";
import { CanopeeNuptiale } from "./mariage/canopee_nuptiale/KitTemplate.web";
import { MinuitSouverain } from "./mariage/minuit_souverain/KitTemplate.web";
import { CouronnementKente } from "./mariage/couronnement_kente/KitTemplate.web";
import { CrepusculeBoheme } from "./mariage/crepuscule_boheme/KitTemplate.web";
import { CristalDeReception } from "./mariage/cristal_de_reception/KitTemplate.web";
import { CoucherDUnion } from "./mariage/coucher_d_union/KitTemplate.web";
import { AfficheCinemaNuptial } from "./mariage/affiche_cinema_nuptial/KitTemplate.web";

import { HaloAngelique } from "./bapteme/halo_angelique/KitTemplate.web";
import { PalmeBenediction } from "./bapteme/palme_benediction/KitTemplate.web";
import { BerceauDeLumiere } from "./bapteme/berceau_de_lumiere/KitTemplate.web";
import { GraceKente } from "./bapteme/grace_kente/KitTemplate.web";
import { ChapelleDePierre } from "./bapteme/chapelle_de_pierre/KitTemplate.web";
import { VitrailSacre } from "./bapteme/vitrail_sacre/KitTemplate.web";
import { CercleFamilial } from "./bapteme/cercle_familial/KitTemplate.web";
import { ParcheminDeNaissance } from "./bapteme/parchemin_de_naissance/KitTemplate.web";
import { StoryCommunaute } from "./bapteme/story_communaute/KitTemplate.web";
import { PassFamille } from "./bapteme/pass_famille/KitTemplate.web";

import type { ComponentType } from "react";

export type KitEntry = {
  meta: KitMeta;
  Component: ComponentType<KitProps>;
  demo: KitProps;
};

const mariageDemoBase = {
  title: "Amara & Koffi",
  subtitle: "Notre union sacrée",
  dateLabel: "SAM 14 JUN 2026",
  location: "DAKAR",
  locationAddress: "Domaine des Almadies · Route de Ngor",
  organizer: "Famille Diallo",
};

const baptemeDemoBase = {
  title: "Baptême de little Aïssatou",
  subtitle: "Un nouveau souffle béni",
  dateLabel: "DIM 22 MAR 2026",
  location: "ABIDJAN",
  locationAddress: "Cathédrale Saint-Paul · Plateau",
  organizer: "Famille Ndiaye",
};

export const kits: KitEntry[] = [
  // MARIAGE
  {
    meta: {
      categorySlug: "mariage",
      name: "voute_des_promesses",
      label: "Voûte des Promesses",
      primarySupportKind: "affiche",
      palette: { primary: "#B8893C", accent: "#E8D9B5", text: "#2A1F12", surface: "#FBF6EA", ink: "#1A1208" },
      mood: ["elegant", "festive", "cultural"],
      tags: ["arche", "or", "voûte"],
      brief: "Arche dorée voûtée enchâssant la photo, double cadre or sacralisant l'union.",
      templateId: "voute-arch-double-frame",
      photoComposition: "arch",
    },
    Component: VouteDesPromesses,
    demo: { ...mariageDemoBase, coverUri: couple1, palette: { primary: "#B8893C", accent: "#E8D9B5", text: "#2A1F12", surface: "#FBF6EA", ink: "#1A1208" } },
  },
  {
    meta: {
      categorySlug: "mariage",
      name: "memoire_des_lignages",
      label: "Mémoire des Lignages",
      primarySupportKind: "invitation",
      palette: { primary: "#8B5E34", accent: "#C9A876", text: "#3A2818", surface: "#F2E8D5", ink: "#1F1408" },
      mood: ["elegant", "cultural", "intimate"],
      tags: ["parchemin", "héritage", "ovale"],
      brief: "Parchemin héritage avec portrait ovale centré, calligraphie patrimoniale.",
      templateId: "parchment-oval-heritage",
      photoComposition: "oval",
    },
    Component: MemoireDesLignages,
    demo: { ...mariageDemoBase, coverUri: couple1, palette: { primary: "#8B5E34", accent: "#C9A876", text: "#3A2818", surface: "#F2E8D5", ink: "#1F1408" } },
  },
  {
    meta: {
      categorySlug: "mariage",
      name: "serment_editorial",
      label: "Serment Éditorial",
      primarySupportKind: "affiche",
      palette: { primary: "#1F1F1F", accent: "#C9A14A", text: "#1A1A1A", surface: "#F7F4EE", ink: "#0A0A0A" },
      mood: ["modern", "elegant", "editorial"],
      tags: ["magazine", "split", "éditorial"],
      brief: "Split magazine 55/45 — photo colonne gauche, typographie monumentale à droite.",
      templateId: "magazine-split-55",
      photoComposition: "magazine-split",
    },
    Component: SermentEditorial,
    demo: { ...mariageDemoBase, coverUri: couple3, palette: { primary: "#1F1F1F", accent: "#C9A14A", text: "#1A1A1A", surface: "#F7F4EE", ink: "#0A0A0A" } },
  },
  {
    meta: {
      categorySlug: "mariage",
      name: "canopee_nuptiale",
      label: "Canopée Nuptiale",
      primarySupportKind: "invitation",
      palette: { primary: "#3A5A3F", accent: "#D4B976", text: "#1F2E22", surface: "#F1ECDA", ink: "#0F1A12" },
      mood: ["botanique", "elegant", "intimate"],
      tags: ["arche", "canopée", "végétal"],
      brief: "Grande arche végétale botanique encadrant la photo entière.",
      templateId: "botanical-canopy-arch",
      photoComposition: "arch",
    },
    Component: CanopeeNuptiale,
    demo: { ...mariageDemoBase, coverUri: couple2, palette: { primary: "#3A5A3F", accent: "#D4B976", text: "#1F2E22", surface: "#F1ECDA", ink: "#0F1A12" } },
  },
  {
    meta: {
      categorySlug: "mariage",
      name: "minuit_souverain",
      label: "Minuit Souverain",
      primarySupportKind: "affiche",
      palette: { primary: "#0D1B2A", accent: "#D4AF37", text: "#FFFFFF", surface: "#0D1B2A", ink: "#FFFFFF" },
      mood: ["elegant", "modern", "intense"],
      tags: ["plein", "nuit", "overlay"],
      brief: "Photo plein cadre dominant, bandeau noir bas avec texte overlay or.",
      templateId: "full-bleed-bottom-overlay",
      photoComposition: "full-bleed",
    },
    Component: MinuitSouverain,
    demo: { ...mariageDemoBase, coverUri: couple3, palette: { primary: "#0D1B2A", accent: "#D4AF37", text: "#FFFFFF", surface: "#0D1B2A", ink: "#FFFFFF" } },
  },
  {
    meta: {
      categorySlug: "mariage",
      name: "couronnement_kente",
      label: "Couronnement Kente",
      primarySupportKind: "affiche",
      palette: { primary: "#C7892D", accent: "#1A3A6B", text: "#2A1A08", surface: "#F5EBD2", ink: "#1A1208" },
      mood: ["festive", "cultural", "afro-luxe"],
      tags: ["kente", "or", "cultural"],
      brief: "Photo encadrée or entre deux bandes kente verticales colorées.",
      templateId: "kente-bands-frame",
      photoComposition: "triptych",
    },
    Component: CouronnementKente,
    demo: { ...mariageDemoBase, coverUri: couple3, palette: { primary: "#C7892D", accent: "#1A3A6B", text: "#2A1A08", surface: "#F5EBD2", ink: "#1A1208" } },
  },
  {
    meta: {
      categorySlug: "mariage",
      name: "crepuscule_boheme",
      label: "Crépuscule Bohème",
      primarySupportKind: "story",
      palette: { primary: "#E8A87C", accent: "#5B3A2E", text: "#FFFFFF", surface: "#2A1810", ink: "#FFFFFF" },
      mood: ["intimate", "bohème", "modern"],
      tags: ["story", "gradient", "plein"],
      brief: "Story photo plein écran + gradient bas saturé palette.accent.",
      templateId: "story-fullbleed-gradient",
      photoComposition: "story-overlay",
    },
    Component: CrepusculeBoheme,
    demo: { ...mariageDemoBase, coverUri: couple4, palette: { primary: "#E8A87C", accent: "#5B3A2E", text: "#FFFFFF", surface: "#2A1810", ink: "#FFFFFF" } },
  },
  {
    meta: {
      categorySlug: "mariage",
      name: "cristal_de_reception",
      label: "Cristal de Réception",
      primarySupportKind: "invitation",
      palette: { primary: "#A8C8D8", accent: "#D4AF37", text: "#1A2E3A", surface: "#EEF5F8", ink: "#0F1A22" },
      mood: ["elegant", "modern", "luminous"],
      tags: ["cristal", "glacé", "lumineux"],
      brief: "Photo dans cadre glacé lumineux, halos et reflets cristallins.",
      templateId: "crystal-frame-luminous",
      photoComposition: "octagon",
    },
    Component: CristalDeReception,
    demo: { ...mariageDemoBase, coverUri: couple2, palette: { primary: "#A8C8D8", accent: "#D4AF37", text: "#1A2E3A", surface: "#EEF5F8", ink: "#0F1A22" } },
  },
  {
    meta: {
      categorySlug: "mariage",
      name: "coucher_d_union",
      label: "Coucher d'Union",
      primarySupportKind: "digital",
      palette: { primary: "#C25450", accent: "#F5D67C", text: "#2A0F0D", surface: "#FBEDD9", ink: "#1A0808" },
      mood: ["intimate", "warm", "modern"],
      tags: ["pass", "médaillon", "digital"],
      brief: "Pass digital horizontal avec médaillon photo circulaire et carte d'invitation.",
      templateId: "digital-pass-medallion",
      photoComposition: "pass-medallion",
    },
    Component: CoucherDUnion,
    demo: { ...mariageDemoBase, coverUri: couple4, palette: { primary: "#C25450", accent: "#F5D67C", text: "#2A0F0D", surface: "#FBEDD9", ink: "#1A0808" } },
  },
  {
    meta: {
      categorySlug: "mariage",
      name: "affiche_cinema_nuptial",
      label: "Affiche Cinéma Nuptial",
      primarySupportKind: "affiche",
      palette: { primary: "#1A1A1A", accent: "#E8C26B", text: "#F5F1E8", surface: "#0F0F0F", ink: "#F5F1E8" },
      mood: ["editorial", "modern", "dramatic"],
      tags: ["cinéma", "générique", "héro"],
      brief: "Photo héro 75% haut, crédits style générique de film en bas.",
      templateId: "cinema-poster-credits",
      photoComposition: "cinema-top",
    },
    Component: AfficheCinemaNuptial,
    demo: { ...mariageDemoBase, coverUri: couple3, palette: { primary: "#1A1A1A", accent: "#E8C26B", text: "#F5F1E8", surface: "#0F0F0F", ink: "#F5F1E8" } },
  },

  // BAPTÊME
  {
    meta: {
      categorySlug: "bapteme",
      name: "halo_angelique",
      label: "Halo Angélique",
      primarySupportKind: "affiche",
      palette: { primary: "#D4AF37", accent: "#E8D9B5", text: "#3A2F1F", surface: "#FBF6EA", ink: "#1F1808" },
      mood: ["elegant", "sacré", "intimate"],
      tags: ["halo", "cercle", "ivoire"],
      brief: "Cercle doré radieux, photo dans le halo, fond ivoire.",
      templateId: "halo-circle-ivory",
      photoComposition: "circle",
    },
    Component: HaloAngelique,
    demo: { ...baptemeDemoBase, coverUri: bap1, palette: { primary: "#D4AF37", accent: "#E8D9B5", text: "#3A2F1F", surface: "#FBF6EA", ink: "#1F1808" } },
  },
  {
    meta: {
      categorySlug: "bapteme",
      name: "palme_benediction",
      label: "Palme Bénédiction",
      primarySupportKind: "invitation",
      palette: { primary: "#5A7A4F", accent: "#C9A876", text: "#22321F", surface: "#F1ECDA", ink: "#10180D" },
      mood: ["botanique", "sacré", "douceur"],
      tags: ["palme", "ovale", "végétal"],
      brief: "Arche végétale discrète en palmes, photo ovale centrée.",
      templateId: "palm-oval-arch",
      photoComposition: "oval",
    },
    Component: PalmeBenediction,
    demo: { ...baptemeDemoBase, coverUri: bap1, palette: { primary: "#5A7A4F", accent: "#C9A876", text: "#22321F", surface: "#F1ECDA", ink: "#10180D" } },
  },
  {
    meta: {
      categorySlug: "bapteme",
      name: "berceau_de_lumiere",
      label: "Berceau de Lumière",
      primarySupportKind: "invitation",
      palette: { primary: "#F2C2BD", accent: "#A8C8D8", text: "#3A2828", surface: "#FBF1ED", ink: "#1A1010" },
      mood: ["douceur", "intimate", "pastel"],
      tags: ["polaroid", "pastel", "berceau"],
      brief: "Polaroid centré tilté, pastels palette.accent en taches diffuses.",
      templateId: "polaroid-pastel-tilt",
      photoComposition: "polaroid",
    },
    Component: BerceauDeLumiere,
    demo: { ...baptemeDemoBase, coverUri: bap2, palette: { primary: "#F2C2BD", accent: "#A8C8D8", text: "#3A2828", surface: "#FBF1ED", ink: "#1A1010" } },
  },
  {
    meta: {
      categorySlug: "bapteme",
      name: "grace_kente",
      label: "Grâce Kente",
      primarySupportKind: "invitation",
      palette: { primary: "#C7892D", accent: "#5A7A4F", text: "#2A1A08", surface: "#FBF1DD", ink: "#1F1208" },
      mood: ["cultural", "festive", "afro-luxe"],
      tags: ["kente", "famille", "cultural"],
      brief: "Bandes kente horizontales encadrant photo rectangle.",
      templateId: "kente-rect-frame",
      photoComposition: "diptych",
    },
    Component: GraceKente,
    demo: { ...baptemeDemoBase, coverUri: bap2, palette: { primary: "#C7892D", accent: "#5A7A4F", text: "#2A1A08", surface: "#FBF1DD", ink: "#1F1208" } },
  },
  {
    meta: {
      categorySlug: "bapteme",
      name: "chapelle_de_pierre",
      label: "Chapelle de Pierre",
      primarySupportKind: "affiche",
      palette: { primary: "#7A6E5D", accent: "#D4AF37", text: "#2A2418", surface: "#E8E0CE", ink: "#1A1408" },
      mood: ["sacré", "intemporel", "intimate"],
      tags: ["pierre", "chapelle", "texture"],
      brief: "Texture pierre dominante (surface), photo centrale en cadre taillé.",
      templateId: "stone-chapel-centered",
      photoComposition: "octagon",
    },
    Component: ChapelleDePierre,
    demo: { ...baptemeDemoBase, coverUri: bap1, palette: { primary: "#7A6E5D", accent: "#D4AF37", text: "#2A2418", surface: "#E8E0CE", ink: "#1A1408" } },
  },
  {
    meta: {
      categorySlug: "bapteme",
      name: "vitrail_sacre",
      label: "Vitrail Sacré",
      primarySupportKind: "affiche",
      palette: { primary: "#3A5A8B", accent: "#D4AF37", text: "#FBF6EA", surface: "#1A2A4A", ink: "#FBF6EA" },
      mood: ["sacré", "elegant", "dramatic"],
      tags: ["vitrail", "ogive", "lumineux"],
      brief: "Photo sous ogive gothique, accents lumineux palette.primary.",
      templateId: "stained-glass-arch",
      photoComposition: "arch",
    },
    Component: VitrailSacre,
    demo: { ...baptemeDemoBase, coverUri: bap2, palette: { primary: "#3A5A8B", accent: "#D4AF37", text: "#FBF6EA", surface: "#1A2A4A", ink: "#FBF6EA" } },
  },
  {
    meta: {
      categorySlug: "bapteme",
      name: "cercle_familial",
      label: "Cercle Familial",
      primarySupportKind: "invitation",
      palette: { primary: "#A8784A", accent: "#E8D9B5", text: "#3A2818", surface: "#FBF6EA", ink: "#1F1408" },
      mood: ["intimate", "famille", "elegant"],
      tags: ["médaillon", "famille", "serif"],
      brief: "Médaillon photo circulaire + noms parents en serif élégant.",
      templateId: "medallion-parents-serif",
      photoComposition: "circle",
    },
    Component: CercleFamilial,
    demo: { ...baptemeDemoBase, coverUri: bap1, palette: { primary: "#A8784A", accent: "#E8D9B5", text: "#3A2818", surface: "#FBF6EA", ink: "#1F1408" } },
  },
  {
    meta: {
      categorySlug: "bapteme",
      name: "parchemin_de_naissance",
      label: "Parchemin de Naissance",
      primarySupportKind: "affiche",
      palette: { primary: "#8B5E34", accent: "#D4AF37", text: "#3A2818", surface: "#F2E8D5", ink: "#1F1408" },
      mood: ["intimate", "héritage", "elegant"],
      tags: ["parchemin", "split", "naissance"],
      brief: "Split 40/60 texte parchemin gauche, photo droite plein cadre.",
      templateId: "parchment-split-40-60",
      photoComposition: "magazine-split",
    },
    Component: ParcheminDeNaissance,
    demo: { ...baptemeDemoBase, coverUri: bap1, palette: { primary: "#8B5E34", accent: "#D4AF37", text: "#3A2818", surface: "#F2E8D5", ink: "#1F1408" } },
  },
  {
    meta: {
      categorySlug: "bapteme",
      name: "story_communaute",
      label: "Story Communauté",
      primarySupportKind: "story",
      palette: { primary: "#F2C2BD", accent: "#A8784A", text: "#FFFFFF", surface: "#3A2818", ink: "#FFFFFF" },
      mood: ["intimate", "douceur", "communauté"],
      tags: ["story", "famille", "plein"],
      brief: "Story full bleed photo + gradient bas léger pour textes.",
      templateId: "story-soft-bottom",
      photoComposition: "story-overlay",
    },
    Component: StoryCommunaute,
    demo: { ...baptemeDemoBase, coverUri: bap2, palette: { primary: "#F2C2BD", accent: "#A8784A", text: "#FFFFFF", surface: "#3A2818", ink: "#FFFFFF" } },
  },
  {
    meta: {
      categorySlug: "bapteme",
      name: "pass_famille",
      label: "Pass Famille",
      primarySupportKind: "digital",
      palette: { primary: "#A8784A", accent: "#5A7A4F", text: "#2A1A08", surface: "#FBF1DD", ink: "#1F1208" },
      mood: ["intimate", "famille", "modern"],
      tags: ["pass", "médaillon", "bandeau"],
      brief: "Pass digital médaillon + bandeau dateLabel · location.",
      templateId: "family-pass-medallion",
      photoComposition: "pass-medallion",
    },
    Component: PassFamille,
    demo: { ...baptemeDemoBase, coverUri: bap2, palette: { primary: "#A8784A", accent: "#5A7A4F", text: "#2A1A08", surface: "#FBF1DD", ink: "#1F1208" } },
  },
];
