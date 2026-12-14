export type PassStoryFamily = 'mariage' | 'generic';

export type PassStorySlideId =
  | 'card'
  | 'ceremony'
  | 'reception'
  | 'venue'
  | 'dress'
  | 'when_where'
  | 'practical';

export type PassStorySlide = {
  id: PassStorySlideId;
  /** Always true for card — never filtered out. */
  required?: boolean;
  eyebrow: string;
  title: string;
  lines: string[];
  /** Soft ambiance hint for visuals */
  mood: 'card' | 'ceremony' | 'reception' | 'venue' | 'dress' | 'neutral';
  mapsQuery?: string | null;
  coverUrl?: string | null;
};

export type PassStoryInput = {
  eventTitle: string;
  startsAt?: string | null;
  location?: string | null;
  coverUrl?: string | null;
  organizerName?: string | null;
  holderName?: string | null;
  accessTypeLabel?: string | null;
  /** Explicit category slug when known */
  categorySlug?: string | null;
  /** Phrase Mother (optionnel, story ambiance) */
  subtitle?: string | null;
  /** Dress code saisi à la création */
  dressCode?: string | null;
  /** Notes invités / réception */
  guestNotes?: string | null;
  celebrantName1?: string | null;
  celebrantName2?: string | null;
};

export type PassStory = {
  family: PassStoryFamily;
  slides: PassStorySlide[];
};
