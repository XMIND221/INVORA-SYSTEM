import type { ComponentType } from "react";
import type { KitMeta, KitProps } from "./types";
import { ANNIVERSAIRE_DEMO, CEREMONIE_DEMO } from "./demoData";

// Anniversaire
import MilestoneOr from "../anniversaire/milestone_or/KitTemplate";
import MilestoneOrMeta from "../anniversaire/milestone_or/kit.meta.json";
import NeonFestif from "../anniversaire/neon_festif/KitTemplate";
import NeonFestifMeta from "../anniversaire/neon_festif/kit.meta.json";
import PolaroidSouvenirs from "../anniversaire/polaroid_souvenirs/KitTemplate";
import PolaroidSouvenirsMeta from "../anniversaire/polaroid_souvenirs/kit.meta.json";
import GardenBrunch from "../anniversaire/garden_brunch/KitTemplate";
import GardenBrunchMeta from "../anniversaire/garden_brunch/kit.meta.json";
import DiscoSphere from "../anniversaire/disco_sphere/KitTemplate";
import DiscoSphereMeta from "../anniversaire/disco_sphere/kit.meta.json";
import AfroCelebration from "../anniversaire/afro_celebration/KitTemplate";
import AfroCelebrationMeta from "../anniversaire/afro_celebration/kit.meta.json";
import VintageVinyl from "../anniversaire/vintage_vinyl/KitTemplate";
import VintageVinylMeta from "../anniversaire/vintage_vinyl/kit.meta.json";
import SurpriseReveal from "../anniversaire/surprise_reveal/KitTemplate";
import SurpriseRevealMeta from "../anniversaire/surprise_reveal/kit.meta.json";
import TicketMoment from "../anniversaire/ticket_moment/KitTemplate";
import TicketMomentMeta from "../anniversaire/ticket_moment/kit.meta.json";
import EditorialAge from "../anniversaire/editorial_age/KitTemplate";
import EditorialAgeMeta from "../anniversaire/editorial_age/kit.meta.json";

// Cérémonie religieuse
import SanctuaireLumiere from "../ceremonie_religieuse/sanctuaire_lumiere/KitTemplate";
import SanctuaireLumiereMeta from "../ceremonie_religieuse/sanctuaire_lumiere/kit.meta.json";
import ParcheminFoi from "../ceremonie_religieuse/parchemin_foi/KitTemplate";
import ParcheminFoiMeta from "../ceremonie_religieuse/parchemin_foi/kit.meta.json";
import ProcessionSacree from "../ceremonie_religieuse/procession_sacree/KitTemplate";
import ProcessionSacreeMeta from "../ceremonie_religieuse/procession_sacree/kit.meta.json";
import MihrabMinimal from "../ceremonie_religieuse/mihrab_minimal/KitTemplate";
import MihrabMinimalMeta from "../ceremonie_religieuse/mihrab_minimal/kit.meta.json";
import EspritKente from "../ceremonie_religieuse/esprit_kente/KitTemplate";
import EspritKenteMeta from "../ceremonie_religieuse/esprit_kente/kit.meta.json";
import VeilleePriere from "../ceremonie_religieuse/veillee_priere/KitTemplate";
import VeilleePriereMeta from "../ceremonie_religieuse/veillee_priere/kit.meta.json";
import BanniereSolennelle from "../ceremonie_religieuse/banniere_solennelle/KitTemplate";
import BanniereSolennelleMeta from "../ceremonie_religieuse/banniere_solennelle/kit.meta.json";
import VouteDePierre from "../ceremonie_religieuse/voute_de_pierre/KitTemplate";
import VouteDePierreMeta from "../ceremonie_religieuse/voute_de_pierre/kit.meta.json";
import CommunauteEnsemble from "../ceremonie_religieuse/communaute_ensemble/KitTemplate";
import CommunauteEnsembleMeta from "../ceremonie_religieuse/communaute_ensemble/kit.meta.json";
import Meditation from "../ceremonie_religieuse/meditation/KitTemplate";
import MeditationMeta from "../ceremonie_religieuse/meditation/kit.meta.json";

export type KitEntry = {
  meta: KitMeta;
  Component: ComponentType<KitProps>;
  demo: Omit<KitProps, "palette">;
};

const cer = (m: unknown, C: ComponentType<KitProps>): KitEntry => ({
  meta: m as KitMeta,
  Component: C,
  demo: CEREMONIE_DEMO,
});
const ann = (m: unknown, C: ComponentType<KitProps>): KitEntry => ({
  meta: m as KitMeta,
  Component: C,
  demo: ANNIVERSAIRE_DEMO,
});

export const KITS: KitEntry[] = [
  ann(MilestoneOrMeta, MilestoneOr),
  ann(NeonFestifMeta, NeonFestif),
  ann(PolaroidSouvenirsMeta, PolaroidSouvenirs),
  ann(GardenBrunchMeta, GardenBrunch),
  ann(DiscoSphereMeta, DiscoSphere),
  ann(AfroCelebrationMeta, AfroCelebration),
  ann(VintageVinylMeta, VintageVinyl),
  ann(SurpriseRevealMeta, SurpriseReveal),
  ann(TicketMomentMeta, TicketMoment),
  ann(EditorialAgeMeta, EditorialAge),

  cer(SanctuaireLumiereMeta, SanctuaireLumiere),
  cer(ParcheminFoiMeta, ParcheminFoi),
  cer(ProcessionSacreeMeta, ProcessionSacree),
  cer(MihrabMinimalMeta, MihrabMinimal),
  cer(EspritKenteMeta, EspritKente),
  cer(VeilleePriereMeta, VeilleePriere),
  cer(BanniereSolennelleMeta, BanniereSolennelle),
  cer(VouteDePierreMeta, VouteDePierre),
  cer(CommunauteEnsembleMeta, CommunauteEnsemble),
  cer(MeditationMeta, Meditation),
];

export function getKit(slug: string): KitEntry | undefined {
  return KITS.find((k) => k.meta.name === slug);
}
