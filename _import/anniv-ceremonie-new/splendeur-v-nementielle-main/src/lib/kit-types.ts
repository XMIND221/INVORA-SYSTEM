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
  organizer?: string;
  palette: Palette;
};

export type KitFormat =
  | { kind: "affiche"; w: 1080; h: 1920 }
  | { kind: "invitation"; w: 1080; h: 1440 }
  | { kind: "story"; w: 1080; h: 1920 }
  | { kind: "digital"; w: 1032; h: 650 }
  | { kind: "billet"; w: 1200; h: 500 };

export function parseTitle(title: string): { lineA: string; lineB?: string; ampersand?: string } {
  const m = title.match(/^\s*(.+?)\s+(&|et)\s+(.+?)\s*$/i);
  if (m) return { lineA: m[1], ampersand: m[2], lineB: m[3] };
  return { lineA: title };
}

export function eyebrow(dateLabel: string, location: string, sep: "·" | "|" = "·") {
  return `${dateLabel.toUpperCase()}  ${sep}  ${location.toUpperCase()}`;
}