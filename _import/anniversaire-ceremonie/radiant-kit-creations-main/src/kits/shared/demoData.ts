import type { KitProps } from "./types";

export const ANNIVERSAIRE_DEMO: Omit<KitProps, "palette"> = {
  title: "30 ans de Khady",
  subtitle: "Une nuit à retenir",
  dateLabel: "Sam 12 Oct 2026 · 20h",
  location: "Dakar",
  locationAddress: "Villa Le Baobab — Almadies",
  organizer: "Famille Diop",
  coverUri: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=1200&q=80",
};

export const CEREMONIE_DEMO: Omit<KitProps, "palette"> = {
  title: "Aïcha & Moussa",
  subtitle: "Walima · Cérémonie de mariage",
  dateLabel: "Dim 22 Mar 2026",
  location: "Abidjan",
  locationAddress: "Mosquée du Plateau · Réception au Sofitel",
  organizer: "Familles Ndiaye & Touré",
  coverUri: "https://images.unsplash.com/photo-1519741497674-611481863552?w=1200&q=80",
};
