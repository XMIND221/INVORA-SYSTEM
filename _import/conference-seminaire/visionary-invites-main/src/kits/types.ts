export type Palette = {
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
  palette: Palette;
};

export type KitMeta = {
  categorySlug: string;
  name: string;
  label: string;
  primarySupportKind: "affiche" | "invitation" | "story" | "digital" | "billet";
  palette: Palette;
  mood: string[];
  tags: string[];
  brief: string;
  templateId: string;
  photoComposition: string;
};

export const FORMATS: Record<KitMeta["primarySupportKind"], { width: number; height: number }> = {
  affiche: { width: 1080, height: 1920 },
  invitation: { width: 1080, height: 1440 },
  story: { width: 1080, height: 1920 },
  digital: { width: 1032, height: 650 },
  billet: { width: 1200, height: 500 },
};

/** Parse "A & B" / "A et B" couples into two lines, else single title. */
export function parseTitle(title: string): { isCouple: boolean; lineA: string; lineB?: string } {
  const m = title.match(/^\s*(.+?)\s+(?:&|et)\s+(.+?)\s*$/i);
  if (m) return { isCouple: true, lineA: m[1], lineB: m[2] };
  return { isCouple: false, lineA: title };
}

export function eyebrow(dateLabel: string, location: string, sep: " · " | " | " = " · ") {
  return `${dateLabel}${sep}${location}`.toUpperCase();
}

export const DEMO_COVERS = {
  conference: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80",
  speaker: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=1200&q=80",
  workshop: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=1200&q=80",
  nature: "https://images.unsplash.com/photo-1500380804539-4e1e8c1e7118?w=1200&q=80",
  team: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=1200&q=80",
  venue: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=1200&q=80",
  tech: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80",
};
