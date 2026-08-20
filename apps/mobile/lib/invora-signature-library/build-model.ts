import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { SupportDocumentKind } from '@/lib/invora-support-catalog';
import type { InvoraCardProps } from '@/lib/invora-card/types';
import type { ExperienceUniverse } from '@/types/experience-create';
import { makeUid } from './roles';
import { documentKindForCard, resolveCardSpec, universeForEvent } from './mappers';
import type { CardModel, Holder } from './types';

export type SignatureDocumentInput = {
  documentKind: SupportDocumentKind;
  accessCode: string;
  categorySlug: CreativeCategorySlug | string;
  universe: ExperienceUniverse;
  guestName: string;
  roleLabel: string;
  reference?: string;
  eventTitle: string;
  eventSubtitle?: string;
  dateLabel?: string;
  location?: string;
};

export function buildSignatureModel(input: SignatureDocumentInput): CardModel {
  const universe = universeForEvent(input.categorySlug);
  const spec = resolveCardSpec(input.documentKind, input.accessCode, input.universe);
  const uid = input.reference?.trim() || makeUid(universe.id, spec.key);

  const holder: Holder = {
    name: input.guestName.trim() || '—',
    title: input.roleLabel.trim() || spec.label,
    uid,
    seat: spec.category === 'ticket' ? input.roleLabel : undefined,
    gate: spec.category === 'access' ? `GATE ${spec.clearance ?? 'A1'}` : undefined,
  };

  return {
    spec,
    universe,
    holder,
    eventName: input.eventTitle.trim() || 'Événement INVORA',
    eventDate: input.dateLabel?.trim() || '',
  };
}

export function buildSignatureModelFromCardProps(
  card: InvoraCardProps,
  qrValue: string,
): { model: CardModel; qrValue: string; documentKind: SupportDocumentKind } {
  const accessCode = card.accessCode ?? 'standard';
  const documentKind = documentKindForCard(card.universe, accessCode);

  const model = buildSignatureModel({
    documentKind,
    accessCode,
    categorySlug: card.categorySlug,
    universe: card.universe,
    guestName: card.guestName ?? '',
    roleLabel: card.accessRoleLabel ?? card.categoryLabel ?? '',
    reference: qrValue.split('/').pop(),
    eventTitle: card.title,
    eventSubtitle: card.subtitle,
    dateLabel: card.dateLabel,
    location: card.location,
  });

  return { model, qrValue, documentKind };
}
