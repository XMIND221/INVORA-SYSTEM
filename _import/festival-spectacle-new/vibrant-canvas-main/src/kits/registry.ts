import type { KitMeta, KitProps } from "./types";
import type { ComponentType } from "react";

// FESTIVAL
import LineupMonument from "./festival/lineup_monument/KitTemplate";
import LineupMonumentMeta from "./festival/lineup_monument/kit.meta.json";
import Pass3Jours from "./festival/pass_3_jours/KitTemplate";
import Pass3JoursMeta from "./festival/pass_3_jours/kit.meta.json";
import StoryVibes from "./festival/story_vibes/KitTemplate";
import StoryVibesMeta from "./festival/story_vibes/kit.meta.json";
import BilletJourJ from "./festival/billet_jour_j/KitTemplate";
import BilletJourJMeta from "./festival/billet_jour_j/kit.meta.json";
import BilletVipCamp from "./festival/billet_vip_camp/KitTemplate";
import BilletVipCampMeta from "./festival/billet_vip_camp/kit.meta.json";
import CollageArtists from "./festival/collage_artists/KitTemplate";
import CollageArtistsMeta from "./festival/collage_artists/kit.meta.json";
import AfficheSunset from "./festival/affiche_sunset/KitTemplate";
import AfficheSunsetMeta from "./festival/affiche_sunset/kit.meta.json";
import WristbandDigital from "./festival/wristband_digital/KitTemplate";
import WristbandDigitalMeta from "./festival/wristband_digital/kit.meta.json";
import MapZone from "./festival/map_zone/KitTemplate";
import MapZoneMeta from "./festival/map_zone/kit.meta.json";
import EditorialEdition from "./festival/editorial_edition/KitTemplate";
import EditorialEditionMeta from "./festival/editorial_edition/kit.meta.json";

// SPECTACLE
import RideauRouge from "./spectacle/rideau_rouge/KitTemplate";
import RideauRougeMeta from "./spectacle/rideau_rouge/kit.meta.json";
import InvitationPremiere from "./spectacle/invitation_premiere/KitTemplate";
import InvitationPremiereMeta from "./spectacle/invitation_premiere/kit.meta.json";
import StoryCoulisses from "./spectacle/story_coulisses/KitTemplate";
import StoryCoulissesMeta from "./spectacle/story_coulisses/kit.meta.json";
import BilletOrchestre from "./spectacle/billet_orchestre/KitTemplate";
import BilletOrchestreMeta from "./spectacle/billet_orchestre/kit.meta.json";
import BilletPremium from "./spectacle/billet_premium/KitTemplate";
import BilletPremiumMeta from "./spectacle/billet_premium/kit.meta.json";
import AfficheArtDeco from "./spectacle/affiche_art_deco/KitTemplate";
import AfficheArtDecoMeta from "./spectacle/affiche_art_deco/kit.meta.json";
import PassMaillon from "./spectacle/pass_maillon/KitTemplate";
import PassMaillonMeta from "./spectacle/pass_maillon/kit.meta.json";
import SplitActeI from "./spectacle/split_acte_i/KitTemplate";
import SplitActeIMeta from "./spectacle/split_acte_i/kit.meta.json";
import SpotlightCircle from "./spectacle/spotlight_circle/KitTemplate";
import SpotlightCircleMeta from "./spectacle/spotlight_circle/kit.meta.json";
import AfficheTournee from "./spectacle/affiche_tournee/KitTemplate";
import AfficheTourneeMeta from "./spectacle/affiche_tournee/kit.meta.json";

export type KitEntry = {
  Component: ComponentType<KitProps>;
  meta: KitMeta;
};

export const KITS: KitEntry[] = [
  { Component: LineupMonument, meta: LineupMonumentMeta as KitMeta },
  { Component: Pass3Jours, meta: Pass3JoursMeta as KitMeta },
  { Component: StoryVibes, meta: StoryVibesMeta as KitMeta },
  { Component: BilletJourJ, meta: BilletJourJMeta as KitMeta },
  { Component: BilletVipCamp, meta: BilletVipCampMeta as KitMeta },
  { Component: CollageArtists, meta: CollageArtistsMeta as KitMeta },
  { Component: AfficheSunset, meta: AfficheSunsetMeta as KitMeta },
  { Component: WristbandDigital, meta: WristbandDigitalMeta as KitMeta },
  { Component: MapZone, meta: MapZoneMeta as KitMeta },
  { Component: EditorialEdition, meta: EditorialEditionMeta as KitMeta },
  { Component: RideauRouge, meta: RideauRougeMeta as KitMeta },
  { Component: InvitationPremiere, meta: InvitationPremiereMeta as KitMeta },
  { Component: StoryCoulisses, meta: StoryCoulissesMeta as KitMeta },
  { Component: BilletOrchestre, meta: BilletOrchestreMeta as KitMeta },
  { Component: BilletPremium, meta: BilletPremiumMeta as KitMeta },
  { Component: AfficheArtDeco, meta: AfficheArtDecoMeta as KitMeta },
  { Component: PassMaillon, meta: PassMaillonMeta as KitMeta },
  { Component: SplitActeI, meta: SplitActeIMeta as KitMeta },
  { Component: SpotlightCircle, meta: SpotlightCircleMeta as KitMeta },
  { Component: AfficheTournee, meta: AfficheTourneeMeta as KitMeta },
];
