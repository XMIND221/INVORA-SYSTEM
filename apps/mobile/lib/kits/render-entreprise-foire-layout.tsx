import type { ComponentType, ReactElement } from 'react';
import { View } from 'react-native';
import { KitLayoutProvider } from './kit-tune-context';
import type { InvoraKitProps } from './meta';
import type { StudioTune } from '@/lib/studio/studio-tune';
import { STUDIO_TUNE_DEFAULT } from '@/lib/studio/studio-tune';

import EntAnnualReport from './entreprise/annual_report_cover/KitTemplate';
import EntBilletConvention from './entreprise/billet_convention/KitTemplate';
import EntBrandBlock from './entreprise/brand_block/KitTemplate';
import EntCorporateSummit from './entreprise/corporate_summit/KitTemplate';
import EntExpoBooth from './entreprise/expo_booth/KitTemplate';
import EntInvitationAllHands from './entreprise/invitation_all_hands/KitTemplate';
import EntPassCollab from './entreprise/pass_collaborateur/KitTemplate';
import EntSplitCeo from './entreprise/split_ceo_letter/KitTemplate';
import EntStoryCulture from './entreprise/story_culture/KitTemplate';
import EntTeamOffsite from './entreprise/team_offsite/KitTemplate';

import FoirAfficheColorBlock from './foire/affiche_color_block/KitTemplate';
import FoirArtisanat from './foire/artisanat_local/KitTemplate';
import FoirBandeau from './foire/bandeau_kermesse/KitTemplate';
import FoirGrande from './foire/grande_foire/KitTemplate';
import FoirInvitation from './foire/invitation_communaute/KitTemplate';
import FoirMedaillon from './foire/medaillon_famille/KitTemplate';
import FoirPass from './foire/pass_exposant/KitTemplate';
import FoirPosterVintage from './foire/poster_vintage_fair/KitTemplate';
import FoirSplit from './foire/split_programme/KitTemplate';
import FoirStory from './foire/story_ambiance/KitTemplate';

const TEMPLATE_COMPONENTS: Record<string, ComponentType<InvoraKitProps>> = {
  'editorial-cover': EntAnnualReport,
  'ticket-strip-stub': EntBilletConvention,
  'brand-color-block': EntBrandBlock,
  'cinema-top-block-bottom': EntCorporateSummit,
  'postcard-frame': EntExpoBooth,
  'swiss-grid-split': EntInvitationAllHands,
  'pass-medallion': EntPassCollab,
  'magazine-split-letter': EntSplitCeo,
  'story-overlay-bars': EntStoryCulture,
  'full-bleed-overlay-bottom': EntTeamOffsite,
  'color-block-top': FoirAfficheColorBlock,
  'craft-zellige-frame': FoirArtisanat,
  'horizontal-strips-vertical': FoirBandeau,
  'fair-bottom-block': FoirGrande,
  'oval-medallion': FoirInvitation,
  'circle-center': FoirMedaillon,
  'diptych-pass': FoirPass,
  'magazine-spine-vertical': FoirPosterVintage,
  'split-program-bottom': FoirSplit,
  'story-gradient': FoirStory,
};

function designBase(width: number, height: number): { w: number; h: number } {
  if (height <= 520) return { w: 1200, h: 500 };
  if (height <= 680) return { w: 1032, h: 650 };
  if (height <= 1500) return { w: 1080, h: 1440 };
  return { w: 1080, h: 1920 };
}

export function renderEntrepriseFoireLayout(
  templateId: string,
  props: InvoraKitProps,
  width: number,
  height: number,
  tune: StudioTune = STUDIO_TUNE_DEFAULT,
): ReactElement | null {
  const Component = TEMPLATE_COMPONENTS[templateId];
  if (!Component) return null;

  const base = designBase(width, height);
  const scale = Math.min(width / base.w, height / base.h);

  return (
    <View style={{ width, height, overflow: 'hidden', backgroundColor: props.palette.surface }}>
      <View
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: base.w,
          height: base.h,
          transform: [{ scale }],
          transformOrigin: 'top left',
        }}
      >
        <KitLayoutProvider tune={tune} sx={1} sy={1}>
          <Component {...props} />
        </KitLayoutProvider>
      </View>
    </View>
  );
}
