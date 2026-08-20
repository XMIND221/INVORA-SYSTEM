import type { OfficialPackLiveFields } from '@/components/mother-cards/OfficialPackMotherCard';
import { formatEssentielTimeLabel } from '@/lib/create-essentiel-smart';
import type { ExperienceCreateDraft } from '@/types/experience-create';

function shortMotherDateLabel(iso: string): string {
  const d = new Date(`${iso.trim()}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso.trim();
  return d.toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

/** Live Mother Card depuis le brouillon création. */
export function motherLiveFromDraft(
  draft: Pick<
    ExperienceCreateDraft,
    | 'title'
    | 'subtitle'
    | 'categorySlug'
    | 'categoryLabel'
    | 'celebrantName1'
    | 'celebrantName2'
    | 'date'
    | 'time'
    | 'location'
    | 'locationAddress'
  >,
): OfficialPackLiveFields {
  const dateIso = draft.date?.trim() || '';
  const timeRaw = draft.time?.trim() || '';
  return {
    title: draft.title?.trim() || draft.categoryLabel || null,
    subtitle: draft.subtitle?.trim() || null,
    categorySlug: draft.categorySlug || null,
    celebrantName1: draft.celebrantName1?.trim() || null,
    celebrantName2: draft.celebrantName2?.trim() || null,
    dateLabel: dateIso ? shortMotherDateLabel(dateIso) : null,
    timeLabel: timeRaw ? formatEssentielTimeLabel(timeRaw) : null,
    location: draft.location?.trim() || draft.locationAddress?.trim() || null,
  };
}
