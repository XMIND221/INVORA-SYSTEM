import type { ComponentType } from "react";
import type { KitProps } from "@/lib/kit-types";

// Anniversaire
import MilestoneOr from "@/kits/anniversaire/milestone_or/KitTemplate";
import milestoneOrMeta from "@/kits/anniversaire/milestone_or/kit.meta.json";
import NeonFestif from "@/kits/anniversaire/neon_festif/KitTemplate";
import neonFestifMeta from "@/kits/anniversaire/neon_festif/kit.meta.json";
import PolaroidSouvenirs from "@/kits/anniversaire/polaroid_souvenirs/KitTemplate";
import polaroidSouvenirsMeta from "@/kits/anniversaire/polaroid_souvenirs/kit.meta.json";
import GardenBrunch from "@/kits/anniversaire/garden_brunch/KitTemplate";
import gardenBrunchMeta from "@/kits/anniversaire/garden_brunch/kit.meta.json";
import DiscoSphere from "@/kits/anniversaire/disco_sphere/KitTemplate";
import discoSphereMeta from "@/kits/anniversaire/disco_sphere/kit.meta.json";
import AfroCelebration from "@/kits/anniversaire/afro_celebration/KitTemplate";
import afroCelebrationMeta from "@/kits/anniversaire/afro_celebration/kit.meta.json";
import VintageVinyl from "@/kits/anniversaire/vintage_vinyl/KitTemplate";
import vintageVinylMeta from "@/kits/anniversaire/vintage_vinyl/kit.meta.json";
import SurpriseReveal from "@/kits/anniversaire/surprise_reveal/KitTemplate";
import surpriseRevealMeta from "@/kits/anniversaire/surprise_reveal/kit.meta.json";
import TicketMoment from "@/kits/anniversaire/ticket_moment/KitTemplate";
import ticketMomentMeta from "@/kits/anniversaire/ticket_moment/kit.meta.json";
import EditorialAge from "@/kits/anniversaire/editorial_age/KitTemplate";
import editorialAgeMeta from "@/kits/anniversaire/editorial_age/kit.meta.json";

// Cérémonie religieuse
import SanctuaireLumiere from "@/kits/ceremonie_religieuse/sanctuaire_lumiere/KitTemplate";
import sanctuaireLumiereMeta from "@/kits/ceremonie_religieuse/sanctuaire_lumiere/kit.meta.json";
import ParcheminFoi from "@/kits/ceremonie_religieuse/parchemin_foi/KitTemplate";
import parcheminFoiMeta from "@/kits/ceremonie_religieuse/parchemin_foi/kit.meta.json";
import ProcessionSacree from "@/kits/ceremonie_religieuse/procession_sacree/KitTemplate";
import processionSacreeMeta from "@/kits/ceremonie_religieuse/procession_sacree/kit.meta.json";
import ChapelleMinimal from "@/kits/ceremonie_religieuse/chapelle_minimal/KitTemplate";
import chapelleMinimalMeta from "@/kits/ceremonie_religieuse/chapelle_minimal/kit.meta.json";
import EspritKente from "@/kits/ceremonie_religieuse/esprit_kente/KitTemplate";
import espritKenteMeta from "@/kits/ceremonie_religieuse/esprit_kente/kit.meta.json";
import VeilleePriere from "@/kits/ceremonie_religieuse/veillee_priere/KitTemplate";
import veilleePriereMeta from "@/kits/ceremonie_religieuse/veillee_priere/kit.meta.json";
import FetePatronale from "@/kits/ceremonie_religieuse/fete_patronale/KitTemplate";
import fetePatronaleMeta from "@/kits/ceremonie_religieuse/fete_patronale/kit.meta.json";
import Cathedrale from "@/kits/ceremonie_religieuse/cathedrale/KitTemplate";
import cathedraleMeta from "@/kits/ceremonie_religieuse/cathedrale/kit.meta.json";
import CommunauteEnsemble from "@/kits/ceremonie_religieuse/communaute_ensemble/KitTemplate";
import communauteEnsembleMeta from "@/kits/ceremonie_religieuse/communaute_ensemble/kit.meta.json";
import Meditation from "@/kits/ceremonie_religieuse/meditation/KitTemplate";
import meditationMeta from "@/kits/ceremonie_religieuse/meditation/kit.meta.json";

export type KitMeta = {
  categorySlug: string;
  name: string;
  label: string;
  primarySupportKind: "affiche" | "invitation" | "story" | "digital" | "billet";
  palette: { primary: string; accent: string; text: string; surface: string; ink: string };
  mood: string[];
  tags: string[];
  brief: string;
  templateId: string;
  photoComposition: string;
};

export type KitEntry = {
  meta: KitMeta;
  Component: ComponentType<KitProps>;
  format: { w: number; h: number };
  demo: KitProps;
};

const FORMATS = {
  affiche: { w: 1080, h: 1920 },
  invitation: { w: 1080, h: 1440 },
  story: { w: 1080, h: 1920 },
  digital: { w: 1032, h: 650 },
  billet: { w: 1200, h: 500 },
} as const;

const ANNIV_COVER = "https://images.unsplash.com/photo-1543007630-9710e4a00a20?w=1200";
const RELIG_COVER = "https://images.unsplash.com/photo-1604542031658-5799ee5a64a8?w=1200";

function entry(meta: KitMeta, Component: ComponentType<KitProps>, demo: KitProps): KitEntry {
  return { meta: meta as KitMeta, Component, format: FORMATS[meta.primarySupportKind], demo };
}

const annivDemo = (over: Partial<KitProps>, meta: KitMeta): KitProps => ({
  title: "30 ans de Khady",
  subtitle: "Une nuit à retenir",
  dateLabel: "Samedi 12 octobre 2025",
  location: "Dakar",
  locationAddress: "La Villa Noire — Route des Almadies",
  organizer: "Famille Diop",
  coverUri: ANNIV_COVER,
  palette: meta.palette,
  ...over,
});

const religDemo = (over: Partial<KitProps>, meta: KitMeta): KitProps => ({
  title: "Aïcha & Moussa",
  subtitle: "Nikah & Walima",
  dateLabel: "Samedi 14 décembre 2025",
  location: "Dakar",
  locationAddress: "Grande Mosquée du Plateau",
  organizer: "Famille Ndiaye",
  coverUri: RELIG_COVER,
  palette: meta.palette,
  ...over,
});

export const KITS: KitEntry[] = [
  entry(milestoneOrMeta as KitMeta, MilestoneOr, annivDemo({}, milestoneOrMeta as KitMeta)),
  entry(neonFestifMeta as KitMeta, NeonFestif, annivDemo({ title: "Soirée Khady", subtitle: "30 ans · After 23h" }, neonFestifMeta as KitMeta)),
  entry(polaroidSouvenirsMeta as KitMeta, PolaroidSouvenirs, annivDemo({ subtitle: "trente ans d'éclats" }, polaroidSouvenirsMeta as KitMeta)),
  entry(gardenBrunchMeta as KitMeta, GardenBrunch, annivDemo({ subtitle: "Brunch jardin · 11h–16h" }, gardenBrunchMeta as KitMeta)),
  entry(discoSphereMeta as KitMeta, DiscoSphere, annivDemo({ title: "KHADY 30", subtitle: "Disco infini" }, discoSphereMeta as KitMeta)),
  entry(afroCelebrationMeta as KitMeta, AfroCelebration, annivDemo({ title: "KHADY 30", subtitle: "Afrobeat · Mbalax · Amapiano" }, afroCelebrationMeta as KitMeta)),
  entry(vintageVinylMeta as KitMeta, VintageVinyl, annivDemo({ subtitle: "Side A : Khady, 30 tours" }, vintageVinylMeta as KitMeta)),
  entry(surpriseRevealMeta as KitMeta, SurpriseReveal, annivDemo({ subtitle: "Surprise — accès confidentiel" }, surpriseRevealMeta as KitMeta)),
  entry(ticketMomentMeta as KitMeta, TicketMoment, annivDemo({ title: "KHADY · 30", subtitle: "Admit one · 12 oct." }, ticketMomentMeta as KitMeta)),
  entry(editorialAgeMeta as KitMeta, EditorialAge, annivDemo({ subtitle: "Portrait de 30 ans" }, editorialAgeMeta as KitMeta)),

  entry(sanctuaireLumiereMeta as KitMeta, SanctuaireLumiere, religDemo({}, sanctuaireLumiereMeta as KitMeta)),
  entry(parcheminFoiMeta as KitMeta, ParcheminFoi, religDemo({}, parcheminFoiMeta as KitMeta)),
  entry(processionSacreeMeta as KitMeta, ProcessionSacree, religDemo({}, processionSacreeMeta as KitMeta)),
  entry(chapelleMinimalMeta as KitMeta, ChapelleMinimal, religDemo({}, chapelleMinimalMeta as KitMeta)),
  entry(espritKenteMeta as KitMeta, EspritKente, religDemo({}, espritKenteMeta as KitMeta)),
  entry(veilleePriereMeta as KitMeta, VeilleePriere, religDemo({ subtitle: "Récitation collective" }, veilleePriereMeta as KitMeta)),
  entry(fetePatronaleMeta as KitMeta, FetePatronale, religDemo({ title: "Magal de Touba", subtitle: "Communion solennelle", organizer: "Comité d'organisation" }, fetePatronaleMeta as KitMeta)),
  entry(cathedraleMeta as KitMeta, Cathedrale, religDemo({}, cathedraleMeta as KitMeta)),
  entry(communauteEnsembleMeta as KitMeta, CommunauteEnsemble, religDemo({}, communauteEnsembleMeta as KitMeta)),
  entry(meditationMeta as KitMeta, Meditation, religDemo({ subtitle: "Khalwa & dhikr" }, meditationMeta as KitMeta)),
];

export const CATEGORIES = [
  { slug: "anniversaire", label: "Anniversaire" },
  { slug: "ceremonie_religieuse", label: "Cérémonie religieuse" },
];