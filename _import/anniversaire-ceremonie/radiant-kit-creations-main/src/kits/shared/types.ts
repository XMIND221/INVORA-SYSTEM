export type Palette = {
  primary: string;
  accent: string;
  text: string;
  surface: string;
  ink: string;
};

export type SupportKind = "affiche" | "invitation" | "story" | "digital" | "billet";

export const FORMAT_DIMENSIONS: Record<SupportKind, { w: number; h: number }> = {
  affiche: { w: 1080, h: 1920 },
  invitation: { w: 1080, h: 1440 },
  story: { w: 1080, h: 1920 },
  digital: { w: 1032, h: 650 },
  billet: { w: 1200, h: 500 },
};

export type KitProps = {
  title: string;
  subtitle?: string;
  dateLabel: string;
  location: string;
  locationAddress?: string;
  coverUri: string;
  organizer?: string;
  palette: Palette;
};

export type KitMeta = {
  categorySlug: string;
  name: string;
  label: string;
  primarySupportKind: SupportKind;
  palette: Palette;
  mood: string[];
  tags: string[];
  brief: string;
  templateId: string;
  photoComposition: string;
};

/** Parse "A & B" or "A et B" couple titles; otherwise single. */
export function parseTitle(title: string): { isCouple: boolean; left?: string; right?: string; single?: string } {
  const m = title.match(/^(.+?)\s+(?:&|et)\s+(.+)$/i);
  if (m) return { isCouple: true, left: m[1].trim(), right: m[2].trim() };
  return { isCouple: false, single: title.trim() };
}

export function eyebrow(dateLabel: string, location: string, sep: string = "·"): string {
  return `${dateLabel} ${sep} ${location}`.toUpperCase();
}
