import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { MotherCardUniverse } from '@/lib/mother-card';
import type { StyleKit, StyleMood } from '@/lib/style-kits/types';
import type { SupportKind } from '@/lib/support-formats';
import {
  buildInvoraCatalog,
  cloneInvoraCatalog,
  type InvoraKitSpec,
} from '@/lib/style-kits/catalog/build-invora-catalog';

type S = InvoraKitSpec;

function K(
  name: string,
  label: string,
  kind: SupportKind,
  slot: number,
  palette: [string, string, string],
  mood: StyleMood[],
  brief: string,
): S {
  return { name, label, primarySupportKind: kind, slot, palette, mood, brief };
}

const MARIAGE: S[] = [
  K('voile_or', 'Voile d\'Or', 'affiche', 1, ['#D4AF37', '#1A1028', '#FDF6EC'], ['elegant', 'intimate'], 'Affiche verticale or · voile et photo monumentale'),
  K('heritage_invite', 'Carte Héritage', 'invitation', 3, ['#8B7355', '#2C1810', '#FAF7F2'], ['elegant', 'cultural'], 'Invitation pliée · cadre héritage et filigrane'),
  K('passeport_union', 'Passeport d\'Union', 'digital', 12, ['#C9A962', '#0F172A', '#F8FAFC'], ['modern', 'intimate'], 'Pass digital · tampons voyage et QR intégré'),
  K('jardin_voeux', 'Jardin des Vœux', 'affiche', 5, ['#6B8E6B', '#1E3A2F', '#F0FDF4'], ['intimate', 'elegant'], 'Affiche botanique · guirlande et typographie script'),
  K('noir_promesse', 'Noir & Promesse', 'invitation', 8, ['#E8E8E8', '#0A0A0A', '#FFFFFF'], ['modern', 'elegant'], 'Invitation minimal noir · hairline et serif contrasté'),
  K('kente_royal', 'Royauté Kente', 'affiche', 2, ['#C41E3A', '#FFD700', '#1A0F0A'], ['cultural', 'festive'], 'Affiche afro-luxe · bandes kente et photo hero'),
  K('boheme_story', 'Bohème Florale', 'story', 6, ['#E8B4B8', '#5C4033', '#FFF8F0'], ['intimate', 'festive'], 'Story verticale · guirlande sauvage et overlay doux'),
  K('cristal_palais', 'Cristal de Palais', 'invitation', 4, ['#B9F2FF', '#1E3A5F', '#F0F9FF'], ['elegant', 'modern'], 'Invitation cristal · reflets et typographie display'),
  K('sunset_digital', 'Coucher d\'Amour', 'digital', 10, ['#FF6B6B', '#4A1942', '#FFF5F5'], ['festive', 'intimate'], 'Pass sunset · dégradé chaud et compte à rebours'),
  K('couture_editorial', 'Couture Éditoriale', 'affiche', 15, ['#1A1A1A', '#FFFFFF', '#F5F5F5'], ['modern', 'elegant'], 'Affiche éditoriale · colonne typo et photo plein cadre'),
];

const BAPTEME: S[] = [
  K('lumiere_blanche', 'Lumière Blanche', 'invitation', 1, ['#FFFFFF', '#4A90D9', '#F0F9FF'], ['intimate', 'elegant'], 'Invitation douce · halo lumineux et croix discrète'),
  K('palme_saint', 'Palme & Saint', 'affiche', 3, ['#16A34A', '#14532D', '#F0FDF4'], ['cultural', 'intimate'], 'Affiche cérémonie · palme dorée et composition centrée'),
  K('berceau_doux', 'Berceau Doux', 'digital', 5, ['#FDF2F8', '#DB2777', '#831843'], ['intimate', 'festive'], 'Pass famille · pastels et photo bébé encadrée'),
  K('kente_grace', 'Grâce Kente', 'story', 2, ['#FFD700', '#8B4513', '#FFF8DC'], ['cultural', 'elegant'], 'Story communautaire · motifs kente et bénédiction'),
  K('chapelle_pierre', 'Chapelle de Pierre', 'invitation', 7, ['#78716C', '#292524', '#FAFAF9'], ['elegant', 'intimate'], 'Invitation pierre · texture chapelle et serif classique'),
];

const ANNIVERSAIRE: S[] = [
  K('neon_party', 'Néon Party', 'story', 6, ['#FF006E', '#8338EC', '#0A0A0A'], ['festive', 'modern'], 'Story néon · typographie bold et confettis'),
  K('gold_milestone', 'Milestone Or', 'affiche', 1, ['#FFD700', '#1A1028', '#FFF8E7'], ['elegant', 'festive'], 'Affiche anniversaire · chiffre monument et foil'),
  K('retro_polaroid', 'Rétro Polaroid', 'invitation', 5, ['#F97316', '#431407', '#FFFBEB'], ['festive', 'intimate'], 'Invitation polaroid · cadres empilés et date badge'),
  K('kids_wonder', 'Kids Wonder', 'digital', 8, ['#06B6D4', '#EC4899', '#FEFCE8'], ['festive', 'modern'], 'Pass enfant · couleurs pop et mascotte abstraite'),
  K('garden_brunch', 'Garden Brunch', 'invitation', 3, ['#84CC16', '#365314', '#F7FEE7'], ['intimate', 'festive'], 'Invitation jardin · fleurs et menu brunch'),
  K('disco_ball', 'Disco Ball', 'affiche', 10, ['#A855F7', '#0F0F0F', '#FAF5FF'], ['festive', 'modern'], 'Affiche disco · miroir sphérique et rayons'),
  K('elegant_soiree', 'Soirée Élégante', 'invitation', 4, ['#1E293B', '#CBD5E1', '#F8FAFC'], ['elegant', 'intimate'], 'Invitation chic · noir et argent minimal'),
  K('afro_celebration', 'Célébration Afro', 'story', 2, ['#DC2626', '#FBBF24', '#1C1917'], ['cultural', 'festive'], 'Story afrobeat · motifs wax et photo hero'),
  K('surprise_reveal', 'Surprise Reveal', 'digital', 12, ['#6366F1', '#312E81', '#EEF2FF'], ['modern', 'festive'], 'Pass surprise · compte à rebours et seal'),
  K('vintage_vinyl', 'Vintage Vinyl', 'affiche', 9, ['#78350F', '#FEF3C7', '#451A03'], ['cultural', 'festive'], 'Affiche vinyl · disque central et tracklist fun'),
];

const CEREMONIE_RELIGIEUSE: S[] = [
  K('sanctuaire_lumiere', 'Sanctuaire Lumière', 'affiche', 1, ['#F59E0B', '#1C1917', '#FFFBEB'], ['elegant', 'cultural'], 'Affiche sacrée · rayons vitrail et titre centré'),
  K('parchemin_foi', 'Parchemin de Foi', 'invitation', 3, ['#D6D3D1', '#44403C', '#FAFAF9'], ['cultural', 'intimate'], 'Invitation parchemin · texture ancienne et calligraphie'),
  K('communaute_ensemble', 'Communauté Ensemble', 'digital', 5, ['#0EA5E9', '#0C4A6E', '#F0F9FF'], ['cultural', 'modern'], 'Pass communauté · QR et programme intégré'),
  K('procession_sacree', 'Procession Sacrée', 'story', 2, ['#7C3AED', '#4C1D95', '#F5F3FF'], ['cultural', 'elegant'], 'Story procession · bandeau vertical et encens visuel'),
  K('chapelle_minimal', 'Chapelle Minimal', 'invitation', 8, ['#FFFFFF', '#18181B', '#FAFAFA'], ['modern', 'intimate'], 'Invitation épurée · croix hairline et espace blanc'),
  K('kente_spirit', 'Esprit Kente', 'affiche', 4, ['#B45309', '#FFD700', '#292524'], ['cultural', 'festive'], 'Affiche kente · bandes sacrées et photo communauté'),
  K('veillee_priere', 'Veillée Prière', 'digital', 7, ['#1E3A8A', '#DBEAFE', '#EFF6FF'], ['intimate', 'elegant'], 'Pass veillée · bleu nuit et bougie symbolique'),
  K('fete_patron', 'Fête Patronale', 'affiche', 6, ['#DC2626', '#FEF2F2', '#7F1D1D'], ['festive', 'cultural'], 'Affiche patronale · bannière et date solennelle'),
  K('meditation_story', 'Méditation', 'story', 11, ['#6B7280', '#111827', '#F9FAFB'], ['intimate', 'elegant'], 'Story méditative · dégradé doux et verset'),
  K('cathedrale_grand', 'Cathédrale', 'invitation', 15, ['#92400E', '#FEF3C7', '#451A03'], ['elegant', 'cultural'], 'Invitation cathédrale · ogive et ornements pierre'),
];

const PRESTIGE_PRIVE: S[] = [
  K('black_tie', 'Black Tie', 'invitation', 1, ['#000000', '#D4AF37', '#FFFFFF'], ['elegant', 'modern'], 'Invitation black tie · or sur noir absolu'),
  K('crystal_gala', 'Crystal Gala', 'affiche', 4, ['#E0F2FE', '#0C4A6E', '#FFFFFF'], ['elegant', 'festive'], 'Affiche cristal · reflets et typographie display'),
  K('private_club', 'Private Club', 'digital', 12, ['#78350F', '#FEF3C7', '#1C1917'], ['intimate', 'elegant'], 'Pass club · seal embossé et accès VIP'),
  K('champagne_table', 'Table Champagne', 'invitation', 3, ['#FDE68A', '#92400E', '#FFFBEB'], ['festive', 'intimate'], 'Invitation dîner · flûtes et plan de table'),
  K('velvet_night', 'Velours Nocturne', 'story', 6, ['#581C87', '#F3E8FF', '#0F0F0F'], ['elegant', 'modern'], 'Story velours · pourpre profond et lumière spot'),
  K('rooftop_cocktail', 'Rooftop Cocktail', 'digital', 10, ['#F97316', '#1E293B', '#FFF7ED'], ['modern', 'festive'], 'Pass cocktail · skyline et heure dorée'),
  K('heritage_manor', 'Manoir Héritage', 'affiche', 7, ['#44403C', '#D6D3D1', '#FAFAF9'], ['elegant', 'cultural'], 'Affiche manoir · pierre et heraldique discrète'),
  K('diamond_soiree', 'Soirée Diamant', 'invitation', 15, ['#0891B2', '#FFFFFF', '#ECFEFF'], ['elegant', 'festive'], 'Invitation diamant · facette géométrique'),
  K('exclusive_seal', 'Sceau Exclusif', 'digital', 8, ['#1A1A1A', '#C9A962', '#F5F5F5'], ['modern', 'elegant'], 'Pass exclusif · wax seal digital'),
  K('grand_salon', 'Grand Salon', 'affiche', 2, ['#B45309', '#FFFBEB', '#292524'], ['cultural', 'elegant'], 'Affiche salon · dorures afro-européennes'),
];

const CONFERENCE: S[] = [
  K('keynote_stage', 'Keynote Stage', 'affiche', 1, ['#3B82F6', '#0F172A', '#EFF6FF'], ['modern', 'elegant'], 'Affiche keynote · scène et titre bold'),
  K('speaker_card', 'Speaker Card', 'digital', 12, ['#6366F1', '#312E81', '#EEF2FF'], ['modern', 'cultural'], 'Pass speaker · badge pro et QR session'),
  K('agenda_minimal', 'Agenda Minimal', 'invitation', 8, ['#18181B', '#FAFAFA', '#FFFFFF'], ['modern', 'elegant'], 'Invitation agenda · grille horaire épurée'),
  K('innovation_lab', 'Innovation Lab', 'story', 6, ['#06B6D4', '#164E63', '#ECFEFF'], ['modern', 'festive'], 'Story lab · grid néon et data viz'),
  K('corporate_summit', 'Summit Corporate', 'affiche', 3, ['#0EA5E9', '#1E293B', '#F0F9FF'], ['elegant', 'modern'], 'Affiche summit · logo zone et photo venue'),
  K('ticket_badge', 'Badge Conférence', 'billet', 10, ['#2563EB', '#FFFFFF', '#DBEAFE'], ['modern', 'cultural'], 'Billet badge · accès zones et code-barres'),
  K('thought_leader', 'Thought Leader', 'digital', 5, ['#7C3AED', '#4C1D95', '#F5F3FF'], ['elegant', 'modern'], 'Pass VIP · portrait speaker et track'),
  K('panel_discussion', 'Panel Discussion', 'invitation', 4, ['#64748B', '#0F172A', '#F8FAFC'], ['modern', 'intimate'], 'Invitation panel · avatars speakers'),
  K('tech_future', 'Tech Future', 'story', 15, ['#22D3EE', '#0A0A0A', '#083344'], ['modern', 'festive'], 'Story futuriste · terminal et glitch subtil'),
  K('academic_forum', 'Forum Académique', 'affiche', 7, ['#15803D', '#14532D', '#F0FDF4'], ['cultural', 'elegant'], 'Affiche académique · serif et blason discret'),
];

const SEMINAIRE: S[] = [
  K('retreat_calm', 'Retraite Calme', 'invitation', 1, ['#A7F3D0', '#064E3B', '#ECFDF5'], ['intimate', 'elegant'], 'Invitation retraite · nature et programme zen'),
  K('workshop_focus', 'Workshop Focus', 'digital', 12, ['#F59E0B', '#78350F', '#FFFBEB'], ['modern', 'cultural'], 'Pass atelier · modules et QR ressources'),
  K('executive_board', 'Executive Board', 'invitation', 3, ['#1E293B', '#94A3B8', '#F8FAFC'], ['elegant', 'modern'], 'Invitation board · table exécutive minimal'),
  K('learning_path', 'Parcours Learning', 'affiche', 5, ['#8B5CF6', '#4C1D95', '#F5F3FF'], ['modern', 'festive'], 'Affiche parcours · timeline modules'),
  K('cohort_bond', 'Cohorte', 'story', 6, ['#EC4899', '#831843', '#FDF2F8'], ['festive', 'intimate'], 'Story cohorte · photo groupe et hashtags'),
  K('seminar_ticket', 'Place Séminaire', 'billet', 10, ['#0D9488', '#FFFFFF', '#CCFBF1'], ['modern', 'cultural'], 'Billet séminaire · session et salle'),
  K('mentor_circle', 'Cercle Mentor', 'digital', 8, ['#6366F1', '#1E1B4B', '#EEF2FF'], ['intimate', 'elegant'], 'Pass mentor · accès cercle fermé'),
  K('strategy_offsite', 'Strategy Offsite', 'affiche', 4, ['#0369A1', '#0C4A6E', '#E0F2FE'], ['modern', 'elegant'], 'Affiche offsite · lieu premium et dates'),
  K('skills_cert', 'Certification', 'digital', 15, ['#16A34A', '#14532D', '#F0FDF4'], ['cultural', 'modern'], 'Pass certif · badge compétence'),
  K('intensive_week', 'Semaine Intensive', 'invitation', 7, ['#DC2626', '#7F1D1D', '#FEF2F2'], ['festive', 'modern'], 'Invitation intensive · calendrier dense'),
];

const FORMATION: S[] = [
  K('classroom_welcome', 'Bienvenue Classe', 'invitation', 1, ['#16A34A', '#14532D', '#F0FDF4'], ['modern', 'intimate'], 'Invitation formation · plan de cours'),
  K('skill_badge', 'Badge Compétence', 'digital', 12, ['#2563EB', '#1E3A8A', '#DBEAFE'], ['modern', 'cultural'], 'Pass apprenant · progression et QR'),
  K('master_teacher', 'Maître Formateur', 'affiche', 3, ['#92400E', '#FEF3C7', '#451A03'], ['elegant', 'cultural'], 'Affiche formation · portrait formateur'),
  K('lab_practice', 'Labo Pratique', 'story', 6, ['#0891B2', '#164E63', '#CFFAFE'], ['festive', 'modern'], 'Story labo · étapes hands-on'),
  K('diploma_path', 'Parcours Diplôme', 'billet', 10, ['#7C3AED', '#FFFFFF', '#EDE9FE'], ['elegant', 'modern'], 'Billet parcours · niveaux et accès'),
];

const NETWORKING: S[] = [
  K('connect_nodes', 'Connect Nodes', 'digital', 12, ['#8B5CF6', '#1E1B4B', '#EDE9FE'], ['modern', 'festive'], 'Pass networking · graphe connexions'),
  K('mixer_card', 'Carte Mixer', 'invitation', 1, ['#0EA5E9', '#0C4A6E', '#E0F2FE'], ['modern', 'intimate'], 'Invitation mixer · icebreakers'),
  K('founders_circle', 'Founders Circle', 'affiche', 3, ['#18181B', '#D4AF37', '#FAFAFA'], ['elegant', 'modern'], 'Affiche founders · exclusivité et pitch'),
  K('speed_meet', 'Speed Meet', 'story', 6, ['#F97316', '#431407', '#FFF7ED'], ['festive', 'modern'], 'Story speed · timer et slots'),
  K('pro_linkedin', 'Pro Link', 'digital', 8, ['#0077B5', '#FFFFFF', '#E8F4FC'], ['modern', 'cultural'], 'Pass pro · profil scan et match'),
];

const LANCEMENT: S[] = [
  K('reveal_countdown', 'Reveal Countdown', 'story', 6, ['#000000', '#FF006E', '#FFFFFF'], ['modern', 'festive'], 'Story reveal · countdown produit'),
  K('product_hero', 'Product Hero', 'affiche', 1, ['#6366F1', '#312E81', '#EEF2FF'], ['modern', 'elegant'], 'Affiche lancement · produit hero 3D flat'),
  K('press_pass', 'Pass Presse', 'digital', 12, ['#1E293B', '#F8FAFC', '#94A3B8'], ['modern', 'cultural'], 'Pass presse · accès backstage'),
  K('launch_invite', 'Invitation Launch', 'invitation', 3, ['#EC4899', '#831843', '#FDF2F8'], ['festive', 'modern'], 'Invitation launch · teaser et dress code'),
  K('stage_unveil', 'Scène Unveil', 'billet', 10, ['#E11D48', '#0A0A0A', '#FFF1F2'], ['festive', 'modern'], 'Billet unveil · place assise reveal'),
];

const ENTREPRISE: S[] = [
  K('brand_summit', 'Brand Summit', 'affiche', 1, ['#0EA5E9', '#1E293B', '#F0F9FF'], ['modern', 'elegant'], 'Affiche corporate · logo zone large'),
  K('employee_pass', 'Pass Collaborateur', 'digital', 12, ['#64748B', '#0F172A', '#F8FAFC'], ['modern', 'cultural'], 'Pass interne · QR accès bâtiment'),
  K('annual_gala_corp', 'Gala Corporate', 'invitation', 3, ['#1E293B', '#CBD5E1', '#FFFFFF'], ['elegant', 'festive'], 'Invitation gala · dress code corporate'),
  K('town_hall', 'Town Hall', 'story', 6, ['#3B82F6', '#1E3A8A', '#DBEAFE'], ['modern', 'intimate'], 'Story town hall · CEO message frame'),
  K('team_offsite', 'Team Offsite', 'invitation', 5, ['#22C55E', '#14532D', '#F0FDF4'], ['festive', 'intimate'], 'Invitation offsite · activités team'),
  K('convention_badge', 'Badge Convention', 'billet', 10, ['#0369A1', '#FFFFFF', '#E0F2FE'], ['modern', 'cultural'], 'Billet convention · zones expo'),
  K('innovation_day', 'Innovation Day', 'affiche', 8, ['#A855F7', '#581C87', '#FAF5FF'], ['modern', 'festive'], 'Affiche innovation · idées et labs'),
  K('partner_dinner', 'Dîner Partenaires', 'invitation', 4, ['#78350F', '#FEF3C7', '#1C1917'], ['elegant', 'intimate'], 'Invitation partenaires · table ronde'),
  K('csr_impact', 'Impact CSR', 'digital', 15, ['#16A34A', '#052E16', '#DCFCE7'], ['cultural', 'modern'], 'Pass impact · metrics RSE'),
  K('quarterly_results', 'Résultats Trim.', 'affiche', 7, ['#18181B', '#FAFAFA', '#737373'], ['modern', 'elegant'], 'Affiche résultats · data viz épurée'),
];

const EXPOSITION: S[] = [
  K('vernissage_night', 'Vernissage', 'invitation', 1, ['#1C1917', '#D4AF37', '#FAFAF9'], ['elegant', 'cultural'], 'Invitation vernissage · œuvre teaser'),
  K('gallery_pass', 'Pass Galerie', 'digital', 12, ['#FFFFFF', '#18181B', '#F5F5F5'], ['modern', 'elegant'], 'Pass galerie · parcours QR rooms'),
  K('artist_poster', 'Poster Artiste', 'affiche', 3, ['#DC2626', '#FEF2F2', '#450A0A'], ['cultural', 'festive'], 'Affiche artiste · œuvre plein cadre'),
  K('exhibit_story', 'Exhibit Story', 'story', 6, ['#6366F1', '#312E81', '#EEF2FF'], ['modern', 'cultural'], 'Story expo · swipe œuvres'),
  K('curator_note', 'Note Curateur', 'invitation', 8, ['#78716C', '#292524', '#FAFAF9'], ['intimate', 'elegant'], 'Invitation curator · texte éditorial'),
  K('public_ticket', 'Entrée Exposition', 'billet', 10, ['#0D9488', '#FFFFFF', '#F0FDFA'], ['modern', 'cultural'], 'Billet public · créneau horaire'),
  K('white_cube', 'White Cube', 'affiche', 4, ['#FAFAFA', '#A3A3A3', '#171717'], ['modern', 'elegant'], 'Affiche white cube · espace minimal'),
  K('street_art', 'Street Art', 'story', 2, ['#F97316', '#0A0A0A', '#FFF7ED'], ['festive', 'cultural'], 'Story street · mur et spray texture'),
  K('biennale', 'Biennale', 'affiche', 15, ['#0891B2', '#164E63', '#ECFEFF'], ['elegant', 'modern'], 'Affiche biennale · édition et pays'),
  K('sculpture_hall', 'Hall Sculpture', 'digital', 5, ['#44403C', '#D6D3D1', '#FAFAF9'], ['cultural', 'intimate'], 'Pass hall · plan 3D simplifié'),
];

const CONCERT: S[] = [
  K('stage_poster', 'Stage Poster', 'affiche', 1, ['#E11D48', '#0A0A0A', '#FFF1F2'], ['festive', 'modern'], 'Affiche concert · artiste silhouette'),
  K('golden_ticket', 'Golden Ticket', 'billet', 10, ['#FFD700', '#1A1028', '#FFFBEB'], ['festive', 'elegant'], 'Billet or · numéro de place'),
  K('vip_backstage', 'VIP Backstage', 'digital', 12, ['#7C3AED', '#0F0F0F', '#F5F3FF'], ['modern', 'festive'], 'Pass backstage · accès VIP'),
  K('festival_teaser', 'Teaser Live', 'story', 6, ['#FF006E', '#8338EC', '#0A0A0A'], ['festive', 'modern'], 'Story live · strobe et date'),
  K('acoustic_night', 'Acoustic Night', 'affiche', 5, ['#78350F', '#FEF3C7', '#292524'], ['intimate', 'cultural'], 'Affiche acoustic · bois et lumière chaude'),
  K('arena_show', 'Arena Show', 'affiche', 15, ['#06B6D4', '#164E63', '#083344'], ['festive', 'modern'], 'Affiche arena · scale monumental'),
  K('tour_dates', 'Tour Dates', 'digital', 8, ['#FFFFFF', '#DC2626', '#FEF2F2'], ['modern', 'festive'], 'Pass tournée · dates villes'),
  K('merch_drop', 'Merch Drop', 'story', 2, ['#22C55E', '#052E16', '#DCFCE7'], ['festive', 'modern'], 'Story merch · drop limité'),
  K('support_act', 'First Part', 'invitation', 3, ['#6366F1', '#312E81', '#EEF2FF'], ['modern', 'intimate'], 'Invitation first part · lineup'),
  K('live_stream', 'Live Stream', 'digital', 11, ['#EF4444', '#450A0A', '#FEE2E2'], ['modern', 'festive'], 'Pass stream · lien live intégré'),
];

const FESTIVAL: S[] = [
  K('lineup_hero', 'Line-up Hero', 'affiche', 1, ['#F59E0B', '#1E1B4B', '#FFFBEB'], ['festive', 'modern'], 'Affiche festival · lineup stacked'),
  K('pass_multi', 'Pass Multi-Jours', 'billet', 10, ['#8B5CF6', '#4C1D95', '#EDE9FE'], ['festive', 'cultural'], 'Pass 3 jours · wristband design'),
  K('camp_story', 'Camp Story', 'story', 6, ['#22C55E', '#14532D', '#DCFCE7'], ['festive', 'intimate'], 'Story camp · carte site'),
  K('afro_fest', 'Afro Fest', 'affiche', 2, ['#DC2626', '#FBBF24', '#1C1917'], ['cultural', 'festive'], 'Affiche afro · wax et diaspora'),
  K('aftermovie', 'Aftermovie', 'digital', 12, ['#EC4899', '#831843', '#FDF2F8'], ['modern', 'festive'], 'Pass digital · highlights et QR'),
];

const SPECTACLE: S[] = [
  K('theatre_poster', 'Théâtre', 'affiche', 1, ['#7F1D1D', '#FEF2F2', '#450A0A'], ['elegant', 'cultural'], 'Affiche théâtre · rideau et typ serif'),
  K('numbered_seat', 'Place Numérotée', 'billet', 10, ['#1E293B', '#FFFFFF', '#CBD5E1'], ['modern', 'elegant'], 'Billet numéroté · rang et siège'),
  K('premiere_night', 'Première', 'invitation', 3, ['#000000', '#D4AF37', '#FFFFFF'], ['elegant', 'festive'], 'Invitation première · tapis rouge'),
  K('circus_big', 'Grand Cirque', 'affiche', 6, ['#DC2626', '#FBBF24', '#1C1917'], ['festive', 'cultural'], 'Affiche cirque · tentes et étoiles'),
  K('ballet_grace', 'Ballet', 'invitation', 4, ['#FDF2F8', '#DB2777', '#831843'], ['elegant', 'intimate'], 'Invitation ballet · tutu silhouette'),
  K('comedy_club', 'Comedy Club', 'story', 6, ['#F97316', '#431407', '#FFF7ED'], ['festive', 'modern'], 'Story comedy · spotlight micro'),
  K('opera_night', 'Opéra', 'affiche', 15, ['#581C87', '#F3E8FF', '#0F0F0F'], ['elegant', 'cultural'], 'Affiche opéra · dorures et masque'),
  K('family_show', 'Spectacle Famille', 'digital', 12, ['#06B6D4', '#164E63', '#CFFAFE'], ['festive', 'intimate'], 'Pass famille · mascotte show'),
  K('magic_stage', 'Magie', 'story', 2, ['#6366F1', '#312E81', '#EEF2FF'], ['festive', 'modern'], 'Story magie · sparkles'),
  K('dance_battle', 'Dance Battle', 'affiche', 8, ['#FF006E', '#0A0A0A', '#FFF0F6'], ['festive', 'modern'], 'Affiche battle · typographie kinetic'),
];

const SPORT: S[] = [
  K('stadium_poster', 'Stade', 'affiche', 1, ['#22C55E', '#052E16', '#DCFCE7'], ['festive', 'modern'], 'Affiche stade · pelouse et tribunes'),
  K('match_ticket', 'Billet Match', 'billet', 10, ['#2563EB', '#FFFFFF', '#DBEAFE'], ['modern', 'cultural'], 'Billet match · tribune et rang'),
  K('fan_pass', 'Pass Supporter', 'digital', 12, ['#EF4444', '#450A0A', '#FEE2E2'], ['festive', 'modern'], 'Pass fan · chants et stats'),
  K('tournament_bracket', 'Tableau', 'affiche', 5, ['#F59E0B', '#78350F', '#FFFBEB'], ['festive', 'cultural'], 'Affiche tournoi · bracket visuel'),
  K('athlete_story', 'Athlète', 'story', 6, ['#0EA5E9', '#0C4A6E', '#E0F2FE'], ['modern', 'festive'], 'Story athlète · action freeze'),
];

const FOIRE: S[] = [
  K('fair_ground', 'Foire Ground', 'affiche', 1, ['#F59E0B', '#78350F', '#FFFBEB'], ['festive', 'cultural'], 'Affiche foire · manèges et drapeaux'),
  K('stand_pass', 'Pass Stand', 'digital', 12, ['#16A34A', '#14532D', '#F0FDF4'], ['modern', 'festive'], 'Pass exposant · plan stands'),
  K('family_day', 'Journée Famille', 'invitation', 3, ['#EC4899', '#831843', '#FDF2F8'], ['festive', 'intimate'], 'Invitation famille · activités kids'),
  K('local_artisan', 'Artisan Local', 'story', 6, ['#92400E', '#FEF3C7', '#451A03'], ['cultural', 'intimate'], 'Story artisan · savoir-faire'),
  K('community_fete', 'Fête Communautaire', 'invitation', 2, ['#DC2626', '#FBBF24', '#1C1917'], ['cultural', 'festive'], 'Invitation fête · kermesse'),
];

const SHOWCASE: S[] = [
  K('spotlight_artist', 'Spotlight', 'affiche', 1, ['#E11D48', '#0A0A0A', '#FFF1F2'], ['festive', 'modern'], 'Affiche showcase · artiste émergent'),
  K('discovery_pass', 'Pass Découverte', 'digital', 12, ['#8B5CF6', '#4C1D95', '#EDE9FE'], ['modern', 'festive'], 'Pass découverte · setlist'),
  K('industry_night', 'Industry Night', 'invitation', 3, ['#18181B', '#FAFAFA', '#737373'], ['modern', 'elegant'], 'Invitation industry · A&R'),
  K('open_mic', 'Open Mic', 'story', 6, ['#F97316', '#431407', '#FFF7ED'], ['festive', 'intimate'], 'Story open mic · micro vintage'),
  K('new_talent', 'New Talent', 'billet', 10, ['#06B6D4', '#164E63', '#CFFAFE'], ['modern', 'festive'], 'Billet talent · accès scène'),
];

const PROJECTION: S[] = [
  K('cinema_poster', 'Affiche Cinéma', 'affiche', 1, ['#0A0A0A', '#FFFFFF', '#737373'], ['modern', 'elegant'], 'Affiche cinéma · ratio film'),
  K('screening_pass', 'Pass Séance', 'billet', 10, ['#7C3AED', '#FFFFFF', '#EDE9FE'], ['modern', 'cultural'], 'Billet séance · salle et heure'),
  K('premiere_film', 'Avant-Première', 'invitation', 3, ['#D4AF37', '#1A1028', '#FDF6EC'], ['elegant', 'festive'], 'Invitation avant-première · red carpet'),
  K('director_cut', 'Director Cut', 'digital', 12, ['#1E293B', '#94A3B8', '#F8FAFC'], ['modern', 'intimate'], 'Pass director · notes exclusives'),
  K('film_story', 'Film Story', 'story', 6, ['#EF4444', '#450A0A', '#FEE2E2'], ['festive', 'modern'], 'Story film · frame 9:16'),
];

const SOIREE_PAYANTE: S[] = [
  K('club_night', 'Club Night', 'billet', 10, ['#FF006E', '#0A0A0A', '#FFF0F6'], ['festive', 'modern'], 'Billet club · dress code et DJ'),
  K('vip_table', 'Table VIP', 'digital', 12, ['#D4AF37', '#1A1028', '#FDF6EC'], ['elegant', 'festive'], 'Pass table · bouteille incluse'),
  K('neon_party_ticket', 'Néon Party', 'affiche', 6, ['#06B6D4', '#164E63', '#083344'], ['festive', 'modern'], 'Affiche néon · laser grid'),
  K('rooftop_soiree', 'Rooftop', 'story', 1, ['#F97316', '#431407', '#FFF7ED'], ['festive', 'intimate'], 'Story rooftop · skyline nuit'),
  K('latin_night', 'Latin Night', 'affiche', 2, ['#DC2626', '#FBBF24', '#1C1917'], ['cultural', 'festive'], 'Affiche latin · rythmes et danse'),
  K('white_party', 'White Party', 'invitation', 3, ['#FFFFFF', '#18181B', '#F5F5F5'], ['elegant', 'festive'], 'Invitation white · dress code blanc'),
  K('after_hours', 'After Hours', 'digital', 8, ['#6366F1', '#312E81', '#EEF2FF'], ['modern', 'festive'], 'Pass after · heure tardive'),
  K('theme_costume', 'Soirée Thème', 'affiche', 5, ['#A855F7', '#581C87', '#FAF5FF'], ['festive', 'modern'], 'Affiche thème · masque et décor'),
  K('guest_list_digital', 'Guest List', 'digital', 15, ['#18181B', '#22C55E', '#DCFCE7'], ['modern', 'intimate'], 'Pass guest list · QR door'),
  K('summer_terrace', 'Terrasse Été', 'story', 4, ['#FDE68A', '#92400E', '#FFFBEB'], ['festive', 'intimate'], 'Story terrasse · sunset drinks'),
];

const EVENEMENT_CULTUREL: S[] = [
  K('heritage_day', 'Journée Patrimoine', 'affiche', 1, ['#92400E', '#FEF3C7', '#451A03'], ['cultural', 'elegant'], 'Affiche patrimoine · monuments'),
  K('festival_culture', 'Festival Culturel', 'affiche', 2, ['#DC2626', '#FBBF24', '#1C1917'], ['cultural', 'festive'], 'Affiche festival · diaspora'),
  K('museum_night', 'Nuit Musée', 'invitation', 3, ['#1E293B', '#CBD5E1', '#F8FAFC'], ['elegant', 'intimate'], 'Invitation nuit · parcours nocturne'),
  K('literature_salon', 'Salon Littéraire', 'invitation', 8, ['#78716C', '#292524', '#FAFAF9'], ['intimate', 'cultural'], 'Invitation salon · auteurs'),
  K('dance_tradition', 'Danse Tradition', 'story', 6, ['#B45309', '#FFFBEB', '#292524'], ['cultural', 'festive'], 'Story danse · costumes'),
  K('public_pass', 'Pass Culture', 'billet', 10, ['#0D9488', '#FFFFFF', '#CCFBF1'], ['modern', 'cultural'], 'Billet public · accès multi-sites'),
  K('artisan_market', 'Marché Artisan', 'affiche', 5, ['#16A34A', '#14532D', '#F0FDF4'], ['cultural', 'intimate'], 'Affiche marché · stands craft'),
  K('poetry_slam', 'Poésie Slam', 'digital', 12, ['#6366F1', '#312E81', '#EEF2FF'], ['modern', 'cultural'], 'Pass slam · lineup poètes'),
  K('film_culture', 'Ciné Culture', 'affiche', 15, ['#0891B2', '#164E63', '#ECFEFF'], ['cultural', 'modern'], 'Affiche ciné culture · rétrospective'),
  K('community_story', 'Communauté', 'story', 4, ['#EC4899', '#831843', '#FDF2F8'], ['intimate', 'cultural'], 'Story communauté · témoignages'),
];

const CATALOG_SPECS: Partial<Record<CreativeCategorySlug, S[]>> = {
  mariage: MARIAGE,
  bapteme: BAPTEME,
  anniversaire: ANNIVERSAIRE,
  ceremonie_religieuse: CEREMONIE_RELIGIEUSE,
  conference: CONFERENCE,
  seminaire: SEMINAIRE,
  formation: FORMATION,
  networking: NETWORKING,
  lancement: LANCEMENT,
  entreprise: ENTREPRISE,
  exposition: EXPOSITION,
  concert: CONCERT,
  festival: FESTIVAL,
  spectacle: SPECTACLE,
  sport: SPORT,
  foire: FOIRE,
  showcase: SHOWCASE,
  projection: PROJECTION,
  soiree_payante: SOIREE_PAYANTE,
  evenement_culturel: EVENEMENT_CULTUREL,
};

export const PRESTIGE_PRIVE_SLUGS = [
  'gala_prive',
  'diner_prive',
  'cocktail_prive',
  'gala',
] as const satisfies readonly CreativeCategorySlug[];

export const SHARED_UNIVERSE_SLUGS: CreativeCategorySlug[] = [
  'conference',
  'formation',
  'networking',
  'gala',
  'lancement',
  'entreprise',
  'exposition',
];

let prestigeTemplate: StyleKit[] | null = null;

function prestigeKits(): StyleKit[] {
  if (!prestigeTemplate) {
    prestigeTemplate = buildInvoraCatalog('gala_prive', PRESTIGE_PRIVE);
  }
  return prestigeTemplate;
}

function tweakUniverseLabel(kit: StyleKit, universe?: MotherCardUniverse): StyleKit {
  if (!universe || !SHARED_UNIVERSE_SLUGS.includes(kit.categorySlug)) return kit;
  const suffix = universe === 'vendre' ? ' · Billetterie' : ' · Invitation';
  if (kit.label.includes(suffix.trim())) return kit;
  return { ...kit, label: `${kit.label}${suffix}` };
}

export function invoraKitsForCategory(
  slug: CreativeCategorySlug,
  universe?: MotherCardUniverse,
): StyleKit[] {
  if ((PRESTIGE_PRIVE_SLUGS as readonly string[]).includes(slug)) {
    return cloneInvoraCatalog(slug, prestigeKits()).map((k) => tweakUniverseLabel(k, universe));
  }

  const specs = CATALOG_SPECS[slug];
  if (!specs?.length) return [];

  return buildInvoraCatalog(slug, specs).map((k) => tweakUniverseLabel(k, universe));
}

export function invoraCatalogSlugs(): CreativeCategorySlug[] {
  const base = Object.keys(CATALOG_SPECS) as CreativeCategorySlug[];
  return [...new Set([...base, ...PRESTIGE_PRIVE_SLUGS])];
}
