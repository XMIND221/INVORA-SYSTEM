import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { SupportKind } from '@/lib/support-formats';
import type { StyleMood } from '@/lib/style-kits/types';

export type InvoraKitPalette = {
  primary: string;
  accent: string;
  text: string;
  surface: string;
  ink: string;
  onSurface?: string;
  onPrimary?: string;
  onAccent?: string;
  onInk?: string;
};

export type InvoraKitMeta = {
  categorySlug: CreativeCategorySlug;
  name: string;
  label: string;
  primarySupportKind: SupportKind;
  palette: InvoraKitPalette;
  mood: StyleMood[];
  tags: string[];
  brief: string;
  templateId: string;
  photoComposition: string;
};

export type InvoraKitProps = {
  title: string;
  subtitle: string;
  dateLabel: string;
  location: string;
  locationAddress: string;
  coverUri: string;
  organizer: string;
  palette: InvoraKitPalette;
};

export const INVORA_KIT_METAS: InvoraKitMeta[] = [
  {
    "categorySlug": "mariage",
    "name": "voute_des_promesses",
    "label": "Voûte des Promesses",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#B8893C",
      "accent": "#E8D9B5",
      "text": "#2A1F12",
      "surface": "#FBF6EA",
      "ink": "#1A1208"
    },
    "mood": [
      "elegant",
      "festive",
      "cultural"
    ],
    "tags": [
      "arche",
      "or",
      "voûte"
    ],
    "brief": "Arche dorée voûtée enchâssant la photo, double cadre or sacralisant l'union.",
    "templateId": "voute-arch-double-frame",
    "photoComposition": "arch"
  },
  {
    "categorySlug": "mariage",
    "name": "memoire_des_lignages",
    "label": "Mémoire des Lignages",
    "primarySupportKind": "invitation",
    "palette": {
      "primary": "#8B5E34",
      "accent": "#C9A876",
      "text": "#3A2818",
      "surface": "#F2E8D5",
      "ink": "#1F1408"
    },
    "mood": [
      "elegant",
      "cultural",
      "intimate"
    ],
    "tags": [
      "parchemin",
      "héritage",
      "ovale"
    ],
    "brief": "Parchemin héritage avec portrait ovale centré, calligraphie patrimoniale.",
    "templateId": "parchment-oval-heritage",
    "photoComposition": "oval"
  },
  {
    "categorySlug": "mariage",
    "name": "serment_editorial",
    "label": "Serment Éditorial",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#1F1F1F",
      "accent": "#C9A14A",
      "text": "#1A1A1A",
      "surface": "#F7F4EE",
      "ink": "#0A0A0A"
    },
    "mood": [
      "modern",
      "elegant"
    ],
    "tags": [
      "magazine",
      "split",
      "éditorial"
    ],
    "brief": "Split magazine 55/45 — photo colonne gauche, typographie monumentale à droite.",
    "templateId": "magazine-split-55",
    "photoComposition": "magazine-split"
  },
  {
    "categorySlug": "mariage",
    "name": "canopee_nuptiale",
    "label": "Canopée Nuptiale",
    "primarySupportKind": "invitation",
    "palette": {
      "primary": "#3A5A3F",
      "accent": "#D4B976",
      "text": "#1F2E22",
      "surface": "#F1ECDA",
      "ink": "#0F1A12"
    },
    "mood": [
      "intimate",
      "elegant"
    ],
    "tags": [
      "arche",
      "canopée",
      "végétal"
    ],
    "brief": "Grande arche végétale botanique encadrant la photo entière.",
    "templateId": "botanical-canopy-arch",
    "photoComposition": "arch"
  },
  {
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
      "modern"
    ],
    "tags": [
      "plein",
      "nuit",
      "overlay"
    ],
    "brief": "Photo plein cadre dominant, bandeau noir bas avec texte overlay or.",
    "templateId": "full-bleed-bottom-overlay",
    "photoComposition": "full-bleed"
  },
  {
    "categorySlug": "mariage",
    "name": "couronnement_kente",
    "label": "Couronnement Kente",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#C7892D",
      "accent": "#1A3A6B",
      "text": "#2A1A08",
      "surface": "#F5EBD2",
      "ink": "#1A1208"
    },
    "mood": [
      "festive",
      "cultural"
    ],
    "tags": [
      "kente",
      "or",
      "cultural"
    ],
    "brief": "Photo encadrée or entre deux bandes kente verticales colorées.",
    "templateId": "kente-bands-frame",
    "photoComposition": "triptych"
  },
  {
    "categorySlug": "mariage",
    "name": "crepuscule_boheme",
    "label": "Crépuscule Bohème",
    "primarySupportKind": "story",
    "palette": {
      "primary": "#E8A87C",
      "accent": "#5B3A2E",
      "text": "#FFFFFF",
      "surface": "#2A1810",
      "ink": "#FFFFFF"
    },
    "mood": [
      "intimate",
      "modern"
    ],
    "tags": [
      "story",
      "gradient",
      "plein"
    ],
    "brief": "Story photo plein écran + gradient bas saturé palette.accent.",
    "templateId": "story-fullbleed-gradient",
    "photoComposition": "story-overlay"
  },
  {
    "categorySlug": "mariage",
    "name": "cristal_de_reception",
    "label": "Cristal de Réception",
    "primarySupportKind": "invitation",
    "palette": {
      "primary": "#A8C8D8",
      "accent": "#D4AF37",
      "text": "#1A2E3A",
      "surface": "#EEF5F8",
      "ink": "#0F1A22"
    },
    "mood": [
      "elegant",
      "modern"
    ],
    "tags": [
      "cristal",
      "glacé",
      "lumineux"
    ],
    "brief": "Photo dans cadre glacé lumineux, halos et reflets cristallins.",
    "templateId": "crystal-frame-luminous",
    "photoComposition": "octagon"
  },
  {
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
  },
  {
    "categorySlug": "mariage",
    "name": "affiche_cinema_nuptial",
    "label": "Affiche Cinéma Nuptial",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#1A1A1A",
      "accent": "#E8C26B",
      "text": "#F5F1E8",
      "surface": "#0F0F0F",
      "ink": "#F5F1E8"
    },
    "mood": [
      "modern",
      "elegant"
    ],
    "tags": [
      "cinéma",
      "générique",
      "héro"
    ],
    "brief": "Photo héro 75% haut, crédits style générique de film en bas.",
    "templateId": "cinema-poster-credits",
    "photoComposition": "cinema-top"
  },
  {
    "categorySlug": "bapteme",
    "name": "halo_angelique",
    "label": "Halo Angélique",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#D4AF37",
      "accent": "#E8D9B5",
      "text": "#3A2F1F",
      "surface": "#FBF6EA",
      "ink": "#1F1808"
    },
    "mood": [
      "elegant",
      "cultural",
      "intimate"
    ],
    "tags": [
      "halo",
      "cercle",
      "ivoire"
    ],
    "brief": "Cercle doré radieux, photo dans le halo, fond ivoire.",
    "templateId": "halo-circle-ivory",
    "photoComposition": "circle"
  },
  {
    "categorySlug": "bapteme",
    "name": "palme_benediction",
    "label": "Palme Bénédiction",
    "primarySupportKind": "invitation",
    "palette": {
      "primary": "#5A7A4F",
      "accent": "#C9A876",
      "text": "#22321F",
      "surface": "#F1ECDA",
      "ink": "#10180D"
    },
    "mood": [
      "intimate",
      "cultural"
    ],
    "tags": [
      "palme",
      "ovale",
      "végétal"
    ],
    "brief": "Arche végétale discrète en palmes, photo ovale centrée.",
    "templateId": "palm-oval-arch",
    "photoComposition": "oval"
  },
  {
    "categorySlug": "bapteme",
    "name": "berceau_de_lumiere",
    "label": "Berceau de Lumière",
    "primarySupportKind": "invitation",
    "palette": {
      "primary": "#F2C2BD",
      "accent": "#A8C8D8",
      "text": "#3A2828",
      "surface": "#FBF1ED",
      "ink": "#1A1010"
    },
    "mood": [
      "intimate",
      "elegant"
    ],
    "tags": [
      "polaroid",
      "pastel",
      "berceau"
    ],
    "brief": "Polaroid centré tilté, pastels palette.accent en taches diffuses.",
    "templateId": "polaroid-pastel-tilt",
    "photoComposition": "polaroid"
  },
  {
    "categorySlug": "bapteme",
    "name": "grace_kente",
    "label": "Grâce Kente",
    "primarySupportKind": "invitation",
    "palette": {
      "primary": "#C7892D",
      "accent": "#5A7A4F",
      "text": "#2A1A08",
      "surface": "#FBF1DD",
      "ink": "#1F1208"
    },
    "mood": [
      "cultural",
      "festive"
    ],
    "tags": [
      "kente",
      "famille",
      "cultural"
    ],
    "brief": "Bandes kente horizontales encadrant photo rectangle.",
    "templateId": "kente-rect-frame",
    "photoComposition": "diptych"
  },
  {
    "categorySlug": "bapteme",
    "name": "chapelle_de_pierre",
    "label": "Chapelle de Pierre",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#7A6E5D",
      "accent": "#D4AF37",
      "text": "#2A2418",
      "surface": "#E8E0CE",
      "ink": "#1A1408"
    },
    "mood": [
      "cultural",
      "elegant",
      "intimate"
    ],
    "tags": [
      "pierre",
      "chapelle",
      "texture"
    ],
    "brief": "Texture pierre dominante, photo centrale en cadre taillé.",
    "templateId": "stone-chapel-centered",
    "photoComposition": "octagon"
  },
  {
    "categorySlug": "bapteme",
    "name": "vitrail_sacre",
    "label": "Vitrail Sacré",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#3A5A8B",
      "accent": "#D4AF37",
      "text": "#FBF6EA",
      "surface": "#1A2A4A",
      "ink": "#FBF6EA"
    },
    "mood": [
      "cultural",
      "elegant"
    ],
    "tags": [
      "vitrail",
      "ogive",
      "lumineux"
    ],
    "brief": "Photo sous ogive gothique, accents lumineux palette.primary.",
    "templateId": "stained-glass-arch",
    "photoComposition": "arch"
  },
  {
    "categorySlug": "bapteme",
    "name": "cercle_familial",
    "label": "Cercle Familial",
    "primarySupportKind": "invitation",
    "palette": {
      "primary": "#A8784A",
      "accent": "#E8D9B5",
      "text": "#3A2818",
      "surface": "#FBF6EA",
      "ink": "#1F1408"
    },
    "mood": [
      "intimate",
      "elegant"
    ],
    "tags": [
      "médaillon",
      "famille",
      "serif"
    ],
    "brief": "Médaillon photo circulaire + noms parents en serif élégant.",
    "templateId": "medallion-parents-serif",
    "photoComposition": "circle"
  },
  {
    "categorySlug": "bapteme",
    "name": "parchemin_de_naissance",
    "label": "Parchemin de Naissance",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#8B5E34",
      "accent": "#D4AF37",
      "text": "#3A2818",
      "surface": "#F2E8D5",
      "ink": "#1F1408"
    },
    "mood": [
      "intimate",
      "cultural",
      "elegant"
    ],
    "tags": [
      "parchemin",
      "split",
      "naissance"
    ],
    "brief": "Split 40/60 texte parchemin gauche, photo droite plein cadre.",
    "templateId": "parchment-split-40-60",
    "photoComposition": "magazine-split"
  },
  {
    "categorySlug": "bapteme",
    "name": "story_communaute",
    "label": "Story Communauté",
    "primarySupportKind": "story",
    "palette": {
      "primary": "#F2C2BD",
      "accent": "#A8784A",
      "text": "#FFFFFF",
      "surface": "#3A2818",
      "ink": "#FFFFFF"
    },
    "mood": [
      "intimate",
      "cultural"
    ],
    "tags": [
      "story",
      "famille",
      "plein"
    ],
    "brief": "Story full bleed photo + gradient bas léger pour textes.",
    "templateId": "story-soft-bottom",
    "photoComposition": "story-overlay"
  },
  {
    "categorySlug": "bapteme",
    "name": "pass_famille",
    "label": "Pass Famille",
    "primarySupportKind": "digital",
    "palette": {
      "primary": "#A8784A",
      "accent": "#5A7A4F",
      "text": "#2A1A08",
      "surface": "#FBF1DD",
      "ink": "#1F1208"
    },
    "mood": [
      "intimate",
      "modern"
    ],
    "tags": [
      "pass",
      "médaillon",
      "bandeau"
    ],
    "brief": "Pass digital médaillon + bandeau dateLabel · location.",
    "templateId": "family-pass-medallion",
    "photoComposition": "pass-medallion"
  },
  {
    "categorySlug": "anniversaire",
    "name": "milestone_or",
    "label": "Milestone d'Or",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#C9A24A",
      "accent": "#F4E7C4",
      "text": "#1A150E",
      "surface": "#FBF6EA",
      "ink": "#0B0905"
    },
    "mood": [
      "elegant",
      "intimate"
    ],
    "tags": [
      "age",
      "or",
      "monument"
    ],
    "brief": "Chiffre d'âge monumental ciselé en or sur arche photo cathédrale.",
    "templateId": "milestone-or-arch",
    "photoComposition": "arch"
  },
  {
    "categorySlug": "anniversaire",
    "name": "neon_festif",
    "label": "Néon Festif",
    "primarySupportKind": "story",
    "palette": {
      "primary": "#FF3DA5",
      "accent": "#22E1FF",
      "text": "#FFFFFF",
      "surface": "#0A0014",
      "ink": "#1B0030"
    },
    "mood": [
      "festive",
      "modern"
    ],
    "tags": [
      "neon",
      "night",
      "club"
    ],
    "brief": "Story full-bleed, typo bold sans, halos néon roses et cyan.",
    "templateId": "neon-festif-storyoverlay",
    "photoComposition": "story-overlay"
  },
  {
    "categorySlug": "anniversaire",
    "name": "polaroid_souvenirs",
    "label": "Polaroid Souvenirs",
    "primarySupportKind": "invitation",
    "palette": {
      "primary": "#2E2A24",
      "accent": "#D8A24A",
      "text": "#1A1814",
      "surface": "#F2EAD8",
      "ink": "#0D0B07"
    },
    "mood": [
      "intimate",
      "elegant"
    ],
    "tags": [
      "polaroid",
      "memoir",
      "warm"
    ],
    "brief": "Pile de polaroids inclinés, photo centrale comme cliché instantané.",
    "templateId": "polaroid-stack-tilted",
    "photoComposition": "polaroid"
  },
  {
    "categorySlug": "anniversaire",
    "name": "garden_brunch",
    "label": "Brunch Jardin",
    "primarySupportKind": "invitation",
    "palette": {
      "primary": "#3F5D3B",
      "accent": "#E8C8A0",
      "text": "#1F2A1C",
      "surface": "#F6F1E4",
      "ink": "#0E140C"
    },
    "mood": [
      "intimate",
      "elegant"
    ],
    "tags": [
      "botanical",
      "garden",
      "soft"
    ],
    "brief": "Invitation botanique, médaillon ovale et frises de feuilles fines.",
    "templateId": "garden-oval-botanical",
    "photoComposition": "oval"
  },
  {
    "categorySlug": "anniversaire",
    "name": "disco_sphere",
    "label": "Sphère Disco",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#C0C8D6",
      "accent": "#9A6BFF",
      "text": "#0E0A1A",
      "surface": "#15102A",
      "ink": "#05030E"
    },
    "mood": [
      "festive",
      "modern"
    ],
    "tags": [
      "disco",
      "miroir",
      "nuit"
    ],
    "brief": "Affiche miroir sphérique avec photo en cercle et facettes argent.",
    "templateId": "disco-sphere-circle",
    "photoComposition": "circle"
  },
  {
    "categorySlug": "anniversaire",
    "name": "afro_celebration",
    "label": "Afro Célébration",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#C8451F",
      "accent": "#F2C24B",
      "text": "#1A0F08",
      "surface": "#F6EAD2",
      "ink": "#2A0F05"
    },
    "mood": [
      "cultural",
      "festive"
    ],
    "tags": [
      "wax",
      "kente",
      "afrobeat"
    ],
    "brief": "Bandes wax/kente verticales encadrant la photo en cadre rectangle ciselé.",
    "templateId": "afro-kente-bands",
    "photoComposition": "full-bleed"
  },
  {
    "categorySlug": "anniversaire",
    "name": "vintage_vinyl",
    "label": "Vinyle Vintage",
    "primarySupportKind": "story",
    "palette": {
      "primary": "#E2C078",
      "accent": "#A02A1B",
      "text": "#F8F2E2",
      "surface": "#0F0A06",
      "ink": "#000000"
    },
    "mood": [
      "festive",
      "modern"
    ],
    "tags": [
      "vinyl",
      "music",
      "retro"
    ],
    "brief": "Disque 33-tours centré avec photo dans le label, ambiance jazz feutrée.",
    "templateId": "vintage-vinyl-record",
    "photoComposition": "circle"
  },
  {
    "categorySlug": "anniversaire",
    "name": "surprise_reveal",
    "label": "Surprise Sceau",
    "primarySupportKind": "digital",
    "palette": {
      "primary": "#7A1F3D",
      "accent": "#D4A24A",
      "text": "#F8EFD8",
      "surface": "#2A0F1B",
      "ink": "#0D0509"
    },
    "mood": [
      "intimate",
      "elegant"
    ],
    "tags": [
      "seal",
      "surprise",
      "vip"
    ],
    "brief": "Pass digital format ticket avec médaillon cire, photo enchassée.",
    "templateId": "surprise-seal-pass",
    "photoComposition": "pass-medallion"
  },
  {
    "categorySlug": "anniversaire",
    "name": "ticket_moment",
    "label": "Billet Moment",
    "primarySupportKind": "billet",
    "palette": {
      "primary": "#1F2A44",
      "accent": "#F2B544",
      "text": "#0E1322",
      "surface": "#F4EFE2",
      "ink": "#070B16"
    },
    "mood": [
      "festive",
      "modern"
    ],
    "tags": [
      "ticket",
      "perforation",
      "stub"
    ],
    "brief": "Billet horizontal perforé, bandeau photo et talon détachable.",
    "templateId": "ticket-strip-stub",
    "photoComposition": "ticket-strip"
  },
  {
    "categorySlug": "anniversaire",
    "name": "editorial_age",
    "label": "Éditorial Âge",
    "primarySupportKind": "digital",
    "palette": {
      "primary": "#0A0A0A",
      "accent": "#D14B3D",
      "text": "#0A0A0A",
      "surface": "#EDE6D8",
      "ink": "#000000"
    },
    "mood": [
      "modern",
      "elegant"
    ],
    "tags": [
      "magazine",
      "split",
      "press"
    ],
    "brief": "Couverture magazine split, photo plein côté gauche, sommaire texte droite.",
    "templateId": "editorial-age-split",
    "photoComposition": "magazine-split"
  },
  {
    "categorySlug": "ceremonie_religieuse",
    "name": "sanctuaire_lumiere",
    "label": "Sanctuaire de Lumière",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#0E5C4A",
      "accent": "#D4A24A",
      "text": "#0B1A14",
      "surface": "#F5EFE0",
      "ink": "#03130D"
    },
    "mood": [
      "cultural",
      "elegant"
    ],
    "tags": [
      "vitrail",
      "lumiere",
      "mihrab"
    ],
    "brief": "Mihrab stylisé, rayons de vitrail dorés rayonnant depuis la photo en arche.",
    "templateId": "sanctuaire-mihrab-rays",
    "photoComposition": "arch"
  },
  {
    "categorySlug": "ceremonie_religieuse",
    "name": "parchemin_foi",
    "label": "Parchemin de Foi",
    "primarySupportKind": "invitation",
    "palette": {
      "primary": "#3A2A18",
      "accent": "#9C7A3C",
      "text": "#241808",
      "surface": "#EFE2C6",
      "ink": "#180E04"
    },
    "mood": [
      "cultural",
      "intimate"
    ],
    "tags": [
      "parchment",
      "calligraphy",
      "scroll"
    ],
    "brief": "Texture parchemin vieilli, calligraphie serif et photo encadrée comme enluminure.",
    "templateId": "parchemin-scroll-enluminure",
    "photoComposition": "editorial-cover"
  },
  {
    "categorySlug": "ceremonie_religieuse",
    "name": "procession_sacree",
    "label": "Procession Sacrée",
    "primarySupportKind": "story",
    "palette": {
      "primary": "#143F2C",
      "accent": "#E8C46C",
      "text": "#F6EFD8",
      "surface": "#08110B",
      "ink": "#000000"
    },
    "mood": [
      "cultural",
      "elegant"
    ],
    "tags": [
      "procession",
      "vertical",
      "story"
    ],
    "brief": "Bandeau vertical full-height, photo plein cadre voilée d'un dégradé profond.",
    "templateId": "procession-vertical-fullbleed",
    "photoComposition": "full-bleed"
  },
  {
    "categorySlug": "ceremonie_religieuse",
    "name": "chapelle_minimal",
    "label": "Sanctuaire Minimal",
    "primarySupportKind": "invitation",
    "palette": {
      "primary": "#1A1A1A",
      "accent": "#8C7A4A",
      "text": "#161616",
      "surface": "#F7F4ED",
      "ink": "#000000"
    },
    "mood": [
      "modern",
      "elegant"
    ],
    "tags": [
      "minimal",
      "hairline",
      "octagon"
    ],
    "brief": "Hairline pure, médaillon octogonal pour la photo, typographie ascétique.",
    "templateId": "sanctuaire-octogone-hairline",
    "photoComposition": "octagon"
  },
  {
    "categorySlug": "ceremonie_religieuse",
    "name": "esprit_kente",
    "label": "Esprit Zellige",
    "primarySupportKind": "invitation",
    "palette": {
      "primary": "#0F4C5C",
      "accent": "#E2B33B",
      "text": "#0A1A1F",
      "surface": "#F4ECDA",
      "ink": "#03161C"
    },
    "mood": [
      "cultural",
      "festive"
    ],
    "tags": [
      "zellige",
      "mosaic",
      "sacre"
    ],
    "brief": "Mosaïque zellige géométrique tout autour, photo cadre central étoilé.",
    "templateId": "zellige-mosaic-star",
    "photoComposition": "zellige"
  },
  {
    "categorySlug": "ceremonie_religieuse",
    "name": "veillee_priere",
    "label": "Veillée de Prière",
    "primarySupportKind": "invitation",
    "palette": {
      "primary": "#0A1830",
      "accent": "#E2B445",
      "text": "#F2EBD5",
      "surface": "#06101F",
      "ink": "#000000"
    },
    "mood": [
      "intimate",
      "cultural"
    ],
    "tags": [
      "night",
      "lantern",
      "spine"
    ],
    "brief": "Fond nuit profonde, lanterne géométrique en spine éditorial, photo en cartouche.",
    "templateId": "veillee-lantern-spine",
    "photoComposition": "magazine-spine"
  },
  {
    "categorySlug": "ceremonie_religieuse",
    "name": "fete_patronale",
    "label": "Fête Solennelle",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#7A1424",
      "accent": "#E5C063",
      "text": "#F8F1DA",
      "surface": "#1B0810",
      "ink": "#08020A"
    },
    "mood": [
      "cultural",
      "elegant"
    ],
    "tags": [
      "banner",
      "ribbon",
      "patronale"
    ],
    "brief": "Bannière solennelle drapée, photo cinéma haut et carte postale en bas.",
    "templateId": "fete-solennelle-banner",
    "photoComposition": "postcard"
  },
  {
    "categorySlug": "ceremonie_religieuse",
    "name": "cathedrale",
    "label": "Voûte Triptyque",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#1F2A33",
      "accent": "#B98A4A",
      "text": "#F1EAD7",
      "surface": "#0C1217",
      "ink": "#000000"
    },
    "mood": [
      "elegant",
      "cultural"
    ],
    "tags": [
      "voute",
      "triptyque",
      "pierre"
    ],
    "brief": "Triptyque cintré, photo centrale grande, deux ogives latérales tonales.",
    "templateId": "voute-triptyque-pierre",
    "photoComposition": "triptych"
  },
  {
    "categorySlug": "ceremonie_religieuse",
    "name": "communaute_ensemble",
    "label": "Communauté — Pass Programme",
    "primarySupportKind": "digital",
    "palette": {
      "primary": "#0D3B30",
      "accent": "#D4A24A",
      "text": "#F4ECD8",
      "surface": "#06150F",
      "ink": "#000000"
    },
    "mood": [
      "cultural",
      "modern"
    ],
    "tags": [
      "boarding",
      "program",
      "pass"
    ],
    "brief": "Pass digital format boarding-pass, photo cachet et programme rythmé en colonnes.",
    "templateId": "communaute-boarding-pass",
    "photoComposition": "boarding-pass"
  },
  {
    "categorySlug": "ceremonie_religieuse",
    "name": "meditation",
    "label": "Tampon Méditation",
    "primarySupportKind": "story",
    "palette": {
      "primary": "#4A5F4F",
      "accent": "#E8DCBD",
      "text": "#F8F4E9",
      "surface": "#0E1815",
      "ink": "#000000"
    },
    "mood": [
      "intimate",
      "modern"
    ],
    "tags": [
      "meditation",
      "stamp",
      "passport"
    ],
    "brief": "Story dégradée, photo en cachet passeport circulaire et tampons typographiques.",
    "templateId": "meditation-passport-stamp",
    "photoComposition": "passport-stamp"
  },
  {
    "categorySlug": "conference",
    "name": "keynote_stage",
    "label": "Scène Cardinale",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#0B1220",
      "accent": "#F5C451",
      "text": "#F5F2EA",
      "surface": "#0F1A2E",
      "ink": "#0B1220"
    },
    "mood": [
      "modern",
      "elegant"
    ],
    "tags": [
      "keynote",
      "scène",
      "pro"
    ],
    "brief": "Affiche keynote, photo scène dominante, typo sans bold pour autorité.",
    "templateId": "conf-keynote-stage-bottombar",
    "photoComposition": "cinema-top"
  },
  {
    "categorySlug": "conference",
    "name": "speaker_card",
    "label": "Carte d'Orateur",
    "primarySupportKind": "digital",
    "palette": {
      "primary": "#11151C",
      "accent": "#7DD3FC",
      "text": "#F1F5F9",
      "surface": "#1A1F2B",
      "ink": "#0A0D13"
    },
    "mood": [
      "modern"
    ],
    "tags": [
      "pass",
      "badge",
      "speaker"
    ],
    "brief": "Pass digital orateur, portrait dominant à gauche, identifiants à droite.",
    "templateId": "conf-speaker-card-pass",
    "photoComposition": "pass-medallion"
  },
  {
    "categorySlug": "conference",
    "name": "agenda_minimal",
    "label": "Programme Horaire",
    "primarySupportKind": "invitation",
    "palette": {
      "primary": "#1F2937",
      "accent": "#EAB308",
      "text": "#0F172A",
      "surface": "#F8FAFC",
      "ink": "#0F172A"
    },
    "mood": [
      "modern",
      "elegant"
    ],
    "tags": [
      "agenda",
      "horaire",
      "minimal"
    ],
    "brief": "Invitation grille horaire claire, photo bandeau, hiérarchie typographique nette.",
    "templateId": "conf-agenda-minimal-grid",
    "photoComposition": "magazine-split"
  },
  {
    "categorySlug": "conference",
    "name": "innovation_lab",
    "label": "Laboratoire Néon",
    "primarySupportKind": "story",
    "palette": {
      "primary": "#050816",
      "accent": "#22D3EE",
      "text": "#E2E8F0",
      "surface": "#0B1226",
      "ink": "#020514"
    },
    "mood": [
      "modern",
      "festive"
    ],
    "tags": [
      "néon",
      "innovation",
      "story"
    ],
    "brief": "Story grille néon subtile sur photo hero, énergie lab futur.",
    "templateId": "conf-innovation-lab-grid",
    "photoComposition": "story-overlay"
  },
  {
    "categorySlug": "conference",
    "name": "summit_corporate",
    "label": "Sommet Corporatif",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#1E293B",
      "accent": "#C8A24B",
      "text": "#F8FAFC",
      "surface": "#0F172A",
      "ink": "#0B1220"
    },
    "mood": [
      "elegant",
      "modern"
    ],
    "tags": [
      "sommet",
      "corporate",
      "logo"
    ],
    "brief": "Affiche sommet, zone logo claire en haut, photo venue en bas tiers.",
    "templateId": "conf-summit-corporate-logozone",
    "photoComposition": "full-bleed"
  },
  {
    "categorySlug": "conference",
    "name": "badge_acces",
    "label": "Badge d'Accès",
    "primarySupportKind": "billet",
    "palette": {
      "primary": "#0F172A",
      "accent": "#10B981",
      "text": "#F1F5F9",
      "surface": "#FFFFFF",
      "ink": "#0F172A"
    },
    "mood": [
      "modern"
    ],
    "tags": [
      "billet",
      "badge",
      "accès"
    ],
    "brief": "Billet strip horizontal avec photo à gauche et infos contrôle d'accès à droite.",
    "templateId": "conf-badge-acces-strip",
    "photoComposition": "ticket-strip"
  },
  {
    "categorySlug": "conference",
    "name": "thought_leader",
    "label": "Voix d'Influence",
    "primarySupportKind": "invitation",
    "palette": {
      "primary": "#18181B",
      "accent": "#D97706",
      "text": "#0F172A",
      "surface": "#FAF7F1",
      "ink": "#18181B"
    },
    "mood": [
      "elegant",
      "modern"
    ],
    "tags": [
      "magazine",
      "portrait",
      "split"
    ],
    "brief": "Split magazine, portrait orateur à gauche pleine hauteur, texte éditorial à droite.",
    "templateId": "conf-thought-leader-magsplit",
    "photoComposition": "magazine-split"
  },
  {
    "categorySlug": "conference",
    "name": "panel_discussion",
    "label": "Cercle Panel",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#1C1917",
      "accent": "#F97316",
      "text": "#FAFAF9",
      "surface": "#292524",
      "ink": "#0C0A09"
    },
    "mood": [
      "modern",
      "festive"
    ],
    "tags": [
      "panel",
      "avatars",
      "débat"
    ],
    "brief": "Photo principale dominante avec médaillons avatars en bas — panel multi-intervenants.",
    "templateId": "conf-panel-medallions",
    "photoComposition": "cinema-top"
  },
  {
    "categorySlug": "conference",
    "name": "tech_future",
    "label": "Terminal Futur",
    "primarySupportKind": "story",
    "palette": {
      "primary": "#020617",
      "accent": "#A3E635",
      "text": "#E2E8F0",
      "surface": "#0F172A",
      "ink": "#020617"
    },
    "mood": [
      "modern"
    ],
    "tags": [
      "terminal",
      "glitch",
      "tech"
    ],
    "brief": "Story aesthetic terminal, photo hero avec glitch léger overlay.",
    "templateId": "conf-tech-future-terminal",
    "photoComposition": "story-overlay"
  },
  {
    "categorySlug": "conference",
    "name": "forum_academique",
    "label": "Forum Académique",
    "primarySupportKind": "invitation",
    "palette": {
      "primary": "#3A2E1F",
      "accent": "#A6792E",
      "text": "#1B1208",
      "surface": "#F7F1E3",
      "ink": "#1B1208"
    },
    "mood": [
      "elegant",
      "cultural"
    ],
    "tags": [
      "serif",
      "blason",
      "arche"
    ],
    "brief": "Invitation académique, serif, blason discret, photo arche centrale.",
    "templateId": "conf-forum-academique-arch",
    "photoComposition": "arch"
  },
  {
    "categorySlug": "seminaire",
    "name": "retraite_calme",
    "label": "Retraite Sereine",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#4A5240",
      "accent": "#B89968",
      "text": "#2A2E25",
      "surface": "#F1ECDF",
      "ink": "#2A2E25"
    },
    "mood": [
      "intimate",
      "elegant"
    ],
    "tags": [
      "nature",
      "ovale",
      "calme"
    ],
    "brief": "Affiche retraite, photo ovale grande centre, palette terreuse douce.",
    "templateId": "sem-retraite-calme-oval",
    "photoComposition": "oval"
  },
  {
    "categorySlug": "seminaire",
    "name": "workshop_focus",
    "label": "Atelier Focus",
    "primarySupportKind": "digital",
    "palette": {
      "primary": "#1F2937",
      "accent": "#F59E0B",
      "text": "#F9FAFB",
      "surface": "#111827",
      "ink": "#0B1019"
    },
    "mood": [
      "modern",
      "intimate"
    ],
    "tags": [
      "workshop",
      "modules",
      "pass"
    ],
    "brief": "Pass digital atelier avec liste modules à droite, photo focus à gauche.",
    "templateId": "sem-workshop-focus-modules",
    "photoComposition": "pass-medallion"
  },
  {
    "categorySlug": "seminaire",
    "name": "executive_board",
    "label": "Cercle Exécutif",
    "primarySupportKind": "invitation",
    "palette": {
      "primary": "#1A1F2E",
      "accent": "#94785A",
      "text": "#1A1F2E",
      "surface": "#F4F1EA",
      "ink": "#0B0F18"
    },
    "mood": [
      "elegant",
      "intimate"
    ],
    "tags": [
      "board",
      "minimal",
      "table"
    ],
    "brief": "Invitation board exécutif, mise en table minimaliste, photo rectangle.",
    "templateId": "sem-exec-board-table",
    "photoComposition": "magazine-split"
  },
  {
    "categorySlug": "seminaire",
    "name": "parcours_learning",
    "label": "Parcours en Cinq Temps",
    "primarySupportKind": "invitation",
    "palette": {
      "primary": "#0F3A2E",
      "accent": "#D4A574",
      "text": "#0B2A22",
      "surface": "#F2EBDC",
      "ink": "#0B2A22"
    },
    "mood": [
      "modern",
      "elegant"
    ],
    "tags": [
      "timeline",
      "modules",
      "parcours"
    ],
    "brief": "Invitation parcours, timeline verticale + photo hero bandeau supérieur.",
    "templateId": "sem-parcours-learning-timeline",
    "photoComposition": "cinema-top"
  },
  {
    "categorySlug": "seminaire",
    "name": "story_cohorte",
    "label": "Cohorte Vivante",
    "primarySupportKind": "story",
    "palette": {
      "primary": "#1F2A37",
      "accent": "#FCD34D",
      "text": "#F9FAFB",
      "surface": "#0F172A",
      "ink": "#0B1220"
    },
    "mood": [
      "intimate",
      "modern"
    ],
    "tags": [
      "story",
      "groupe",
      "cohorte"
    ],
    "brief": "Story full bleed photo groupe, overlay bas dégradé, énergie collective.",
    "templateId": "sem-story-cohorte-fullbleed",
    "photoComposition": "full-bleed"
  },
  {
    "categorySlug": "seminaire",
    "name": "billet_session",
    "label": "Billet de Session",
    "primarySupportKind": "billet",
    "palette": {
      "primary": "#274034",
      "accent": "#E2B765",
      "text": "#F4EFE3",
      "surface": "#F4EFE3",
      "ink": "#1C2A23"
    },
    "mood": [
      "elegant",
      "modern"
    ],
    "tags": [
      "billet",
      "salle",
      "session"
    ],
    "brief": "Billet horizontal salle + photo, ambiance forestière chaude.",
    "templateId": "sem-billet-session-strip",
    "photoComposition": "ticket-strip"
  },
  {
    "categorySlug": "seminaire",
    "name": "cercle_mentor",
    "label": "Cercle du Mentor",
    "primarySupportKind": "digital",
    "palette": {
      "primary": "#1A1310",
      "accent": "#C9A35E",
      "text": "#F3EBDC",
      "surface": "#221915",
      "ink": "#0F0A08"
    },
    "mood": [
      "elegant",
      "intimate"
    ],
    "tags": [
      "mentor",
      "médaillon",
      "fermé"
    ],
    "brief": "Pass digital cercle fermé, médaillon photo circulaire, accès initiés.",
    "templateId": "sem-cercle-mentor-medallion",
    "photoComposition": "circle"
  },
  {
    "categorySlug": "seminaire",
    "name": "strategy_offsite",
    "label": "Offsite Stratégique",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#0B2E4F",
      "accent": "#E0A458",
      "text": "#F4F1EA",
      "surface": "#0B2E4F",
      "ink": "#06182A"
    },
    "mood": [
      "elegant",
      "modern"
    ],
    "tags": [
      "offsite",
      "premium",
      "venue"
    ],
    "brief": "Affiche offsite stratégique, photo lieu premium dominante, hiérarchie verticale audacieuse.",
    "templateId": "sem-strategy-offsite-vertical",
    "photoComposition": "editorial-cover"
  },
  {
    "categorySlug": "seminaire",
    "name": "certification",
    "label": "Sceau de Certification",
    "primarySupportKind": "digital",
    "palette": {
      "primary": "#0F2A23",
      "accent": "#D6B068",
      "text": "#F0E7D2",
      "surface": "#143329",
      "ink": "#091915"
    },
    "mood": [
      "elegant",
      "modern"
    ],
    "tags": [
      "certification",
      "badge",
      "sceau"
    ],
    "brief": "Pass digital de certification, badge compétence + photo octogonale.",
    "templateId": "sem-certification-octagon",
    "photoComposition": "octagon"
  },
  {
    "categorySlug": "seminaire",
    "name": "semaine_intensive",
    "label": "Semaine Intensive",
    "primarySupportKind": "invitation",
    "palette": {
      "primary": "#1B1A2E",
      "accent": "#FB7185",
      "text": "#1B1A2E",
      "surface": "#FAFAF7",
      "ink": "#0F0E1C"
    },
    "mood": [
      "modern",
      "festive"
    ],
    "tags": [
      "calendrier",
      "intensif",
      "5jours"
    ],
    "brief": "Invitation calendrier 5 jours dense, photo bandeau, énergie focus.",
    "templateId": "sem-semaine-intensive-calendar",
    "photoComposition": "magazine-spine"
  },
  {
    "categorySlug": "evenement_culturel",
    "name": "patrimoine_journee",
    "label": "Veilleur de Pierre",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#7B3F1D",
      "accent": "#C8A357",
      "text": "#1B120A",
      "surface": "#F4ECDC",
      "ink": "#0E0A06"
    },
    "mood": [
      "elegant",
      "cultural",
      "intimate"
    ],
    "tags": [
      "patrimoine",
      "monument",
      "mémoire"
    ],
    "brief": "Affiche cinéma-top, photo monumentale dominante et bandeau crème serif pour célébrer la Journée du patrimoine.",
    "templateId": "cinema-top-serif-band",
    "photoComposition": "cinema-top"
  },
  {
    "categorySlug": "evenement_culturel",
    "name": "festival_diaspora",
    "label": "Tresse des Continents",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#0F3D2E",
      "accent": "#E4A924",
      "text": "#FBF3DF",
      "surface": "#0F3D2E",
      "ink": "#06120D"
    },
    "mood": [
      "festive",
      "cultural",
      "modern"
    ],
    "tags": [
      "diaspora",
      "kente",
      "festival"
    ],
    "brief": "Cadre zellige doré sur photo dominante, esprit wax contemporain pour un festival des diasporas.",
    "templateId": "zellige-frame-overlay",
    "photoComposition": "zellige"
  },
  {
    "categorySlug": "evenement_culturel",
    "name": "nuit_musee",
    "label": "Parcours Lumière",
    "primarySupportKind": "invitation",
    "palette": {
      "primary": "#1A1830",
      "accent": "#D7BE7A",
      "text": "#F5F1E6",
      "surface": "#0B0A18",
      "ink": "#FFFFFF"
    },
    "mood": [
      "elegant",
      "intimate",
      "modern"
    ],
    "tags": [
      "musée",
      "nuit",
      "parcours"
    ],
    "brief": "Invitation magazine-spine : colonne verticale sombre et photo nocturne à droite, médaillon estampillé.",
    "templateId": "magazine-spine-vertical",
    "photoComposition": "magazine-spine"
  },
  {
    "categorySlug": "evenement_culturel",
    "name": "salon_litteraire",
    "label": "Marges Manuscrites",
    "primarySupportKind": "invitation",
    "palette": {
      "primary": "#2C1810",
      "accent": "#A6802F",
      "text": "#1B100A",
      "surface": "#EEE3CB",
      "ink": "#0E0805"
    },
    "mood": [
      "elegant",
      "intimate"
    ],
    "tags": [
      "salon",
      "lettres",
      "ovale"
    ],
    "brief": "Invitation éditoriale centrée, photo en ovale serti or et serif manuscrite ornementale.",
    "templateId": "editorial-oval-ornament",
    "photoComposition": "oval"
  },
  {
    "categorySlug": "evenement_culturel",
    "name": "marche_artisan",
    "label": "Échoppe du Levant",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#8B4513",
      "accent": "#E0B85A",
      "text": "#1A0E06",
      "surface": "#F6EAD3",
      "ink": "#0A0603"
    },
    "mood": [
      "festive",
      "cultural"
    ],
    "tags": [
      "marché",
      "artisan",
      "triptyque"
    ],
    "brief": "Affiche triptyque chaude : bandeau titre, photo stands centrale et pied colonnes infos.",
    "templateId": "triptych-warm-bands",
    "photoComposition": "triptych"
  },
  {
    "categorySlug": "evenement_culturel",
    "name": "story_danse",
    "label": "Étoffe en Mouvement",
    "primarySupportKind": "story",
    "palette": {
      "primary": "#B72C2C",
      "accent": "#F5C24E",
      "text": "#FFFFFF",
      "surface": "#1A0A08",
      "ink": "#0A0303"
    },
    "mood": [
      "festive",
      "cultural",
      "modern"
    ],
    "tags": [
      "danse",
      "costume",
      "scène"
    ],
    "brief": "Story full-bleed avec titre diagonal monumental et voile cinéma, énergie chorégraphique.",
    "templateId": "story-overlay-diagonal",
    "photoComposition": "story-overlay"
  },
  {
    "categorySlug": "evenement_culturel",
    "name": "billet_culture",
    "label": "Talon Patrimoine",
    "primarySupportKind": "billet",
    "palette": {
      "primary": "#0D2A4A",
      "accent": "#D2A85A",
      "text": "#0D2A4A",
      "surface": "#F3ECDB",
      "ink": "#040C18"
    },
    "mood": [
      "elegant",
      "intimate"
    ],
    "tags": [
      "billet",
      "talon",
      "perforation"
    ],
    "brief": "Billet bandeau photo gauche, perforations centrales et talon bleu nuit gravé or.",
    "templateId": "ticket-strip-photo-stub",
    "photoComposition": "ticket-strip"
  },
  {
    "categorySlug": "evenement_culturel",
    "name": "pass_multi_sites",
    "label": "Sceau Itinérant",
    "primarySupportKind": "digital",
    "palette": {
      "primary": "#234E3B",
      "accent": "#C9974B",
      "text": "#0E1A14",
      "surface": "#F2EBDC",
      "ink": "#06100B"
    },
    "mood": [
      "elegant",
      "cultural"
    ],
    "tags": [
      "pass",
      "itinéraire",
      "médaillon"
    ],
    "brief": "Pass digital avec photo en médaillon circulaire, colonne info et sceau gravé.",
    "templateId": "pass-medallion-warm",
    "photoComposition": "pass-medallion"
  },
  {
    "categorySlug": "evenement_culturel",
    "name": "slam_poetry",
    "label": "Souffle Brut",
    "primarySupportKind": "story",
    "palette": {
      "primary": "#FFD400",
      "accent": "#FF3D2E",
      "text": "#FFFFFF",
      "surface": "#0A0A0A",
      "ink": "#000000"
    },
    "mood": [
      "modern",
      "festive"
    ],
    "tags": [
      "slam",
      "typo bold",
      "scène"
    ],
    "brief": "Story octogone jaune punk, photo scène cadrée et typo capitale massive en couche.",
    "templateId": "octagon-punk-typo",
    "photoComposition": "octagon"
  },
  {
    "categorySlug": "evenement_culturel",
    "name": "affiche_retrospective",
    "label": "Archive Vivante",
    "primarySupportKind": "digital",
    "palette": {
      "primary": "#36302A",
      "accent": "#C49A4D",
      "text": "#FFFFFF",
      "surface": "#1E1A16",
      "ink": "#0B0907"
    },
    "mood": [
      "elegant",
      "intimate",
      "cultural"
    ],
    "tags": [
      "rétrospective",
      "carte postale",
      "cinéma"
    ],
    "brief": "Carte digitale style carte postale : photo cinéma à gauche tamponnée, infos manuscrites à droite.",
    "templateId": "postcard-archive",
    "photoComposition": "postcard"
  },
  {
    "categorySlug": "sport",
    "name": "stade_hero",
    "label": "Onde de Tribune",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#0B6E3F",
      "accent": "#FFCB05",
      "text": "#FFFFFF",
      "surface": "#04200F",
      "ink": "#000000"
    },
    "mood": [
      "modern",
      "festive"
    ],
    "tags": [
      "stade",
      "match",
      "bold"
    ],
    "brief": "Affiche stade full-bleed, slash diagonal couleur primaire et titre italique massif sans-serif.",
    "templateId": "fullbleed-diagonal-slash",
    "photoComposition": "full-bleed"
  },
  {
    "categorySlug": "sport",
    "name": "affiche_derby",
    "label": "Clash Couleurs",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#C8102E",
      "accent": "#003DA5",
      "text": "#FFFFFF",
      "surface": "#FFFFFF",
      "ink": "#0B0B0B"
    },
    "mood": [
      "modern",
      "festive"
    ],
    "tags": [
      "derby",
      "VS",
      "diptyque"
    ],
    "brief": "Affiche derby diptyque rouge/bleu, photo center diamond et bandeau VS dynamique.",
    "templateId": "diptych-vs-diamond",
    "photoComposition": "diptych"
  },
  {
    "categorySlug": "sport",
    "name": "story_match_day",
    "label": "Cri du Stade",
    "primarySupportKind": "story",
    "palette": {
      "primary": "#E10600",
      "accent": "#FFFFFF",
      "text": "#FFFFFF",
      "surface": "#0A0A0A",
      "ink": "#000000"
    },
    "mood": [
      "modern",
      "festive"
    ],
    "tags": [
      "match day",
      "story",
      "rouge"
    ],
    "brief": "Story match-day full bleed avec bandeaux rouge/noir et chiffre 90' tagué en fond.",
    "templateId": "story-overlay-matchday",
    "photoComposition": "story-overlay"
  },
  {
    "categorySlug": "sport",
    "name": "affiche_marathon",
    "label": "Foulée d'Aube",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#0E7C66",
      "accent": "#FFC93C",
      "text": "#FFFFFF",
      "surface": "#052924",
      "ink": "#000000"
    },
    "mood": [
      "modern",
      "festive"
    ],
    "tags": [
      "marathon",
      "course",
      "arc"
    ],
    "brief": "Affiche marathon en arche photographique, gros chrono départ ambre et grille km.",
    "templateId": "arch-marathon-clock",
    "photoComposition": "arch"
  },
  {
    "categorySlug": "sport",
    "name": "billet_tribune",
    "label": "Talon Virage",
    "primarySupportKind": "billet",
    "palette": {
      "primary": "#0B6E3F",
      "accent": "#FFCB05",
      "text": "#FFFFFF",
      "surface": "#062714",
      "ink": "#000000"
    },
    "mood": [
      "modern",
      "festive"
    ],
    "tags": [
      "tribune",
      "boarding",
      "match"
    ],
    "brief": "Billet boarding-pass : photo stade gauche, infos centrales et talon siège vif jaune.",
    "templateId": "boarding-pass-tribune",
    "photoComposition": "boarding-pass"
  },
  {
    "categorySlug": "sport",
    "name": "billet_fan_zone",
    "label": "Zone Fan",
    "primarySupportKind": "billet",
    "palette": {
      "primary": "#1B1F3B",
      "accent": "#F25C05",
      "text": "#FFFFFF",
      "surface": "#0E1124",
      "ink": "#000000"
    },
    "mood": [
      "modern",
      "festive"
    ],
    "tags": [
      "fan zone",
      "billet",
      "orange"
    ],
    "brief": "Billet fan zone bleu nuit perforé, photo supporters et talon orange vif.",
    "templateId": "ticket-strip-fanzone",
    "photoComposition": "ticket-strip"
  },
  {
    "categorySlug": "sport",
    "name": "digital_season_ticket",
    "label": "Carte Tribune",
    "primarySupportKind": "digital",
    "palette": {
      "primary": "#0A2A5E",
      "accent": "#FFB400",
      "text": "#FFFFFF",
      "surface": "#06173A",
      "ink": "#000000"
    },
    "mood": [
      "modern",
      "elegant"
    ],
    "tags": [
      "abonné",
      "saison",
      "carte"
    ],
    "brief": "Carte digitale magazine-split, photo bandeau et colonne place premium ambre.",
    "templateId": "magazine-split-season",
    "photoComposition": "magazine-split"
  },
  {
    "categorySlug": "sport",
    "name": "pass_saison",
    "label": "Sceau Saison",
    "primarySupportKind": "digital",
    "palette": {
      "primary": "#F5D300",
      "accent": "#1A1A1A",
      "text": "#0A0A0A",
      "surface": "#FFFFFF",
      "ink": "#000000"
    },
    "mood": [
      "modern",
      "festive"
    ],
    "tags": [
      "pass",
      "saison",
      "abonné"
    ],
    "brief": "Pass saison style passeport : photo, tampon, grille données abonné et code-barre.",
    "templateId": "passport-stamp-saison",
    "photoComposition": "passport-stamp"
  },
  {
    "categorySlug": "sport",
    "name": "billet_vip_lodge",
    "label": "Loge Or",
    "primarySupportKind": "billet",
    "palette": {
      "primary": "#0B0B0B",
      "accent": "#D4AF37",
      "text": "#FFFFFF",
      "surface": "#1A1A1A",
      "ink": "#000000"
    },
    "mood": [
      "elegant",
      "modern"
    ],
    "tags": [
      "VIP",
      "loge",
      "or"
    ],
    "brief": "Billet VIP médaillon circulaire, traitement noir et or pour l'hospitalité premium.",
    "templateId": "pass-medallion-vip-gold",
    "photoComposition": "pass-medallion"
  },
  {
    "categorySlug": "sport",
    "name": "ticket_final",
    "label": "Sceau Finale",
    "primarySupportKind": "billet",
    "palette": {
      "primary": "#0A0A0A",
      "accent": "#D4AF37",
      "text": "#FFFFFF",
      "surface": "#141414",
      "ink": "#000000"
    },
    "mood": [
      "elegant",
      "modern"
    ],
    "tags": [
      "finale",
      "premium",
      "or"
    ],
    "brief": "Billet finale éditorial avec spine or vertical, photo bandeau et talon carré or premium.",
    "templateId": "editorial-cover-finale-gold",
    "photoComposition": "editorial-cover"
  },
  {
    "categorySlug": "festival",
    "name": "lineup_monument",
    "label": "Lineup Monument",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#0B0B0B",
      "accent": "#E0531F",
      "text": "#FFFFFF",
      "surface": "#F5F0E6",
      "ink": "#0B0B0B"
    },
    "mood": [
      "festive",
      "modern",
      "cultural"
    ],
    "tags": [
      "lineup",
      "monument",
      "afro"
    ],
    "brief": "Bandeau noir monumental, lineup gravé sur cartouche crème, photo foule en socle dominant.",
    "templateId": "lineup-monument-affiche",
    "photoComposition": "cinema-top"
  },
  {
    "categorySlug": "festival",
    "name": "affiche_sunset",
    "label": "Affiche Sunset",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#1F1108",
      "accent": "#FF8A3D",
      "text": "#FFFFFF",
      "surface": "#0B0B0B",
      "ink": "#FFFFFF"
    },
    "mood": [
      "festive",
      "elegant"
    ],
    "tags": [
      "sunset",
      "desert",
      "horizon"
    ],
    "brief": "Photo full bleed, soleil cerclé en superposition, dégradé d'overlay limité au tiers bas.",
    "templateId": "affiche-sunset",
    "photoComposition": "full-bleed"
  },
  {
    "categorySlug": "festival",
    "name": "collage_artists",
    "label": "Collage Artistes",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#0B0B0B",
      "accent": "#E0531F",
      "text": "#FFFFFF",
      "surface": "#F5F0E6",
      "ink": "#0B0B0B"
    },
    "mood": [
      "festive",
      "modern",
      "cultural"
    ],
    "tags": [
      "collage",
      "scenes",
      "lineup"
    ],
    "brief": "Photo hero massive + triptyque de scènes secondaires, tags genre en chips éditoriales.",
    "templateId": "collage-artists-affiche",
    "photoComposition": "triptych"
  },
  {
    "categorySlug": "festival",
    "name": "editorial_edition",
    "label": "Édition Éditoriale",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#F5F0E6",
      "accent": "#E0531F",
      "text": "#0B0B0B",
      "surface": "#F5F0E6",
      "ink": "#0B0B0B"
    },
    "mood": [
      "elegant",
      "cultural",
      "modern"
    ],
    "tags": [
      "magazine",
      "édito",
      "presse"
    ],
    "brief": "Couverture magazine : masthead serif, photo dominante, double colonne édito/lineup en bas.",
    "templateId": "editorial-edition",
    "photoComposition": "editorial-cover"
  },
  {
    "categorySlug": "festival",
    "name": "story_vibes",
    "label": "Story Vibes",
    "primarySupportKind": "story",
    "palette": {
      "primary": "#0B0B0B",
      "accent": "#FFCB47",
      "text": "#FFFFFF",
      "surface": "#0B0B0B",
      "ink": "#FFFFFF"
    },
    "mood": [
      "festive",
      "modern"
    ],
    "tags": [
      "story",
      "fullbleed",
      "energy"
    ],
    "brief": "Story full bleed : photo foule dominante, titre mégaphone bas, eyebrow live haut.",
    "templateId": "story-vibes-9x16",
    "photoComposition": "story-overlay"
  },
  {
    "categorySlug": "festival",
    "name": "map_zone",
    "label": "Map Zone",
    "primarySupportKind": "digital",
    "palette": {
      "primary": "#0B0B0B",
      "accent": "#E0531F",
      "text": "#FFFFFF",
      "surface": "#0B0B0B",
      "ink": "#FFFFFF"
    },
    "mood": [
      "modern",
      "festive"
    ],
    "tags": [
      "map",
      "plan",
      "wayfinding"
    ],
    "brief": "Pass digital wayfinding : vue aérienne du site avec pins, légende des zones à droite.",
    "templateId": "map-zone",
    "photoComposition": "magazine-split"
  },
  {
    "categorySlug": "festival",
    "name": "pass_3_jours",
    "label": "Pass 3 Jours",
    "primarySupportKind": "digital",
    "palette": {
      "primary": "#0B0B0B",
      "accent": "#E0531F",
      "text": "#FFFFFF",
      "surface": "#F5F0E6",
      "ink": "#0B0B0B"
    },
    "mood": [
      "modern",
      "festive"
    ],
    "tags": [
      "pass",
      "multi-jour",
      "wallet"
    ],
    "brief": "Pass digital horizontal : medallion photo gauche, grille 3 jours à droite avec accent sur le main.",
    "templateId": "pass-3-jours-digital",
    "photoComposition": "pass-medallion"
  },
  {
    "categorySlug": "festival",
    "name": "billet_jour_j",
    "label": "Billet Jour J",
    "primarySupportKind": "billet",
    "palette": {
      "primary": "#0B0B0B",
      "accent": "#E0531F",
      "text": "#FFFFFF",
      "surface": "#F5F0E6",
      "ink": "#0B0B0B"
    },
    "mood": [
      "modern",
      "festive"
    ],
    "tags": [
      "billet",
      "jour",
      "strip"
    ],
    "brief": "Billet horizontal : photo souche gauche, numéro de jour gigantesque, perforation pointillée.",
    "templateId": "billet-jour-j-2x4",
    "photoComposition": "ticket-strip"
  },
  {
    "categorySlug": "festival",
    "name": "billet_vip_camp",
    "label": "Billet VIP Camp",
    "primarySupportKind": "billet",
    "palette": {
      "primary": "#0B0B0B",
      "accent": "#D4AF37",
      "text": "#FFFFFF",
      "surface": "#0B0B0B",
      "ink": "#FFFFFF"
    },
    "mood": [
      "festive",
      "modern",
      "elegant"
    ],
    "tags": [
      "billet",
      "vip",
      "or"
    ],
    "brief": "Billet premium VIP camping : medallion circulaire or, cadre filet doré, hiérarchie luxe.",
    "templateId": "billet-vip-camp",
    "photoComposition": "pass-medallion"
  },
  {
    "categorySlug": "festival",
    "name": "wristband_digital",
    "label": "Wristband Digital",
    "primarySupportKind": "digital",
    "palette": {
      "primary": "#0B0B0B",
      "accent": "#FFCB47",
      "text": "#FFFFFF",
      "surface": "#0B0B0B",
      "ink": "#FFFFFF"
    },
    "mood": [
      "festive",
      "modern"
    ],
    "tags": [
      "wristband",
      "pass",
      "festival"
    ],
    "brief": "Bracelet digital horizontal pilule : medallion photo + corps coloré + fermoir cranté.",
    "templateId": "wristband-digital",
    "photoComposition": "pass-medallion"
  },
  {
    "categorySlug": "spectacle",
    "name": "rideau_rouge",
    "label": "Rideau Rouge",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#7A1414",
      "accent": "#C9A24A",
      "text": "#F4ECD8",
      "surface": "#F4ECD8",
      "ink": "#1A0707"
    },
    "mood": [
      "elegant",
      "cultural"
    ],
    "tags": [
      "théâtre",
      "rideau",
      "scène"
    ],
    "brief": "Rideaux velours latéraux, festons hauts, scène cadrée, typographie serif théâtre.",
    "templateId": "rideau-rouge-affiche",
    "photoComposition": "cinema-top"
  },
  {
    "categorySlug": "spectacle",
    "name": "affiche_art_deco",
    "label": "Affiche Art Déco",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#0E0707",
      "accent": "#C9A24A",
      "text": "#F4ECD8",
      "surface": "#F4ECD8",
      "ink": "#0E0707"
    },
    "mood": [
      "elegant",
      "cultural"
    ],
    "tags": [
      "art-déco",
      "géométrie",
      "typographie"
    ],
    "brief": "Cadre géométrique art déco, éventails dorés haut/bas, photo en octogone central, typo Cinzel gravée.",
    "templateId": "affiche-art-deco",
    "photoComposition": "octagon"
  },
  {
    "categorySlug": "spectacle",
    "name": "affiche_tournee",
    "label": "Affiche Tournée",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#0E0707",
      "accent": "#C9A24A",
      "text": "#F4ECD8",
      "surface": "#0E0707",
      "ink": "#F4ECD8"
    },
    "mood": [
      "cultural",
      "modern",
      "elegant"
    ],
    "tags": [
      "tournée",
      "display",
      "villes"
    ],
    "brief": "Typo Cinzel monumentale empilée asymétrique, photo hero sous overlay, liste des escales en bas.",
    "templateId": "affiche-tournee",
    "photoComposition": "full-bleed"
  },
  {
    "categorySlug": "spectacle",
    "name": "split_acte_i",
    "label": "Split Acte I",
    "primarySupportKind": "invitation",
    "palette": {
      "primary": "#1A0707",
      "accent": "#C9A24A",
      "text": "#F4ECD8",
      "surface": "#0E0707",
      "ink": "#F4ECD8"
    },
    "mood": [
      "elegant",
      "intimate",
      "cultural"
    ],
    "tags": [
      "diptyque",
      "invitation",
      "scène"
    ],
    "brief": "Diptyque 50/50 : photo pleine page gauche avec citation, texte serif droit sur fond bordeaux profond.",
    "templateId": "split-acte-i",
    "photoComposition": "diptych"
  },
  {
    "categorySlug": "spectacle",
    "name": "invitation_premiere",
    "label": "Invitation Première",
    "primarySupportKind": "invitation",
    "palette": {
      "primary": "#1A0707",
      "accent": "#C9A24A",
      "text": "#1A0707",
      "surface": "#F4ECD8",
      "ink": "#1A0707"
    },
    "mood": [
      "elegant",
      "intimate",
      "cultural"
    ],
    "tags": [
      "invitation",
      "arche",
      "serif"
    ],
    "brief": "Arche photo couronnée d'un médaillon, serif gravé, filets dorés pour les coordonnées.",
    "templateId": "invitation-premiere",
    "photoComposition": "arch"
  },
  {
    "categorySlug": "spectacle",
    "name": "spotlight_circle",
    "label": "Spotlight Circle",
    "primarySupportKind": "story",
    "palette": {
      "primary": "#1A0707",
      "accent": "#C9A24A",
      "text": "#F4ECD8",
      "surface": "#0E0707",
      "ink": "#F4ECD8"
    },
    "mood": [
      "intimate",
      "elegant"
    ],
    "tags": [
      "spotlight",
      "halo",
      "circulaire"
    ],
    "brief": "Photo en disque cerclée de halos concentriques, cônes de lumière, titre serif au sol.",
    "templateId": "spotlight-circle",
    "photoComposition": "circle"
  },
  {
    "categorySlug": "spectacle",
    "name": "story_coulisses",
    "label": "Story Coulisses",
    "primarySupportKind": "story",
    "palette": {
      "primary": "#1A0707",
      "accent": "#C9A24A",
      "text": "#F4ECD8",
      "surface": "#1A0707",
      "ink": "#F4ECD8"
    },
    "mood": [
      "intimate",
      "cultural"
    ],
    "tags": [
      "story",
      "backstage",
      "édito"
    ],
    "brief": "Photo full bleed coulisses, citation italique au milieu, bandeau noir bas avec coordonnées.",
    "templateId": "story-coulisses",
    "photoComposition": "story-overlay"
  },
  {
    "categorySlug": "spectacle",
    "name": "billet_orchestre",
    "label": "Billet Orchestre",
    "primarySupportKind": "billet",
    "palette": {
      "primary": "#1A0707",
      "accent": "#C9A24A",
      "text": "#F4ECD8",
      "surface": "#1A0707",
      "ink": "#F4ECD8"
    },
    "mood": [
      "elegant",
      "cultural"
    ],
    "tags": [
      "billet",
      "orchestre",
      "place"
    ],
    "brief": "Billet à souche photo, gros chiffres rangée/siège serif italique, mini plan de salle.",
    "templateId": "billet-orchestre",
    "photoComposition": "ticket-strip"
  },
  {
    "categorySlug": "spectacle",
    "name": "billet_premium",
    "label": "Billet Premium",
    "primarySupportKind": "billet",
    "palette": {
      "primary": "#1A0707",
      "accent": "#C9A24A",
      "text": "#F4ECD8",
      "surface": "#1A0707",
      "ink": "#F4ECD8"
    },
    "mood": [
      "elegant",
      "intimate"
    ],
    "tags": [
      "billet",
      "premium",
      "loge"
    ],
    "brief": "Billet à filet doré contour, photo en arche gauche, hiérarchie loge/fauteuil sérigraphiée.",
    "templateId": "billet-premium",
    "photoComposition": "arch"
  },
  {
    "categorySlug": "spectacle",
    "name": "pass_maillon",
    "label": "Pass Maillon",
    "primarySupportKind": "digital",
    "palette": {
      "primary": "#1A0707",
      "accent": "#C9A24A",
      "text": "#F4ECD8",
      "surface": "#1A0707",
      "ink": "#F4ECD8"
    },
    "mood": [
      "elegant",
      "intimate"
    ],
    "tags": [
      "pass",
      "chaîne",
      "saison"
    ],
    "brief": "Pass digital horizontal en chaîne : maillons dorés enchâssent un médaillon photo, infos serif à droite.",
    "templateId": "pass-maillon",
    "photoComposition": "circle"
  },
  {
    "categorySlug": "entreprise",
    "name": "corporate_summit",
    "label": "Sommet Exécutif",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#0A2540",
      "accent": "#C9A24E",
      "text": "#FFFFFF",
      "surface": "#F4F1EA",
      "ink": "#0A2540"
    },
    "mood": [
      "modern",
      "elegant"
    ],
    "tags": [
      "corporate",
      "summit",
      "premium"
    ],
    "brief": "Affiche cinématographique sommet international, photo plénière dominante haut, bloc institutionnel bas.",
    "templateId": "cinema-top-block-bottom",
    "photoComposition": "cinema-top"
  },
  {
    "categorySlug": "entreprise",
    "name": "team_offsite",
    "label": "Échappée Collective",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#1F3A2E",
      "accent": "#E8E1D1",
      "text": "#FFFFFF",
      "surface": "#EFE9DD",
      "ink": "#1F3A2E"
    },
    "mood": [
      "modern",
      "intimate"
    ],
    "tags": [
      "offsite",
      "team",
      "outdoor"
    ],
    "brief": "Photo plein air pleine page, titre superposé bas-gauche, étiquette équipe haut-droit.",
    "templateId": "full-bleed-overlay-bottom",
    "photoComposition": "full-bleed"
  },
  {
    "categorySlug": "entreprise",
    "name": "invitation_all_hands",
    "label": "Convocation Helvétique",
    "primarySupportKind": "invitation",
    "palette": {
      "primary": "#FFFFFF",
      "accent": "#E63946",
      "text": "#0A0A0A",
      "surface": "#F5F5F2",
      "ink": "#0A0A0A"
    },
    "mood": [
      "modern"
    ],
    "tags": [
      "all-hands",
      "clean",
      "grid"
    ],
    "brief": "Grille suisse stricte: typo gauche, photo droite, séparateur typographique fort.",
    "templateId": "swiss-grid-split",
    "photoComposition": "magazine-split"
  },
  {
    "categorySlug": "entreprise",
    "name": "pass_collaborateur",
    "label": "Médaillon Collaborateur",
    "primarySupportKind": "digital",
    "palette": {
      "primary": "#101820",
      "accent": "#FEE715",
      "text": "#FFFFFF",
      "surface": "#1A2230",
      "ink": "#FEE715"
    },
    "mood": [
      "modern",
      "elegant"
    ],
    "tags": [
      "pass",
      "badge",
      "id"
    ],
    "brief": "Badge digital: médaillon photo circulaire à gauche, identité et infos à droite.",
    "templateId": "pass-medallion",
    "photoComposition": "pass-medallion"
  },
  {
    "categorySlug": "entreprise",
    "name": "story_culture",
    "label": "Story Culture",
    "primarySupportKind": "story",
    "palette": {
      "primary": "#0E0E0E",
      "accent": "#FF5A1F",
      "text": "#FFFFFF",
      "surface": "#1A1A1A",
      "ink": "#FF5A1F"
    },
    "mood": [
      "modern",
      "festive",
      "elegant"
    ],
    "tags": [
      "story",
      "culture",
      "team"
    ],
    "brief": "Story plein bleed avec bandeaux haut/bas typographiques.",
    "templateId": "story-overlay-bars",
    "photoComposition": "story-overlay"
  },
  {
    "categorySlug": "entreprise",
    "name": "billet_convention",
    "label": "Billet Convention",
    "primarySupportKind": "billet",
    "palette": {
      "primary": "#FFFFFF",
      "accent": "#1E40AF",
      "text": "#0A0A0A",
      "surface": "#F0F4FF",
      "ink": "#1E40AF"
    },
    "mood": [
      "modern",
      "elegant"
    ],
    "tags": [
      "billet",
      "convention",
      "ticket"
    ],
    "brief": "Ticket horizontal: photo gauche, infos centre, souche perforée droite.",
    "templateId": "ticket-strip-stub",
    "photoComposition": "ticket-strip"
  },
  {
    "categorySlug": "entreprise",
    "name": "annual_report_cover",
    "label": "Couverture Rapport",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#F3EFE6",
      "accent": "#8B0000",
      "text": "#1A1A1A",
      "surface": "#F3EFE6",
      "ink": "#1A1A1A"
    },
    "mood": [
      "elegant",
      "modern"
    ],
    "tags": [
      "report",
      "editorial",
      "cover"
    ],
    "brief": "Cover éditoriale: gros serif haut, photo bas 50%.",
    "templateId": "editorial-cover",
    "photoComposition": "editorial-cover"
  },
  {
    "categorySlug": "entreprise",
    "name": "brand_block",
    "label": "Brand Block",
    "primarySupportKind": "digital",
    "palette": {
      "primary": "#2563EB",
      "accent": "#FCD34D",
      "text": "#FFFFFF",
      "surface": "#FFFFFF",
      "ink": "#0A0A0A"
    },
    "mood": [
      "modern",
      "festive",
      "elegant"
    ],
    "tags": [
      "brand",
      "block",
      "digital"
    ],
    "brief": "Color block primary 60% gauche + photo rectangle droite.",
    "templateId": "brand-color-block",
    "photoComposition": "magazine-split"
  },
  {
    "categorySlug": "entreprise",
    "name": "split_ceo_letter",
    "label": "Lettre du Dirigeant",
    "primarySupportKind": "invitation",
    "palette": {
      "primary": "#FAF7F2",
      "accent": "#7A5C3E",
      "text": "#1F1A14",
      "surface": "#FAF7F2",
      "ink": "#3C2A1A"
    },
    "mood": [
      "elegant",
      "intimate",
      "modern"
    ],
    "tags": [
      "ceo",
      "letter",
      "magazine"
    ],
    "brief": "Magazine split: portrait gauche, lettre éditoriale droite.",
    "templateId": "magazine-split-letter",
    "photoComposition": "magazine-split"
  },
  {
    "categorySlug": "entreprise",
    "name": "expo_booth",
    "label": "Stand Expo",
    "primarySupportKind": "story",
    "palette": {
      "primary": "#0F172A",
      "accent": "#22D3EE",
      "text": "#FFFFFF",
      "surface": "#FFFFFF",
      "ink": "#0F172A"
    },
    "mood": [
      "modern",
      "festive"
    ],
    "tags": [
      "expo",
      "booth",
      "salon"
    ],
    "brief": "Story affiche stand: cadre postcard épais, photo produit centrée.",
    "templateId": "postcard-frame",
    "photoComposition": "postcard"
  },
  {
    "categorySlug": "foire",
    "name": "grande_foire",
    "label": "Grande Halle",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#D62828",
      "accent": "#FFB703",
      "text": "#FFFFFF",
      "surface": "#FFF8E7",
      "ink": "#2A0F0F"
    },
    "mood": [
      "festive",
      "cultural",
      "modern"
    ],
    "tags": [
      "foire",
      "foule",
      "grand-public"
    ],
    "brief": "Photo foule plein bleed haut + bloc couleur festif bas avec titre énorme.",
    "templateId": "fair-bottom-block",
    "photoComposition": "full-bleed"
  },
  {
    "categorySlug": "foire",
    "name": "invitation_communaute",
    "label": "Médaillon Communauté",
    "primarySupportKind": "invitation",
    "palette": {
      "primary": "#FFF1E0",
      "accent": "#B5651D",
      "text": "#3A1F0A",
      "surface": "#FFF1E0",
      "ink": "#3A1F0A"
    },
    "mood": [
      "intimate",
      "cultural",
      "festive"
    ],
    "tags": [
      "invitation",
      "ovale",
      "communauté"
    ],
    "brief": "Photo ovale centrée, ornements typo autour, date below.",
    "templateId": "oval-medallion",
    "photoComposition": "oval"
  },
  {
    "categorySlug": "foire",
    "name": "story_ambiance",
    "label": "Story Ambiance",
    "primarySupportKind": "story",
    "palette": {
      "primary": "#1A0A03",
      "accent": "#FFB400",
      "text": "#FFFFFF",
      "surface": "#1A0A03",
      "ink": "#FFB400"
    },
    "mood": [
      "festive",
      "cultural",
      "modern"
    ],
    "tags": [
      "story",
      "marché",
      "ambiance"
    ],
    "brief": "Story full bleed marché + dégradé bas pour titre.",
    "templateId": "story-gradient",
    "photoComposition": "story-overlay"
  },
  {
    "categorySlug": "foire",
    "name": "pass_exposant",
    "label": "Pass Exposant",
    "primarySupportKind": "digital",
    "palette": {
      "primary": "#0B6E4F",
      "accent": "#F4D35E",
      "text": "#FFFFFF",
      "surface": "#FFF9E5",
      "ink": "#0B3D2E"
    },
    "mood": [
      "festive",
      "elegant",
      "modern"
    ],
    "tags": [
      "pass",
      "exposant",
      "badge"
    ],
    "brief": "Diptyque digital: moitié photo, moitié info + badge.",
    "templateId": "diptych-pass",
    "photoComposition": "diptych"
  },
  {
    "categorySlug": "foire",
    "name": "bandeau_kermesse",
    "label": "Bandeau Kermesse",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#F77F00",
      "accent": "#003049",
      "text": "#FFFFFF",
      "surface": "#FFF8E7",
      "ink": "#003049"
    },
    "mood": [
      "festive",
      "cultural",
      "modern"
    ],
    "tags": [
      "bandeau",
      "strips",
      "kermesse"
    ],
    "brief": "Trois bandes horizontales: typo, photo, infos — verticale 9:16.",
    "templateId": "horizontal-strips-vertical",
    "photoComposition": "full-bleed"
  },
  {
    "categorySlug": "foire",
    "name": "artisanat_local",
    "label": "Cadre Artisanat",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#F4E3C1",
      "accent": "#8B3A1F",
      "text": "#2A1810",
      "surface": "#F4E3C1",
      "ink": "#2A1810"
    },
    "mood": [
      "cultural",
      "intimate",
      "elegant"
    ],
    "tags": [
      "artisanat",
      "craft",
      "frame"
    ],
    "brief": "Cadre craft épais avec motif géométrique zellige autour de la photo centre.",
    "templateId": "craft-zellige-frame",
    "photoComposition": "zellige"
  },
  {
    "categorySlug": "foire",
    "name": "split_programme",
    "label": "Programme Split",
    "primarySupportKind": "invitation",
    "palette": {
      "primary": "#FFFFFF",
      "accent": "#0F766E",
      "text": "#0B1F1D",
      "surface": "#FFFFFF",
      "ink": "#0B1F1D"
    },
    "mood": [
      "modern",
      "festive",
      "elegant"
    ],
    "tags": [
      "programme",
      "split",
      "horaires"
    ],
    "brief": "Photo haut 50%, programme structuré bas avec horaires.",
    "templateId": "split-program-bottom",
    "photoComposition": "magazine-split"
  },
  {
    "categorySlug": "foire",
    "name": "affiche_color_block",
    "label": "Bloc Couleur Joyeux",
    "primarySupportKind": "affiche",
    "palette": {
      "primary": "#E63946",
      "accent": "#FFD166",
      "text": "#FFFFFF",
      "surface": "#1D3557",
      "ink": "#1D3557"
    },
    "mood": [
      "festive",
      "modern",
      "cultural"
    ],
    "tags": [
      "color-block",
      "joyeux",
      "affiche"
    ],
    "brief": "70% color block primary haut avec typo géante, photo rectangle bas.",
    "templateId": "color-block-top",
    "photoComposition": "full-bleed"
  },
  {
    "categorySlug": "foire",
    "name": "medaillon_famille",
    "label": "Médaillon Famille",
    "primarySupportKind": "digital",
    "palette": {
      "primary": "#FFF0DB",
      "accent": "#C1440E",
      "text": "#3A1A0A",
      "surface": "#FFF0DB",
      "ink": "#3A1A0A"
    },
    "mood": [
      "intimate",
      "cultural",
      "festive"
    ],
    "tags": [
      "médaillon",
      "famille",
      "circle"
    ],
    "brief": "Photo circulaire centrée, titre courbé visuellement autour.",
    "templateId": "circle-center",
    "photoComposition": "circle"
  },
  {
    "categorySlug": "foire",
    "name": "poster_vintage_fair",
    "label": "Vintage Spine",
    "primarySupportKind": "story",
    "palette": {
      "primary": "#EFE3C8",
      "accent": "#A53F1F",
      "text": "#2A1810",
      "surface": "#EFE3C8",
      "ink": "#2A1810"
    },
    "mood": [
      "cultural",
      "elegant",
      "festive"
    ],
    "tags": [
      "vintage",
      "spine",
      "magazine"
    ],
    "brief": "Magazine spine: titre vertical à gauche, photo dominante à droite, grain.",
    "templateId": "magazine-spine-vertical",
    "photoComposition": "magazine-spine"
  }
] as InvoraKitMeta[];
