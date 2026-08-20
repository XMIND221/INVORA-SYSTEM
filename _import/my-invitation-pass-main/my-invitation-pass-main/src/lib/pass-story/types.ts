export type PassStoryFamily = "mariage" | "generic";

export type PassStorySlideId =
  | "card"
  | "ceremony"
  | "reception"
  | "venue"
  | "dress"
  | "when_where"
  | "practical";

export type PassStorySlide = {
  id: PassStorySlideId;
  required?: boolean;
  eyebrow: string;
  title: string;
  lines: string[];
  mood: "card" | "ceremony" | "reception" | "venue" | "dress" | "neutral";
  mapsQuery?: string | null;
  coverUrl?: string | null;
};

export type PassStoryInput = {
  eventTitle: string;
  startsAt?: string | null;
  dateLabel?: string | null;
  location?: string | null;
  coverUrl?: string | null;
  organizerName?: string | null;
  holderName?: string | null;
  accessTypeLabel?: string | null;
  categorySlug?: string | null;
  subtitle?: string | null;
  dressCode?: string | null;
  guestNotes?: string | null;
};

export type PassStory = {
  family: PassStoryFamily;
  slides: PassStorySlide[];
};
