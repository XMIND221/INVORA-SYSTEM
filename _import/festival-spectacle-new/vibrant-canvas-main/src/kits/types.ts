export type KitPalette = {
  primary: string;
  accent: string;
  text: string;
  surface: string;
  ink: string;
};

export type KitProps = {
  title: string;
  subtitle?: string;
  dateLabel: string;
  location: string;
  locationAddress?: string;
  coverUri: string;
  organizer: string;
  palette: KitPalette;
};

export type KitMeta = {
  categorySlug: string;
  name: string;
  label: string;
  primarySupportKind: "affiche" | "invitation" | "story" | "digital" | "billet";
  palette: KitPalette;
  mood: string[];
  tags: string[];
  brief: string;
  templateId: string;
  photoComposition: string;
};

export const FORMATS = {
  affiche: { width: 1080, height: 1920 },
  invitation: { width: 1080, height: 1440 },
  story: { width: 1080, height: 1920 },
  digital: { width: 1032, height: 650 },
  billet: { width: 1200, height: 500 },
} as const;

export function parseTitle(title: string): { isCouple: boolean; lines: string[] } {
  const m = title.match(/^(.+?)\s+(?:&|et|ET|\+)\s+(.+)$/);
  if (m) return { isCouple: true, lines: [m[1].trim(), m[2].trim()] };
  return { isCouple: false, lines: [title] };
}

export function eyebrow(dateLabel: string, location: string, sep = " · "): string {
  return `${dateLabel}${sep}${location}`.toUpperCase();
}
