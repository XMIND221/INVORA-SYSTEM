export type KitPalette = {
  primary: string;
  accent: string;
  text: string;
  surface: string;
  ink: string;
};

export type KitProps = {
  title: string;
  subtitle: string;
  dateLabel: string;
  location: string;
  locationAddress: string;
  coverUri: string;
  organizer: string;
  palette: KitPalette;
};

export type KitFormat = "affiche" | "invitation" | "story" | "digital" | "billet";

export const FORMAT_DIMS: Record<KitFormat, { w: number; h: number }> = {
  affiche: { w: 1080, h: 1920 },
  invitation: { w: 1080, h: 1440 },
  story: { w: 1080, h: 1920 },
  digital: { w: 1032, h: 650 },
  billet: { w: 1200, h: 500 },
};

export type KitMeta = {
  categorySlug: string;
  name: string;
  label: string;
  primarySupportKind: KitFormat;
  palette: KitPalette;
  mood: string[];
  tags: string[];
  brief: string;
  templateId: string;
  photoComposition: string;
};

/** Parse "A & B" / "A et B" → [A, B], else [title]. */
export function parseCoupleTitle(title: string): string[] {
  const m = title.match(/^(.+?)\s+(?:&|et)\s+(.+)$/i);
  return m ? [m[1].trim(), m[2].trim()] : [title];
}

export function eyebrow(date: string, location: string, sep: "·" | "|" = "·") {
  return `${date.toUpperCase()} ${sep} ${location.toUpperCase()}`;
}
