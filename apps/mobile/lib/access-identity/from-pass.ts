import { resolveAccessPassType } from '@/lib/access-identity/pass-config';
import type { AccessPassLiveFields, PassType } from '@/lib/access-identity/types';
import type { DigitalPass } from '@/types/digital-pass';
import type { ExperienceCreateDraft } from '@/types/experience-create';
import type { WalletAccess } from '@/types/wallet';

function formatPassDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: '2-digit',
  });
}

function formatPassTime(iso: string | null | undefined): string {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatDraftDate(date: string | null | undefined): string {
  if (!date?.trim()) return '—';
  const d = new Date(`${date.trim()}T12:00:00`);
  if (Number.isNaN(d.getTime())) return date.trim();
  return d.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: '2-digit',
  });
}

/** Type de pass officiel depuis label / code métier. */
export function accessPassTypeFromLabel(labelOrCode: string): PassType {
  return resolveAccessPassType(labelOrCode);
}

/** Live fields depuis un DigitalPass (claim / wallet public). */
export function accessPassLiveFromDigitalPass(pass: DigitalPass): AccessPassLiveFields {
  const startsAt = pass.event.startsAt;
  return {
    eventTitle: pass.event.title,
    accessTypeLabel: pass.accessTypeLabel,
    holderName: pass.holderName?.trim() || 'Invité',
    holderRole: pass.accessTypeLabel,
    reference: pass.reference,
    dateLabel: formatPassDate(startsAt),
    timeLabel: formatPassTime(startsAt),
    location: pass.event.location?.trim() || '',
    coverUri: null,
    qrValue: pass.qrPayload || pass.reference || pass.publicToken,
  };
}

/** Live fields depuis un accès wallet organisateur / invité. */
export function accessPassLiveFromWallet(access: WalletAccess): AccessPassLiveFields {
  return {
    eventTitle: access.eventTitle,
    accessTypeLabel: access.accessTypeLabel,
    holderName: access.holderName?.trim() || 'Invité',
    holderRole: access.accessTypeLabel,
    reference: access.accessCode || access.accessId,
    dateLabel: formatPassDate(access.eventDate),
    timeLabel: formatPassTime(access.eventDate),
    location: access.eventLocation?.trim() || '',
    coverUri: null,
    qrValue: access.qrCode || access.accessCode || access.accessId,
    extras: access.instructions?.trim()
      ? [{ label: 'INFO', value: access.instructions.trim() }]
      : undefined,
  };
}

/**
 * Live fields depuis le brouillon de création — aperçu dynamique
 * (cover événement + infos saisies, sans texte de démo).
 */
export function accessPassLiveFromDraft(
  draft: Pick<
    ExperienceCreateDraft,
    | 'title'
    | 'categoryLabel'
    | 'date'
    | 'time'
    | 'location'
    | 'locationAddress'
    | 'packThemeColor'
    | 'organizer'
    | 'coverUri'
    | 'coverUrl'
  >,
  access: { name: string; code: string },
): AccessPassLiveFields {
  const location =
    draft.location?.trim() || draft.locationAddress?.trim() || '';
  const coverUri = draft.coverUri?.trim() || draft.coverUrl?.trim() || null;
  return {
    eventTitle: draft.title?.trim() || draft.categoryLabel?.trim() || 'Événement',
    accessTypeLabel: access.name,
    holderName: draft.organizer?.trim() || 'Invité',
    holderRole: access.name,
    reference: `PREVIEW-${access.code.toUpperCase()}`,
    dateLabel: formatDraftDate(draft.date),
    timeLabel: draft.time?.trim() || '',
    location,
    coverUri,
    qrValue: `INVORA:PREVIEW:${access.code}`,
    themeAccent: draft.packThemeColor,
  };
}

/** Type d’accès vitrine — entrée payante = participant, pas invité. */
export function accessPassTypeForVenueOffer(name: string): PassType {
  const resolved = accessPassTypeFromLabel(name);
  return resolved === 'invite' ? 'participant' : resolved;
}

/** Aperçu après publication d’un accès — QR de démo, jamais un secret ticket. */
export function accessPassLiveFromPublishedOffer(input: {
  hostTitle: string;
  offerName: string;
  location?: string;
  priceLabel: string;
  kind: 'billet' | 'pass';
}): AccessPassLiveFields {
  return {
    eventTitle: input.hostTitle.trim() || 'INVORA',
    accessTypeLabel: input.offerName.trim() || (input.kind === 'pass' ? 'Pass' : 'Accès'),
    holderName: 'Visiteur',
    holderRole: input.kind === 'pass' ? 'Pass' : 'Accès d’entrée',
    reference: 'APERÇU',
    dateLabel: 'Publié',
    timeLabel: '',
    location: input.location?.trim() || '',
    extras: [{ label: 'TARIF', value: input.priceLabel }],
    coverUri: null,
    qrValue: 'INVORA:PREVIEW:OFFER',
  };
}
