import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { normalizeCategorySlug } from '@/lib/creative-categories';
import type { InvoraCardProps } from '@/lib/invora-card/types';
import { stripEventMetadata } from '@/lib/official-card/sanitize-card-text';
import type { MotherCardUniverse } from '@/lib/mother-card';

export type OfficialCardContext = {
  categorySlug?: CreativeCategorySlug | string;
  universe?: MotherCardUniverse;
  description?: string | null;
  selectedVariant?: string | null;
  styleKit?: unknown;
};

/** Prépare les props Mother Card — identité essence par sous-catégorie (sans kit legacy). */
export function prepareOfficialCardProps(
  card: InvoraCardProps,
  context?: OfficialCardContext,
): { card: InvoraCardProps } {
  const categorySlug = normalizeCategorySlug(
    String(context?.categorySlug ?? card.categorySlug ?? 'entreprise'),
  );

  return {
    card: {
      ...card,
      categorySlug,
      coverUri: card.coverUri,
      subtitle: stripEventMetadata(card.subtitle),
      organizer:
        card.organizer?.trim() && card.organizer.toLowerCase() !== 'invora'
          ? card.organizer.trim()
          : '',
    },
  };
}
