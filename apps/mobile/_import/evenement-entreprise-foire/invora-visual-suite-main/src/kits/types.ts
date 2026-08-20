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
  width: number;
  height: number;
};

export const FORMAT_DIMS: Record<KitMeta["primarySupportKind"], { width: number; height: number }> = {
  affiche: { width: 1080, height: 1920 },
  invitation: { width: 1080, height: 1440 },
  story: { width: 1080, height: 1920 },
  digital: { width: 1032, height: 650 },
  billet: { width: 1200, height: 500 },
};

export function parseTitle(title: string): { a: string; b?: string; isCouple: boolean } {
  const m = title.match(/^(.+?)\s+(?:&|et)\s+(.+)$/i);
  if (m) return { a: m[1].trim(), b: m[2].trim(), isCouple: true };
  return { a: title, isCouple: false };
}
