import type { ImageSourcePropType } from "react-native";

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
  organizer?: string;
  palette: KitPalette;
};

export function parseCouple(title: string): { isCouple: boolean; a?: string; b?: string; single?: string } {
  const m = title.match(/^\s*(.+?)\s+(?:&|et)\s+(.+?)\s*$/i);
  if (m) return { isCouple: true, a: m[1].trim(), b: m[2].trim() };
  return { isCouple: false, single: title };
}

export function eyebrow(dateLabel: string, location: string, sep: string = " · ") {
  return `${dateLabel.toUpperCase()}${sep}${location.toUpperCase()}`;
}
