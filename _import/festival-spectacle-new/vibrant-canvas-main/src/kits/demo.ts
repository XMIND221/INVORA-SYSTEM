import type { KitProps } from "./types";

export const FESTIVAL_DEMO: Record<string, Partial<KitProps>> = {
  default: {
    title: "AFROFUSION FESTIVAL",
    subtitle: "Burna Boy · Tems · Asake · Tiakola · Aya Nakamura",
    dateLabel: "12 — 14 JUIL. 2026",
    location: "DAKAR",
    locationAddress: "Parc des Arènes · Sénégal",
    organizer: "Invora Live × Sahel Records",
    coverUri:
      "https://images.unsplash.com/photo-1493676304819-0d7a8d026dcf?w=1600&q=80",
  },
};

export const SPECTACLE_DEMO: Record<string, Partial<KitProps>> = {
  default: {
    title: "LE SACRE DU PRINTEMPS",
    subtitle: "Compagnie Noire Lumière · mise en scène Aïcha Diop",
    dateLabel: "VEN. 22 MARS 2026 · 20H30",
    location: "ABIDJAN",
    locationAddress: "Palais de la Culture · Treichville",
    organizer: "Théâtre National × Invora Scène",
    coverUri:
      "https://images.unsplash.com/photo-1503095396549-807759245b35?w=1600&q=80",
  },
};

export const FESTIVAL_COVER_ALT = [
  "https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?w=1600&q=80",
  "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=1600&q=80",
  "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1600&q=80",
  "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1600&q=80",
  "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=1600&q=80",
];

export const SPECTACLE_COVER_ALT = [
  "https://images.unsplash.com/photo-1503095396549-807759245b35?w=1600&q=80",
  "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=1600&q=80",
  "https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=1600&q=80",
  "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=1600&q=80",
];

export function festivalDemo(coverIdx = -1): KitProps {
  const base = FESTIVAL_DEMO.default;
  return {
    ...(base as KitProps),
    coverUri:
      coverIdx >= 0
        ? FESTIVAL_COVER_ALT[coverIdx % FESTIVAL_COVER_ALT.length]
        : (base.coverUri as string),
    palette: {
      primary: "#0B0B0B",
      accent: "#E0531F",
      text: "#FFFFFF",
      surface: "#F5F0E6",
      ink: "#0B0B0B",
    },
  };
}

export function spectacleDemo(coverIdx = -1): KitProps {
  const base = SPECTACLE_DEMO.default;
  return {
    ...(base as KitProps),
    coverUri:
      coverIdx >= 0
        ? SPECTACLE_COVER_ALT[coverIdx % SPECTACLE_COVER_ALT.length]
        : (base.coverUri as string),
    palette: {
      primary: "#1A0B0B",
      accent: "#C9A24A",
      text: "#F4ECD8",
      surface: "#0E0707",
      ink: "#F4ECD8",
    },
  };
}
