// INVORA — Ambiances Studio par famille macro
// 5 familles macro × 10 ambiances = 50 ambiances universelles.
// Chaque ambiance recolore 5 rôles de palette + applique une texture overlay.

export type Palette = {
  primary: string // cadres, séparateurs, accents structurels
  accent: string // ampersand, détails, highlights
  surface: string // fond carte (laisse respirer la photo)
  text: string // meta date / lieu / corps
  ink: string // titres principaux (contraste max vs surface)
}

export type ContrastMode = "light" | "dark" | "mixed"

export type Ambiance = {
  id: string
  familyId: string
  label: string // FR court, max 14 caractères
  subtitle: string
  swatch: [string, string, string]
  textureId: string
  textureKind: string
  textureOpacity: number
  mood: string[]
  brief: string
  contrastMode: ContrastMode
  universal: true
  palette: Palette
}

export type Family = {
  id: string
  label: string
  tone: string
  sampleTitle: string
  sampleAmp?: string // séparateur de titre (ex. & pour mariage)
  sampleMeta: string
  subcats: string[]
  ambiances: Ambiance[]
}

const A = (
  familyId: string,
  id: string,
  label: string,
  subtitle: string,
  textureId: string,
  textureKind: string,
  textureOpacity: number,
  contrastMode: ContrastMode,
  mood: string[],
  palette: Palette,
  brief: string,
): Ambiance => ({
  id,
  familyId,
  label,
  subtitle,
  swatch: [palette.primary, palette.accent, palette.surface],
  textureId,
  textureKind,
  textureOpacity,
  mood,
  brief,
  contrastMode,
  universal: true,
  palette,
})

export const FAMILIES: Family[] = [
  {
    id: "famille_ceremonies",
    label: "Famille & Célébrations",
    tone: "Chaleur, émotion, raffinement, communauté, sacré ou festif",
    sampleTitle: "Marie & Jean",
    sampleAmp: "&",
    sampleMeta: "12 Juin 2026 · Domaine des Roses",
    subcats: [
      "mariage",
      "bapteme",
      "anniversaire",
      "ceremonie_religieuse",
      "diner_prive",
      "cocktail_prive",
      "gala_prive",
    ],
    ambiances: [
      A("famille_ceremonies", "gold_foil", "Feuille pourpre", "Luxe lumineux", "gold_foil", "grain", 0.72, "light",
        ["luxury", "warm", "editorial"],
        { primary: "#654BA2", accent: "#856CBE", surface: "#FFF8EB", text: "#7A6A44", ink: "#2E2410" },
        "Feuille pourpre subtile — mariage, baptême, anniversaire, cérémonie, galas privés."),
      A("famille_ceremonies", "ivory_veil", "Ivoire lin", "Douceur naturelle", "ivory_linen", "weave", 0.55, "light",
        ["natural", "soft", "elegant"],
        { primary: "#C9BBA0", accent: "#A88F63", surface: "#FBF7EF", text: "#6E6452", ink: "#33302A" },
        "Lin ivoire texturé — dîners privés, baptêmes, cocktails raffinés."),
      A("famille_ceremonies", "petal_soft", "Rose jardin", "Romance florale", "petal_soft", "bokeh", 0.5, "light",
        ["romantic", "fresh", "soft"],
        { primary: "#D98AA0", accent: "#E8A9B8", surface: "#FFF2F4", text: "#8A5A66", ink: "#3D2329" },
        "Pétales doux — mariages champêtres, fiançailles, anniversaires tendres."),
      A("famille_ceremonies", "marble_vein", "Marbre", "Élégance pure", "marble_vein", "vein", 0.45, "light",
        ["pure", "luxury", "timeless"],
        { primary: "#9AA0A6", accent: "#9589B1", surface: "#F6F5F3", text: "#5C5E62", ink: "#23262A" },
        "Veine de marbre — cérémonies religieuses, galas, dîners d'exception."),
      A("famille_ceremonies", "kente_fete", "Kente fête", "Héritage vivant", "kente_weave", "weave", 0.68, "mixed",
        ["heritage", "festive", "rich"],
        { primary: "#1F7A4D", accent: "#6C4DB5", surface: "#FBEFD6", text: "#5A4A22", ink: "#241608" },
        "Tissage kente discret — mariages, cérémonies communautaires, fêtes."),
      A("famille_ceremonies", "champagne", "Champagne", "Éclat éditorial", "champagne_grain", "grain", 0.6, "light",
        ["luxury", "festive", "editorial"],
        { primary: "#A89BC6", accent: "#C1B6DB", surface: "#FCF6EC", text: "#7C6A4E", ink: "#322A1C" },
        "Grain champagne — cocktails, galas, anniversaires pétillants."),
      A("famille_ceremonies", "velvet_night", "Velours nuit", "Soirée intime", "velvet_night", "grain", 0.65, "dark",
        ["intimate", "luxury", "moody"],
        { primary: "#7A1F3D", accent: "#7C63B7", surface: "#1A0E16", text: "#C9B6BD", ink: "#FBEEE4" },
        "Velours profond — dîners privés, galas du soir, cérémonies intimes."),
      A("famille_ceremonies", "copper_age", "Cuivre", "Patine chaude", "copper_patina", "smoke", 0.58, "mixed",
        ["warm", "heritage", "artisan"],
        { primary: "#9C5A33", accent: "#C8884E", surface: "#F3E7DA", text: "#6E4A33", ink: "#2C1A10" },
        "Patine cuivre — mariages bohèmes, anniversaires, cérémonies rustiques."),
      A("famille_ceremonies", "silk_blush", "Soie blush", "Tendresse soie", "silk_blush", "waves", 0.5, "light",
        ["soft", "romantic", "refined"],
        { primary: "#C98A8A", accent: "#D7A98C", surface: "#FBF1EC", text: "#84675C", ink: "#3A2A24" },
        "Soie blush — baptêmes, fiançailles, cocktails délicats."),
      A("famille_ceremonies", "sage_mist", "Brume sage", "Vert apaisé", "sage_mist", "smoke", 0.5, "light",
        ["calm", "natural", "fresh"],
        { primary: "#7E9479", accent: "#A9B89C", surface: "#F2F5EE", text: "#5A6655", ink: "#262E24" },
        "Brume sauge — mariages nature, cérémonies, dîners en plein air."),
    ],
  },
  {
    id: "business_pro",
    label: "Business & Professionnel",
    tone: "Crédibilité, clarté, innovation, confiance, prestige mesuré",
    sampleTitle: "SUMMIT 2026",
    sampleMeta: "18 Sept 2026 · Palais des Congrès",
    subcats: [
      "conference",
      "seminaire",
      "formation",
      "networking",
      "lancement",
      "entreprise",
      "exposition",
      "gala",
      "foire",
    ],
    ambiances: [
      A("business_pro", "corporate_clarity", "Clarté corpo", "Pro lumineux", "grid_subtle", "grid", 0.4, "light",
        ["clean", "trust", "modern"],
        { primary: "#2B5C8A", accent: "#3D7CB8", surface: "#FBFCFE", text: "#566678", ink: "#15202E" },
        "Grille claire — conférences, séminaires, formations, networking."),
      A("business_pro", "keynote_midnight", "Keynote nuit", "Scène sombre", "slate_noise", "grain", 0.55, "dark",
        ["premium", "focus", "modern"],
        { primary: "#3E6FA8", accent: "#5FA8E0", surface: "#0F141C", text: "#9FB0C4", ink: "#F4F8FC" },
        "Ardoise nuit — keynotes, lancements, galas d'entreprise."),
      A("business_pro", "modern_grid", "Grid moderne", "Structure nette", "innovation_mesh", "mesh", 0.45, "light",
        ["modern", "tech", "structured"],
        { primary: "#1F6E6E", accent: "#34A0A0", surface: "#F4FAFA", text: "#4E6666", ink: "#13302F" },
        "Maillage moderne — expositions, networking, lancements produit."),
      A("business_pro", "blue_trust", "Bleu confiance", "Sérénité pro", "blue_gradient", "waves", 0.42, "light",
        ["trust", "calm", "corporate"],
        { primary: "#234E9C", accent: "#4A78C8", surface: "#F5F8FE", text: "#52617E", ink: "#121E36" },
        "Bleu confiance — conférences, séminaires, entreprises, foires."),
      A("business_pro", "executive_black", "Exécutif", "Prestige sobre", "executive_weave", "weave", 0.5, "dark",
        ["premium", "elegant", "authority"],
        { primary: "#6F5F93", accent: "#9685BD", surface: "#14130F", text: "#B5AC97", ink: "#FAF6EC" },
        "Tweed exécutif — galas, lancements prestige, dîners corporate."),
      A("business_pro", "innovation_grad", "Gradient inn", "Énergie tech", "trust_wave", "waves", 0.48, "mixed",
        ["innovation", "energy", "modern"],
        { primary: "#1E5FB0", accent: "#19A6C9", surface: "#EEF6FB", text: "#4C5E72", ink: "#102438" },
        "Onde innovation — lancements, expositions tech, keynotes."),
      A("business_pro", "slate_minimal", "Ardoise min", "Sobriété nette", "report_lines", "lines", 0.4, "mixed",
        ["minimal", "clean", "focus"],
        { primary: "#4A5560", accent: "#7A8794", surface: "#F4F5F6", text: "#5A636C", ink: "#1C2228" },
        "Lignes ardoise — formations, séminaires, rapports, entreprise."),
      A("business_pro", "gold_partner", "Pourpre partenaire", "Prestige pourpre", "gold_partner", "grain", 0.55, "light",
        ["premium", "partner", "trust"],
        { primary: "#594783", accent: "#7B66AC", surface: "#FBF8F0", text: "#6E6244", ink: "#2A2410" },
        "Pourpre partenaire — galas, networking VIP, lancements premium."),
      A("business_pro", "tech_subtle", "Tech subtil", "Innovation calme", "tech_dots", "dots", 0.42, "light",
        ["tech", "clean", "modern"],
        { primary: "#2E6E9E", accent: "#46A6C0", surface: "#F6FAFC", text: "#4E6272", ink: "#142838" },
        "Points tech — expositions, lancements, conférences innovation."),
      A("business_pro", "paper_report", "Papier rapport", "Document clair", "paper_fiber", "grain", 0.45, "light",
        ["clean", "neutral", "trust"],
        { primary: "#6E6456", accent: "#A89878", surface: "#FAF8F3", text: "#605848", ink: "#28241C" },
        "Fibre papier — formations, foires, séminaires, documents."),
    ],
  },
  {
    id: "culture_divertissement",
    label: "Culture & Divertissement",
    tone: "Scène, énergie, culture, nuit, affiche, mouvement",
    sampleTitle: "NEON NIGHTS",
    sampleMeta: "04 Oct 2026 · Le Grand Théâtre",
    subcats: ["concert", "festival", "spectacle", "showcase", "projection", "evenement_culturel"],
    ambiances: [
      A("culture_divertissement", "neon_stage", "Néon scène", "Lumière live", "neon_glow", "rings", 0.62, "dark",
        ["energy", "night", "vibrant"],
        { primary: "#E0257A", accent: "#27D0C2", surface: "#0D0A1A", text: "#B3A9C9", ink: "#FBEFF7" },
        "Halo néon — concerts, showcases, soirées électro."),
      A("culture_divertissement", "festival_dusk", "Festival", "Crépuscule chaud", "festival_dust", "grain", 0.58, "mixed",
        ["festive", "warm", "open-air"],
        { primary: "#E06A2A", accent: "#8263C9", surface: "#241420", text: "#C9A98F", ink: "#FCEFD9" },
        "Poussière festival — festivals plein air, spectacles, projections."),
      A("culture_divertissement", "cinema_velvet", "Ciné velours", "Grand écran", "cinema_grain", "grain", 0.6, "dark",
        ["cinematic", "moody", "classic"],
        { primary: "#8A1E2C", accent: "#8069B5", surface: "#120D10", text: "#B8A39A", ink: "#F7EEE6" },
        "Grain cinéma — projections, avant-premières, spectacles."),
      A("culture_divertissement", "spotlight_red", "Spot rouge", "Sous les feux", "spotlight_rays", "rays", 0.55, "dark",
        ["dramatic", "stage", "intense"],
        { primary: "#D62828", accent: "#F08A3C", surface: "#14080A", text: "#C29A98", ink: "#FBEAE6" },
        "Rais de projecteur — spectacles, concerts, galas culturels."),
      A("culture_divertissement", "indie_vibe", "Indie vibe", "Affiche pop", "indie_halftone", "halftone", 0.5, "light",
        ["indie", "pop", "playful"],
        { primary: "#2A6FE0", accent: "#F25C8A", surface: "#FBF6F0", text: "#5A5466", ink: "#1E1A2E" },
        "Trame indie — showcases, festivals émergents, événements culturels."),
      A("culture_divertissement", "graffiti", "Graffiti", "Mur urbain", "graffiti_splash", "splash", 0.6, "mixed",
        ["urban", "bold", "street"],
        { primary: "#1FB36B", accent: "#F23A5C", surface: "#1A1A1E", text: "#B0B0B8", ink: "#F4F4F2" },
        "Éclaboussures street — concerts urbains, festivals, showcases."),
      A("culture_divertissement", "holo_pop", "Holo pop", "Reflets futur", "holo_shimmer", "stripes", 0.52, "mixed",
        ["futuristic", "pop", "vibrant"],
        { primary: "#5A3CE0", accent: "#23C9C9", surface: "#100E20", text: "#A9A4C9", ink: "#F2EEFC" },
        "Reflets holo — soirées électro, showcases, événements futuristes."),
      A("culture_divertissement", "vintage_poster", "Vintage", "Affiche rétro", "poster_wear", "grain", 0.55, "light",
        ["retro", "warm", "print"],
        { primary: "#B5462A", accent: "#7154B3", surface: "#F4E9D6", text: "#6E5538", ink: "#2C1C12" },
        "Affiche usée — projections rétro, festivals, spectacles vintage."),
      A("culture_divertissement", "jazz_club", "Club jazz", "Nuit feutrée", "jazz_smoke", "smoke", 0.58, "dark",
        ["smooth", "night", "intimate"],
        { primary: "#1E5A8A", accent: "#735CA9", surface: "#0E1218", text: "#9FAAB8", ink: "#F2F4F8" },
        "Fumée jazz — concerts intimes, clubs, soirées culturelles."),
      A("culture_divertissement", "street_art", "Street art", "Énergie brute", "street_texture", "grid", 0.55, "mixed",
        ["urban", "raw", "energy"],
        { primary: "#5732AE", accent: "#E0257A", surface: "#1C1C1C", text: "#ADADAD", ink: "#F5F5F0" },
        "Texture béton — festivals urbains, showcases, concerts."),
    ],
  },
  {
    id: "sport",
    label: "Sport",
    tone: "Dynamisme, performance, stade, équipe, adrénaline",
    sampleTitle: "FINALE 2026",
    sampleMeta: "22 Mai 2026 · Stade Olympique",
    subcats: ["sport"],
    ambiances: [
      A("sport", "stadium_turf", "Pelouse", "Terrain vert", "turf_lines", "lines", 0.5, "mixed",
        ["energy", "field", "team"],
        { primary: "#1E8A3C", accent: "#E0E0E0", surface: "#0F1A12", text: "#A9C2AE", ink: "#F2FBF4" },
        "Tonte de pelouse — matchs, tournois, événements de stade."),
      A("sport", "arena_lights", "Arène nuit", "Stade illuminé", "stadium_lights", "bokeh", 0.55, "dark",
        ["energy", "night", "crowd"],
        { primary: "#2E78D0", accent: "#7C5CC6", surface: "#0C1018", text: "#9FB0C4", ink: "#F4F8FC" },
        "Lumières de stade — matchs en nocturne, finales, tournois."),
      A("sport", "medal_gold", "Médaille pourpre", "Podium", "medal_sheen", "rings", 0.52, "mixed",
        ["victory", "premium", "honor"],
        { primary: "#6A51A5", accent: "#917AC8", surface: "#161208", text: "#C2B488", ink: "#FBF4DE" },
        "Éclat de médaille — remises de prix, finales, galas sportifs."),
      A("sport", "team_stripes", "Rayures", "Couleurs équipe", "team_stripes", "stripes", 0.5, "mixed",
        ["team", "bold", "energy"],
        { primary: "#D62828", accent: "#1E3A8A", surface: "#F4F4F2", text: "#5A5A5E", ink: "#16161A" },
        "Rayures équipe — matchs, tournois, supporters."),
      A("sport", "arena_smoke", "Stade nuit", "Fumée d'arène", "arena_smoke", "smoke", 0.55, "dark",
        ["intense", "night", "power"],
        { primary: "#E0541E", accent: "#F2A03C", surface: "#101010", text: "#ADA39C", ink: "#F7F2EC" },
        "Fumée d'arène — combats, tournois, finales à sensation."),
      A("sport", "trail_grit", "Trail", "Endurance", "trail_grit", "grain", 0.55, "mixed",
        ["endurance", "nature", "raw"],
        { primary: "#7A5A2E", accent: "#C88A3C", surface: "#1A150E", text: "#B0A088", ink: "#F4EDE0" },
        "Terre de trail — courses, marathons, défis outdoor."),
      A("sport", "court_lines", "Terrain", "Lignes nettes", "court_mesh", "grid", 0.45, "light",
        ["clean", "court", "precision"],
        { primary: "#1E6E9E", accent: "#E07B1E", surface: "#F4F8FA", text: "#52636E", ink: "#142A36" },
        "Lignes de terrain — tennis, basket, tournois en salle."),
      A("sport", "victory_burst", "Victoire", "Éclat triomphe", "victory_burst", "rays", 0.52, "mixed",
        ["victory", "energy", "celebration"],
        { primary: "#E0202E", accent: "#7C5CC6", surface: "#14090A", text: "#C29A9A", ink: "#FBEDE6" },
        "Explosion de victoire — finales, célébrations, remises de coupe."),
      A("sport", "olympic_white", "Olympique", "Pureté sport", "olympic_clean", "dots", 0.38, "light",
        ["clean", "noble", "global"],
        { primary: "#2156A6", accent: "#6A4AB4", surface: "#FBFCFE", text: "#566678", ink: "#15263E" },
        "Anneaux nets — cérémonies sportives, tournois internationaux."),
      A("sport", "dynamo_orange", "Dynamo", "Mouvement vif", "dynamic_streak", "lines", 0.5, "mixed",
        ["dynamic", "energy", "speed"],
        { primary: "#E0541E", accent: "#1E2A3A", surface: "#FCF3EC", text: "#6E5A4E", ink: "#241610" },
        "Stries de vitesse — courses, e-sport, tournois dynamiques."),
    ],
  },
  {
    id: "grand_public",
    label: "Grand Public & Billetterie",
    tone: "Billetterie, foule, accès, VIP, fête populaire, club, stands",
    sampleTitle: "GRAND GALA",
    sampleMeta: "31 Déc 2026 · Dôme Central",
    subcats: ["gala", "foire", "soiree_payante"],
    ambiances: [
      A("grand_public", "ticket_gold", "Billet pourpre", "Accès premium", "ticket_perforation", "perforation", 0.5, "mixed",
        ["ticket", "premium", "access"],
        { primary: "#6A51A5", accent: "#856CBE", surface: "#161208", text: "#C2B488", ink: "#FBF4DE" },
        "Billet perforé — galas, soirées payantes, accès VIP."),
      A("grand_public", "club_neon", "Néon club", "Nuit électrique", "club_neon", "rings", 0.6, "dark",
        ["club", "night", "vibrant"],
        { primary: "#E0257A", accent: "#27C9D0", surface: "#0C0A18", text: "#B0A6C2", ink: "#FBEFF7" },
        "Néon club — soirées payantes, clubs, after."),
      A("grand_public", "carnival", "Carnaval", "Fête foraine", "carnival_dots", "dots", 0.55, "mixed",
        ["festive", "playful", "crowd"],
        { primary: "#E0202E", accent: "#714EC2", surface: "#FBF3EC", text: "#5A5A5E", ink: "#1A1416" },
        "Pois carnaval — foires, fêtes populaires, kermesses."),
      A("grand_public", "pop_ticket", "Pop billet", "Billetterie fun", "pop_halftone", "halftone", 0.5, "light",
        ["pop", "fun", "ticket"],
        { primary: "#1E7AE0", accent: "#F25C8A", surface: "#FBF7F0", text: "#5A5466", ink: "#1A1A2A" },
        "Trame pop — billetteries, soirées, foires modernes."),
      A("grand_public", "crowd_energy", "Énergie foule", "Foule en feu", "crowd_bokeh", "bokeh", 0.55, "mixed",
        ["crowd", "energy", "live"],
        { primary: "#E0541E", accent: "#7C5CC6", surface: "#161210", text: "#B5A89C", ink: "#FAF1E6" },
        "Bokeh de foule — concerts payants, galas, grandes soirées."),
      A("grand_public", "vip_black", "VIP noir", "Accès exclusif", "vip_velvet", "grain", 0.58, "dark",
        ["vip", "premium", "exclusive"],
        { primary: "#6F5F93", accent: "#9A88C6", surface: "#0F0E0C", text: "#B5AC97", ink: "#FAF6EC" },
        "Velours VIP — galas exclusifs, soirées privées payantes."),
      A("grand_public", "festival_pass", "Pass festival", "Tout accès", "pass_hologram", "stripes", 0.52, "mixed",
        ["festival", "access", "vibrant"],
        { primary: "#1FB36B", accent: "#E0257A", surface: "#101418", text: "#A6B0AE", ink: "#F2FAF6" },
        "Pass holographique — festivals, foires, multi-jours."),
      A("grand_public", "community_warm", "Chaleur", "Fête de quartier", "community_warm", "waves", 0.5, "light",
        ["warm", "community", "friendly"],
        { primary: "#E0822E", accent: "#D6452E", surface: "#FCF4EA", text: "#6E5A48", ink: "#2A1C12" },
        "Chaleur communautaire — kermesses, foires, fêtes de quartier."),
      A("grand_public", "market_stalls", "Stands", "Marché animé", "market_stalls", "grid", 0.48, "light",
        ["market", "lively", "crowd"],
        { primary: "#1E8A6E", accent: "#6A4AB4", surface: "#F6FAF7", text: "#566E64", ink: "#152E26" },
        "Stands de marché — foires, marchés, expositions grand public."),
      A("grand_public", "nightlife", "Night life", "Pulsation club", "nightlife_pulse", "rings", 0.6, "dark",
        ["club", "night", "pulse"],
        { primary: "#7A3CE0", accent: "#27C9D0", surface: "#0A0C16", text: "#A6A2C2", ink: "#F0EEFC" },
        "Pulsation nocturne — clubs, soirées payantes, after."),
    ],
  },
]

export const ALL_AMBIANCES: Ambiance[] = FAMILIES.flatMap((f) => f.ambiances)

export const ROOT_REGISTRY = {
  version: "1.0",
  families: FAMILIES.map((f) => ({
    id: f.id,
    label: f.label,
    ambianceIds: f.ambiances.map((a) => a.id),
  })),
}

export function familyRegistry(f: Family) {
  return {
    id: f.id,
    label: f.label,
    tone: f.tone,
    ambianceIds: f.ambiances.map((a) => a.id),
  }
}

export function ambianceMeta(a: Ambiance) {
  return {
    id: a.id,
    familyId: a.familyId,
    label: a.label,
    subtitle: a.subtitle,
    swatch: a.swatch,
    textureId: a.textureId,
    textureKind: a.textureKind,
    textureOpacity: a.textureOpacity,
    mood: a.mood,
    brief: a.brief,
    contrastMode: a.contrastMode,
    universal: a.universal,
  };
}

export type AmbianceRecord = Ambiance;
export type AmbianceTextureKind = Ambiance['textureKind'] | 'none';

/** Alias mobile — 5 familles × 10 ambiances */
export const AMBIANCE_FAMILIES = FAMILIES;

const AMBIANCE_BY_ID = new Map(ALL_AMBIANCES.map((a) => [a.id, a]));

export function ambianceById(id: string): AmbianceRecord | undefined {
  return AMBIANCE_BY_ID.get(id);
}
