import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const base = path.join(__dirname, '..', 'lib', 'kits');

const MOOD_MAP = {
  botanique: 'intimate',
  douceur: 'intimate',
  sacré: 'cultural',
  editorial: 'modern',
  dramatic: 'elegant',
  warm: 'intimate',
  bohème: 'intimate',
  luminous: 'modern',
  intense: 'modern',
  famille: 'intimate',
  communauté: 'cultural',
  héritage: 'cultural',
  intemporel: 'elegant',
  'afro-luxe': 'cultural',
  credible: 'elegant',
  international: 'modern',
  tech: 'modern',
  minimal: 'modern',
  swiss: 'modern',
  natural: 'intimate',
};

const VALID = new Set(['elegant', 'festive', 'cultural', 'modern', 'intimate']);

function normalizeMood(moods) {
  const out = [];
  for (const m of moods) {
    const mapped = MOOD_MAP[m] ?? (VALID.has(m) ? m : 'elegant');
    if (!out.includes(mapped)) out.push(mapped);
  }
  return out.length ? out : ['elegant'];
}

const order = {
  mariage: [
    'voute_des_promesses',
    'memoire_des_lignages',
    'serment_editorial',
    'canopee_nuptiale',
    'minuit_souverain',
    'couronnement_kente',
    'crepuscule_boheme',
    'cristal_de_reception',
    'coucher_d_union',
    'affiche_cinema_nuptial',
  ],
  bapteme: [
    'halo_angelique',
    'palme_benediction',
    'berceau_de_lumiere',
    'grace_kente',
    'chapelle_de_pierre',
    'vitrail_sacre',
    'cercle_familial',
    'parchemin_de_naissance',
    'story_communaute',
    'pass_famille',
  ],
  anniversaire: [
    'milestone_or',
    'neon_festif',
    'polaroid_souvenirs',
    'garden_brunch',
    'disco_sphere',
    'afro_celebration',
    'vintage_vinyl',
    'surprise_reveal',
    'ticket_moment',
    'editorial_age',
  ],
  ceremonie_religieuse: [
    'sanctuaire_lumiere',
    'parchemin_foi',
    'procession_sacree',
    'chapelle_minimal',
    'esprit_kente',
    'veillee_priere',
    'fete_patronale',
    'cathedrale',
    'communaute_ensemble',
    'meditation',
  ],
  conference: [
    'keynote_stage',
    'speaker_card',
    'agenda_minimal',
    'innovation_lab',
    'summit_corporate',
    'badge_acces',
    'thought_leader',
    'panel_discussion',
    'tech_future',
    'forum_academique',
  ],
  seminaire: [
    'retraite_calme',
    'workshop_focus',
    'executive_board',
    'parcours_learning',
    'story_cohorte',
    'billet_session',
    'cercle_mentor',
    'strategy_offsite',
    'certification',
    'semaine_intensive',
  ],
  evenement_culturel: [
    'patrimoine_journee',
    'festival_diaspora',
    'nuit_musee',
    'salon_litteraire',
    'marche_artisan',
    'story_danse',
    'billet_culture',
    'pass_multi_sites',
    'slam_poetry',
    'affiche_retrospective',
  ],
  sport: [
    'stade_hero',
    'affiche_derby',
    'story_match_day',
    'affiche_marathon',
    'billet_tribune',
    'billet_fan_zone',
    'digital_season_ticket',
    'pass_saison',
    'billet_vip_lodge',
    'ticket_final',
  ],
  festival: [
    'lineup_monument',
    'affiche_sunset',
    'collage_artists',
    'editorial_edition',
    'story_vibes',
    'map_zone',
    'pass_3_jours',
    'billet_jour_j',
    'billet_vip_camp',
    'wristband_digital',
  ],
  spectacle: [
    'rideau_rouge',
    'affiche_art_deco',
    'affiche_tournee',
    'split_acte_i',
    'invitation_premiere',
    'spotlight_circle',
    'story_coulisses',
    'billet_orchestre',
    'billet_premium',
    'pass_maillon',
  ],
  entreprise: [
    'corporate_summit',
    'team_offsite',
    'invitation_all_hands',
    'pass_collaborateur',
    'story_culture',
    'billet_convention',
    'annual_report_cover',
    'brand_block',
    'split_ceo_letter',
    'expo_booth',
  ],
  foire: [
    'grande_foire',
    'invitation_communaute',
    'story_ambiance',
    'pass_exposant',
    'bandeau_kermesse',
    'artisanat_local',
    'split_programme',
    'affiche_color_block',
    'medaillon_famille',
    'poster_vintage_fair',
  ],
};

const all = [];
for (const [cat, names] of Object.entries(order)) {
  for (const name of names) {
    const raw = JSON.parse(
      fs.readFileSync(path.join(base, cat, name, 'kit.meta.json'), 'utf8'),
    );
    all.push({
      ...raw,
      categorySlug: cat,
      mood: normalizeMood(raw.mood ?? []),
    });
  }
}

const header = `import type { CreativeCategorySlug } from '@/lib/creative-categories';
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

export const INVORA_KIT_METAS: InvoraKitMeta[] = `;

fs.writeFileSync(
  path.join(base, 'meta.ts'),
  `${header}${JSON.stringify(all, null, 2)} as InvoraKitMeta[];\n`,
);
console.log(`Generated ${all.length} kit metas`);
