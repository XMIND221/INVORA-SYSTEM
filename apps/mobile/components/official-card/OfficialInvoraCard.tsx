import type { ReactElement } from 'react';
import { EssenceOfficialCard } from '@/components/essence-card/EssenceOfficialCard';
import { stripEventMetadata } from '@/lib/official-card/sanitize-card-text';
import type { InvoraCardProps } from '@/lib/invora-card/types';
import { INVORA_CARD_HEIGHT, INVORA_CARD_WIDTH } from '@/lib/invora-card/types';

type Props = InvoraCardProps & {
  width?: number;
  height?: number;
  styleKit?: unknown;
};

/** Carte Officielle Mother Card — essence par sous-catégorie (photo-led). */
export function OfficialInvoraCard({
  width = INVORA_CARD_WIDTH,
  height = INVORA_CARD_HEIGHT,
  styleKit: _styleKit,
  subtitle,
  organizer,
  ...card
}: Props): ReactElement {
  return (
    <EssenceOfficialCard
      {...card}
      subtitle={stripEventMetadata(subtitle)}
      organizer={
        organizer?.trim() && organizer.toLowerCase() !== 'invora' ? organizer.trim() : ''
      }
      width={width}
      height={height}
    />
  );
}
