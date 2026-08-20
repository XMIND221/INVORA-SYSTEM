import type { ComponentType } from "react";
import type { KitMeta, KitProps } from "./types";
import { FORMAT_DIMS } from "./types";

// Entreprise
import EntCorporateSummit from "./entreprise/corporate_summit/KitTemplate";
import EntCorporateSummitMeta from "./entreprise/corporate_summit/kit.meta.json";
import EntTeamOffsite from "./entreprise/team_offsite/KitTemplate";
import EntTeamOffsiteMeta from "./entreprise/team_offsite/kit.meta.json";
import EntInvitationAllHands from "./entreprise/invitation_all_hands/KitTemplate";
import EntInvitationAllHandsMeta from "./entreprise/invitation_all_hands/kit.meta.json";
import EntPassCollab from "./entreprise/pass_collaborateur/KitTemplate";
import EntPassCollabMeta from "./entreprise/pass_collaborateur/kit.meta.json";
import EntStoryCulture from "./entreprise/story_culture/KitTemplate";
import EntStoryCultureMeta from "./entreprise/story_culture/kit.meta.json";
import EntBilletConvention from "./entreprise/billet_convention/KitTemplate";
import EntBilletConventionMeta from "./entreprise/billet_convention/kit.meta.json";
import EntAnnualReport from "./entreprise/annual_report_cover/KitTemplate";
import EntAnnualReportMeta from "./entreprise/annual_report_cover/kit.meta.json";
import EntBrandBlock from "./entreprise/brand_block/KitTemplate";
import EntBrandBlockMeta from "./entreprise/brand_block/kit.meta.json";
import EntSplitCeo from "./entreprise/split_ceo_letter/KitTemplate";
import EntSplitCeoMeta from "./entreprise/split_ceo_letter/kit.meta.json";
import EntExpoBooth from "./entreprise/expo_booth/KitTemplate";
import EntExpoBoothMeta from "./entreprise/expo_booth/kit.meta.json";

// Foire
import FoirGrande from "./foire/grande_foire/KitTemplate";
import FoirGrandeMeta from "./foire/grande_foire/kit.meta.json";
import FoirInvitation from "./foire/invitation_communaute/KitTemplate";
import FoirInvitationMeta from "./foire/invitation_communaute/kit.meta.json";
import FoirStory from "./foire/story_ambiance/KitTemplate";
import FoirStoryMeta from "./foire/story_ambiance/kit.meta.json";
import FoirPass from "./foire/pass_exposant/KitTemplate";
import FoirPassMeta from "./foire/pass_exposant/kit.meta.json";
import FoirBandeau from "./foire/bandeau_kermesse/KitTemplate";
import FoirBandeauMeta from "./foire/bandeau_kermesse/kit.meta.json";
import FoirArtisanat from "./foire/artisanat_local/KitTemplate";
import FoirArtisanatMeta from "./foire/artisanat_local/kit.meta.json";
import FoirSplit from "./foire/split_programme/KitTemplate";
import FoirSplitMeta from "./foire/split_programme/kit.meta.json";
import FoirColorBlock from "./foire/affiche_color_block/KitTemplate";
import FoirColorBlockMeta from "./foire/affiche_color_block/kit.meta.json";
import FoirMedaillon from "./foire/medaillon_famille/KitTemplate";
import FoirMedaillonMeta from "./foire/medaillon_famille/kit.meta.json";
import FoirVintage from "./foire/poster_vintage_fair/KitTemplate";
import FoirVintageMeta from "./foire/poster_vintage_fair/kit.meta.json";

export type KitEntry = {
  meta: KitMeta;
  Component: ComponentType<KitProps>;
  demo: KitProps;
};

const ENT_PHOTOS: Record<string, string> = {
  corporate_summit: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=1200",
  team_offsite: "https://images.unsplash.com/photo-1531497865144-0464ef8fb9a9?w=1200",
  invitation_all_hands: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=1200",
  pass_collaborateur: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800",
  story_culture: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=1200",
  billet_convention: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200",
  annual_report_cover: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200",
  brand_block: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=1200",
  split_ceo_letter: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=900",
  expo_booth: "https://images.unsplash.com/photo-1591115765373-5207764f72e4?w=1200",
};

const FOIRE_PHOTOS: Record<string, string> = {
  grande_foire: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=1200",
  invitation_communaute: "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?w=1200",
  story_ambiance: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1200",
  pass_exposant: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200",
  bandeau_kermesse: "https://images.unsplash.com/photo-1519741497674-611481863552?w=1200",
  artisanat_local: "https://images.unsplash.com/photo-1528698827591-e19ccd7bc23d?w=1200",
  split_programme: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200",
  affiche_color_block: "https://images.unsplash.com/photo-1485518882345-15568b007105?w=1200",
  medaillon_famille: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1200",
  poster_vintage_fair: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200",
};

const ENT_DEMO = (name: string): Omit<KitProps, "palette" | "coverUri"> => ({
  title: "Horizons 2026",
  subtitle: "Le rendez-vous stratégique de toutes les équipes Arkania.",
  dateLabel: "12 Mars 2026",
  location: "Abidjan",
  locationAddress: "Sofitel Hôtel Ivoire, Plateau",
  organizer: "Arkania Group",
});

const FOIRE_DEMO = (name: string): Omit<KitProps, "palette" | "coverUri"> => ({
  title: "Foire des Lagunes",
  subtitle: "Artisans, saveurs et musiques de toute la région réunis trois jours durant.",
  dateLabel: "18 — 20 Avril 2026",
  location: "Grand-Bassam",
  locationAddress: "Esplanade du Phare, Quartier France",
  organizer: "Comité des Lagunes",
});

function entry(
  Component: ComponentType<KitProps>,
  meta: KitMeta,
  photos: Record<string, string>,
  demoFn: (n: string) => Omit<KitProps, "palette" | "coverUri">,
): KitEntry {
  const dim = FORMAT_DIMS[meta.primarySupportKind];
  const fullMeta: KitMeta = { ...meta, width: dim.width, height: dim.height };
  return {
    meta: fullMeta,
    Component,
    demo: { ...demoFn(meta.name), coverUri: photos[meta.name], palette: meta.palette },
  };
}

export const KITS: KitEntry[] = [
  entry(EntCorporateSummit, EntCorporateSummitMeta as KitMeta, ENT_PHOTOS, ENT_DEMO),
  entry(EntTeamOffsite, EntTeamOffsiteMeta as KitMeta, ENT_PHOTOS, ENT_DEMO),
  entry(EntInvitationAllHands, EntInvitationAllHandsMeta as KitMeta, ENT_PHOTOS, ENT_DEMO),
  entry(EntPassCollab, EntPassCollabMeta as KitMeta, ENT_PHOTOS, ENT_DEMO),
  entry(EntStoryCulture, EntStoryCultureMeta as KitMeta, ENT_PHOTOS, ENT_DEMO),
  entry(EntBilletConvention, EntBilletConventionMeta as KitMeta, ENT_PHOTOS, ENT_DEMO),
  entry(EntAnnualReport, EntAnnualReportMeta as KitMeta, ENT_PHOTOS, ENT_DEMO),
  entry(EntBrandBlock, EntBrandBlockMeta as KitMeta, ENT_PHOTOS, ENT_DEMO),
  entry(EntSplitCeo, EntSplitCeoMeta as KitMeta, ENT_PHOTOS, ENT_DEMO),
  entry(EntExpoBooth, EntExpoBoothMeta as KitMeta, ENT_PHOTOS, ENT_DEMO),
  entry(FoirGrande, FoirGrandeMeta as KitMeta, FOIRE_PHOTOS, FOIRE_DEMO),
  entry(FoirInvitation, FoirInvitationMeta as KitMeta, FOIRE_PHOTOS, FOIRE_DEMO),
  entry(FoirStory, FoirStoryMeta as KitMeta, FOIRE_PHOTOS, FOIRE_DEMO),
  entry(FoirPass, FoirPassMeta as KitMeta, FOIRE_PHOTOS, FOIRE_DEMO),
  entry(FoirBandeau, FoirBandeauMeta as KitMeta, FOIRE_PHOTOS, FOIRE_DEMO),
  entry(FoirArtisanat, FoirArtisanatMeta as KitMeta, FOIRE_PHOTOS, FOIRE_DEMO),
  entry(FoirSplit, FoirSplitMeta as KitMeta, FOIRE_PHOTOS, FOIRE_DEMO),
  entry(FoirColorBlock, FoirColorBlockMeta as KitMeta, FOIRE_PHOTOS, FOIRE_DEMO),
  entry(FoirMedaillon, FoirMedaillonMeta as KitMeta, FOIRE_PHOTOS, FOIRE_DEMO),
  entry(FoirVintage, FoirVintageMeta as KitMeta, FOIRE_PHOTOS, FOIRE_DEMO),
];
