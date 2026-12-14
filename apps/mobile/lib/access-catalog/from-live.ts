import type { AccessStatus } from '@/lib/access-catalog/accessTheme';
import { formatPassStoryDate } from '@/lib/pass-story';
import type { PassStoryInput } from '@/lib/pass-story';
import type { DigitalPass, DigitalPassStatus } from '@/types/digital-pass';
import type { ExperienceCreateDraft } from '@/types/experience-create';

export type CatalogPassFields = {
  eventTitle: string;
  eventWhen: string;
  holderName: string;
  holderInitials: string;
  serial: string;
  status: AccessStatus;
  qrValue: string;
};

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '—';
  return parts
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('');
}

function catalogStatus(status: DigitalPassStatus): AccessStatus {
  if (status === 'used') return 'used';
  if (status === 'expired') return 'expired';
  if (status === 'cancelled') return 'revoked';
  return 'active';
}

export function catalogPassFieldsFromDigitalPass(pass: DigitalPass): CatalogPassFields {
  const holderName = pass.holderName?.trim() || 'Invité';
  return {
    eventTitle: pass.event.title?.trim() || 'Événement',
    eventWhen: formatPassStoryDate(pass.event.startsAt) ?? '—',
    holderName,
    holderInitials: initials(holderName),
    serial: pass.reference,
    status: catalogStatus(pass.status),
    qrValue: pass.qrPayload || pass.reference || pass.publicToken,
  };
}

export function storyInputFromDraft(
  draft: ExperienceCreateDraft,
  accessLabel?: string,
): PassStoryInput {
  const date = draft.date?.trim();
  const time = draft.time?.trim();
  const startsAt = date
    ? `${date}T${(time && time.length >= 4 ? time : '12:00').slice(0, 5)}:00`
    : null;
  return {
    eventTitle: draft.title?.trim() || draft.categoryLabel?.trim() || 'Événement',
    startsAt,
    location:
      draft.location?.trim() || draft.locationAddress?.trim() || draft.locationCity?.trim() || null,
    coverUrl: draft.coverUri?.trim() || draft.coverUrl?.trim() || null,
    organizerName: draft.organizer?.trim() || null,
    accessTypeLabel: accessLabel ?? null,
    categorySlug: draft.categorySlug || null,
    subtitle: draft.subtitle?.trim() || null,
    dressCode: draft.dressCode?.trim() || null,
    guestNotes: draft.guestNotes?.trim() || null,
    celebrantName1: draft.celebrantName1?.trim() || null,
    celebrantName2: draft.celebrantName2?.trim() || null,
  };
}

export function storyInputFromDigitalPass(pass: DigitalPass): PassStoryInput {
  return {
    eventTitle: pass.event.title,
    startsAt: pass.event.startsAt,
    location: pass.event.location,
    coverUrl: pass.event.coverUrl,
    organizerName: pass.event.organizerName,
    holderName: pass.holderName,
    accessTypeLabel: pass.accessTypeLabel,
    categorySlug: pass.event.categorySlug || null,
    subtitle: pass.event.subtitle || null,
    dressCode: pass.event.dressCode || null,
    guestNotes: pass.event.guestNotes || null,
    celebrantName1: pass.event.celebrantName1 || null,
    celebrantName2: pass.event.celebrantName2 || null,
  };
}
