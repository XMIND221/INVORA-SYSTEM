import type { KitProps } from "./types";

const COVER_CULTURE = "https://images.unsplash.com/photo-1519741497674-611481863552?w=1200";
const COVER_MONUMENT = "https://images.unsplash.com/photo-1568322445389-f64ac2515020?w=1200";
const COVER_DIASPORA = "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=1200";
const COVER_MUSEE = "https://images.unsplash.com/photo-1564399579883-451a5d44ec08?w=1200";
const COVER_DANSE = "https://images.unsplash.com/photo-1535525153412-5a092d46317e?w=1200";
const COVER_PASS = "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200";
const COVER_LITT = "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1200";
const COVER_BILLET = "https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=1200";
const COVER_ARTISAN = "https://images.unsplash.com/photo-1528465424850-54d22f092f9d?w=1200";
const COVER_SLAM = "https://images.unsplash.com/photo-1485579149621-3123dd979885?w=1200";
const COVER_RETRO = "https://images.unsplash.com/photo-1503095396549-807759245b35?w=1200";

const COVER_STADE = "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=1200";
const COVER_TRIBUNE = "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=1200";
const COVER_VIP = "https://images.unsplash.com/photo-1551958219-acbc608c6377?w=1200";
const COVER_SEASON = "https://images.unsplash.com/photo-1518091043644-c1d4457512c6?w=1200";
const COVER_MATCH = "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=1200";
const COVER_DERBY = "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=1200";
const COVER_FAN = "https://images.unsplash.com/photo-1577223625816-7546f13df25d?w=1200";
const COVER_MARATHON = "https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?w=1200";
const COVER_FINAL = "https://images.unsplash.com/photo-1551958219-acbc608c6377?w=1200";

export const demo: Record<string, KitProps> = {
  patrimoine_journee: {
    title: "Mémoires de Gorée",
    subtitle: "Journée nationale du patrimoine",
    dateLabel: "Samedi 14 Septembre",
    location: "Dakar",
    locationAddress: "Île de Gorée, Sénégal",
    coverUri: COVER_MONUMENT,
    organizer: "Ministère de la Culture",
    palette: { primary: "#7B3F1D", accent: "#C8A357", text: "#1B120A", surface: "#F4ECDC", ink: "#0E0A06" },
  },
  festival_diaspora: {
    title: "Festival Sankofa",
    subtitle: "Rencontres des diasporas africaines",
    dateLabel: "12 — 16 Octobre",
    location: "Abidjan",
    locationAddress: "Palais de la Culture, Treichville",
    coverUri: COVER_DIASPORA,
    organizer: "Collectif Sankofa",
    palette: { primary: "#0F3D2E", accent: "#E4A924", text: "#0A1A14", surface: "#FBF3DF", ink: "#06120D" },
  },
  nuit_musee: {
    title: "Nuit des Collections",
    subtitle: "Parcours nocturne et performances",
    dateLabel: "Vendredi 22 Novembre · 19h",
    location: "Cotonou",
    locationAddress: "Musée d'Art Contemporain, Ouidah",
    coverUri: COVER_MUSEE,
    organizer: "Fondation Zinsou",
    palette: { primary: "#1A1830", accent: "#D7BE7A", text: "#F5F1E6", surface: "#0B0A18", ink: "#FFFFFF" },
  },
  story_danse: {
    title: "Corps Mémoire",
    subtitle: "Compagnie Awa Sané",
    dateLabel: "Samedi 5 Octobre",
    location: "Bamako",
    coverUri: COVER_DANSE,
    organizer: "Festival Acte 7",
    palette: { primary: "#B72C2C", accent: "#F5C24E", text: "#FFFFFF", surface: "#1A0A08", ink: "#0A0303" },
  },
  pass_multi_sites: {
    title: "Pass Patrimoine",
    subtitle: "Accès 7 sites historiques",
    dateLabel: "Saison 2025",
    location: "Lomé · Aného · Togoville",
    coverUri: COVER_PASS,
    organizer: "Office du Tourisme Togo",
    palette: { primary: "#234E3B", accent: "#C9974B", text: "#0E1A14", surface: "#F2EBDC", ink: "#06100B" },
  },
  salon_litteraire: {
    title: "Marges & Manuscrits",
    subtitle: "Salon des écritures africaines",
    dateLabel: "8 — 10 Mars",
    location: "Kigali",
    locationAddress: "Pavillon de la Culture, Kacyiru",
    coverUri: COVER_LITT,
    organizer: "Maison des Lettres",
    palette: { primary: "#2C1810", accent: "#A6802F", text: "#1B100A", surface: "#EEE3CB", ink: "#0E0805" },
  },
  billet_culture: {
    title: "Concert Souverain",
    subtitle: "Orchestre national",
    dateLabel: "21.12.2025 · 20h30",
    location: "Yaoundé",
    locationAddress: "Palais des Congrès — Salle A",
    coverUri: COVER_BILLET,
    organizer: "Direction Culturelle",
    palette: { primary: "#0D2A4A", accent: "#D2A85A", text: "#FFFFFF", surface: "#081A30", ink: "#040C18" },
  },
  marche_artisan: {
    title: "Marché des Mains",
    subtitle: "Artisans d'Afrique de l'Ouest",
    dateLabel: "25 — 27 Juillet",
    location: "Ouagadougou",
    locationAddress: "Place de la Nation",
    coverUri: COVER_ARTISAN,
    organizer: "Chambre des Métiers",
    palette: { primary: "#8B4513", accent: "#E0B85A", text: "#1A0E06", surface: "#F6EAD3", ink: "#0A0603" },
  },
  slam_poetry: {
    title: "Souffles Bruts",
    subtitle: "Scène ouverte slam",
    dateLabel: "Vendredi 11 Avril · 21h",
    location: "Douala",
    coverUri: COVER_SLAM,
    organizer: "Verbe en Liberté",
    palette: { primary: "#FFD400", accent: "#FF3D2E", text: "#FFFFFF", surface: "#0A0A0A", ink: "#000000" },
  },
  affiche_retrospective: {
    title: "Rétrospective Ousmane",
    subtitle: "40 ans de cinéma africain",
    dateLabel: "Avril — Juin 2026",
    location: "Saint-Louis",
    coverUri: COVER_RETRO,
    organizer: "Cinémathèque de Dakar",
    palette: { primary: "#36302A", accent: "#C49A4D", text: "#FFFFFF", surface: "#1E1A16", ink: "#0B0907" },
  },

  stade_hero: {
    title: "Lions vs Étalons",
    subtitle: "Qualifications CAN 2026",
    dateLabel: "Dimanche 10 Mai · 20h00",
    location: "Dakar",
    locationAddress: "Stade Abdoulaye Wade — 50 000 places",
    coverUri: COVER_STADE,
    organizer: "FSF",
    palette: { primary: "#0B6E3F", accent: "#FFCB05", text: "#FFFFFF", surface: "#04200F", ink: "#000000" },
  },
  billet_tribune: {
    title: "Tribune Latérale",
    subtitle: "Match d'ouverture",
    dateLabel: "10.05.2025 · 20h00",
    location: "Dakar",
    locationAddress: "Stade A. Wade — Porte 12 — Rang 8",
    coverUri: COVER_TRIBUNE,
    organizer: "Fédération",
    palette: { primary: "#0B6E3F", accent: "#FFCB05", text: "#FFFFFF", surface: "#062714", ink: "#000000" },
  },
  billet_vip_lodge: {
    title: "Loge VIP Or",
    subtitle: "Hospitalité premium",
    dateLabel: "10.05.2025 · 19h00",
    location: "Dakar",
    locationAddress: "Stade A. Wade — Loge 04",
    coverUri: COVER_VIP,
    organizer: "VIP Services",
    palette: { primary: "#0B0B0B", accent: "#D4AF37", text: "#FFFFFF", surface: "#1A1A1A", ink: "#000000" },
  },
  pass_saison: {
    title: "Pass Saison 2025",
    subtitle: "Abonné Tribune Nord",
    dateLabel: "Saison 2025/2026",
    location: "Abidjan",
    locationAddress: "Stade Olympique d'Ebimpé",
    coverUri: COVER_SEASON,
    organizer: "ASEC Mimosas",
    palette: { primary: "#F5D300", accent: "#1A1A1A", text: "#0A0A0A", surface: "#FFFFFF", ink: "#000000" },
  },
  story_match_day: {
    title: "MATCH DAY",
    subtitle: "Dernière ligne droite",
    dateLabel: "Aujourd'hui · 20h00",
    location: "Dakar",
    coverUri: COVER_MATCH,
    organizer: "FSF",
    palette: { primary: "#E10600", accent: "#FFFFFF", text: "#FFFFFF", surface: "#0A0A0A", ink: "#000000" },
  },
  affiche_derby: {
    title: "Derby de la Capitale",
    subtitle: "Rouges vs Bleus",
    dateLabel: "Samedi 17 Mai · 18h",
    location: "Casablanca",
    locationAddress: "Stade Mohammed V",
    coverUri: COVER_DERBY,
    organizer: "Botola Pro",
    palette: { primary: "#C8102E", accent: "#003DA5", text: "#FFFFFF", surface: "#0B0B0B", ink: "#000000" },
  },
  billet_fan_zone: {
    title: "Fan Zone",
    subtitle: "Diffusion géante",
    dateLabel: "10.05.2025 · 18h",
    location: "Dakar",
    locationAddress: "Place de l'Indépendance",
    coverUri: COVER_FAN,
    organizer: "Ville de Dakar",
    palette: { primary: "#1B1F3B", accent: "#F25C05", text: "#FFFFFF", surface: "#0E1124", ink: "#000000" },
  },
  digital_season_ticket: {
    title: "Carte Tribune",
    subtitle: "Saison 2025/26 · Place 142B",
    dateLabel: "Valide 38 matchs",
    location: "Abidjan",
    locationAddress: "Stade Olympique d'Ebimpé",
    coverUri: COVER_SEASON,
    organizer: "ASEC",
    palette: { primary: "#0A2A5E", accent: "#FFB400", text: "#FFFFFF", surface: "#06173A", ink: "#000000" },
  },
  affiche_marathon: {
    title: "Marathon de Kigali",
    subtitle: "42,195 km au cœur des mille collines",
    dateLabel: "Dimanche 8 Juin · 06h00",
    location: "Kigali",
    locationAddress: "Départ Amahoro Stadium",
    coverUri: COVER_MARATHON,
    organizer: "Rwanda Athletics",
    palette: { primary: "#0E7C66", accent: "#FFC93C", text: "#FFFFFF", surface: "#052924", ink: "#000000" },
  },
  ticket_final: {
    title: "Finale 2025",
    subtitle: "Trophée des Champions",
    dateLabel: "31.05.2025 · 21h00",
    location: "Casablanca",
    locationAddress: "Grand Stade — Carré Or",
    coverUri: COVER_FINAL,
    organizer: "CAF",
    palette: { primary: "#0A0A0A", accent: "#D4AF37", text: "#FFFFFF", surface: "#141414", ink: "#000000" },
  },
};
