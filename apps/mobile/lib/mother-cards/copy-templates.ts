import type { OfficialMotherCardMeta } from '@/lib/mother-cards/types';

/** Slots texte Mother Card — infos essentielles de l’événement. */
export type MotherCopySlots = {
  badge: string;
  headline: string;
  /** Date · heure (et éventuellement lieu court). */
  detail: string;
  /** Phrase d’ambiance / sous-titre (optionnel). */
  meta?: string;
};

export type MotherCopyLive = {
  title?: string | null;
  subtitle?: string | null;
  categorySlug?: string | null;
  celebrantName1?: string | null;
  celebrantName2?: string | null;
  dateLabel?: string | null;
  timeLabel?: string | null;
  location?: string | null;
};

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name.trim();
}

function joinFacts(...parts: Array<string | null | undefined>): string {
  return parts.map((p) => (p ?? '').trim()).filter(Boolean).join(' · ');
}

/** Phrase d’ambiance catalogue selon le pack ZIP. */
export function packAmbianceLine(card: OfficialMotherCardMeta): string {
  if (card.heritage) {
    return (
      card.heritage.subtitle?.trim() ||
      card.heritage.titleLines.filter(Boolean).join(' · ') ||
      card.tagline
    );
  }
  if (card.education) {
    return (
      card.education.quote?.trim() ||
      card.education.titleLines.filter(Boolean).join(' · ') ||
      card.tagline
    );
  }
  if (card.prestige) {
    return card.tagline?.trim() || card.prestige.motif?.trim() || card.ambiance;
  }
  if (card.community) {
    return (
      card.community.essence?.trim() ||
      card.community.subtitle?.trim() ||
      card.tagline
    );
  }
  if (card.institutionnel) {
    return (
      card.institutionnel.blurb?.trim() ||
      card.institutionnel.motto?.trim() ||
      [card.institutionnel.poeticTitle, card.institutionnel.poeticItalic]
        .filter(Boolean)
        .join(' ') ||
      card.tagline
    );
  }
  if (card.business) {
    return (
      card.business.tagline?.trim() ||
      card.business.subtitle?.trim() ||
      card.tagline
    );
  }
  if (card.religion) {
    return (
      card.religion.tagline?.trim() ||
      card.religion.identity?.trim() ||
      card.tagline
    );
  }
  return card.tagline?.trim() || card.ambiance?.trim() || card.category;
}

function identityHeadline(live?: MotherCopyLive): string | null {
  const slug = (live?.categorySlug ?? '').trim().toLowerCase();
  const n1 = live?.celebrantName1?.trim() || '';
  const n2 = live?.celebrantName2?.trim() || '';

  if (slug === 'mariage' && n1 && n2) {
    return `${firstName(n1)} & ${firstName(n2)}`;
  }
  if (
    (slug === 'bapteme' ||
      slug === 'anniversaire' ||
      slug === 'ceremonie_religieuse' ||
      slug === 'baby_shower' ||
      slug === 'baby-shower') &&
    n1
  ) {
    return n1;
  }
  return null;
}

/**
 * Contenu Mother Card par type d’événement.
 * Headline = noms (mariage…) ou titre · Detail = date · heure · Meta = ambiance.
 */
export function resolveMotherCopy(
  card: OfficialMotherCardMeta,
  live?: MotherCopyLive,
): MotherCopySlots {
  const title = live?.title?.trim() || '';
  const identity = identityHeadline(live);
  const when = joinFacts(live?.dateLabel, live?.timeLabel);
  const where = live?.location?.trim() || '';
  const facts = joinFacts(when, where);
  const userSubtitle = live?.subtitle?.trim() || '';
  const ambiance = userSubtitle || packAmbianceLine(card);

  return {
    badge: card.category || 'Mother Card',
    headline: identity || title || card.category,
    detail: facts || ambiance,
    meta: facts ? ambiance : undefined,
  };
}

/** Placeholder Essentiel selon le pack / catégorie. */
export function motherSubtitlePlaceholder(card?: OfficialMotherCardMeta | null): string {
  if (!card) return 'Ex. Une soirée à célébrer ensemble';
  const line = packAmbianceLine(card);
  if (line.length > 56) return `${line.slice(0, 53)}…`;
  return line || 'Phrase d’ambiance sur la Mother Card';
}
