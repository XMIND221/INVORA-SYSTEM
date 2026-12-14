import { categoryIdentityConfig } from '@/lib/create-category-identity';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import {
  formatPassStoryDate,
  resolvePassStoryFamily,
} from './templates';
import type { PassStory, PassStoryInput, PassStorySlide } from './types';
import type { DigitalPass } from '../../types/digital-pass';
import { parseEventCreateMetadata } from '../event-create-metadata';

function nonEmpty(...parts: Array<string | null | undefined>): string[] {
  return parts.map((p) => (p ?? '').trim()).filter(Boolean);
}

function noteLines(value: string | null | undefined): string[] {
  return (value ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function hostLine(input: PassStoryInput): string | null {
  const identity = categoryIdentityConfig((input.categorySlug ?? '') as CreativeCategorySlug | '');
  const names = [input.celebrantName1, input.celebrantName2]
    .map((name) => name?.trim() || '')
    .filter(Boolean);
  if (names.length) {
    const onlyOrganizer = identity.fields.length === 1 && identity.fields[0]?.key === 'organizer';
    const label = onlyOrganizer ? 'Organisé par' : identity.sectionLabel;
    return `${label} · ${names.join(' et ')}`;
  }
  const organizer = input.organizerName?.trim();
  return organizer ? `Organisé par · ${organizer}` : null;
}

/** Ce que l’invité doit lire : uniquement les informations réellement saisies. */
function buildGuestSlides(input: PassStoryInput): PassStorySlide[] {
  const when = formatPassStoryDate(input.startsAt);
  const place = input.location?.trim() || null;
  const cover = input.coverUrl?.trim() || null;
  const subtitle = input.subtitle?.trim() || null;
  const dress = input.dressCode?.trim() || null;
  const notes = noteLines(input.guestNotes);

  const slides: PassStorySlide[] = [
    {
      id: 'card',
      required: true,
      eyebrow: 'Votre accès',
      title: input.eventTitle || 'Événement',
      lines: nonEmpty(input.holderName, input.accessTypeLabel),
      mood: 'card',
      coverUrl: cover,
    },
    {
      id: 'when_where',
      eyebrow: 'L’événement',
      title: input.eventTitle || 'Événement',
      lines: nonEmpty(subtitle, hostLine(input), when, place),
      mood: 'neutral',
      coverUrl: cover,
      mapsQuery: place,
    },
  ];

  if (notes.length) {
    slides.push({
      id: 'practical',
      eyebrow: 'À savoir',
      title: 'Pour vous',
      lines: notes,
      mood: 'neutral',
      coverUrl: cover,
    });
  }

  if (dress) {
    slides.push({
      id: 'dress',
      eyebrow: 'Tenue',
      title: dress,
      lines: [dress],
      mood: 'dress',
      coverUrl: cover,
    });
  }

  return slides;
}

/** Drop empty context slides (never drop card). */
export function filterPassStorySlides(slides: PassStorySlide[]): PassStorySlide[] {
  return slides.filter((s) => {
    if (s.required || s.id === 'card' || s.id === 'when_where') return s.title.trim().length > 0;
    return s.title.trim().length > 0 && s.lines.some((l) => l.trim().length > 0);
  });
}

export function buildPassStory(input: PassStoryInput): PassStory {
  const family = resolvePassStoryFamily(input);
  const raw = buildGuestSlides(input);
  return { family, slides: filterPassStorySlides(raw) };
}

export function buildPassStoryFromDigitalPass(pass: DigitalPass): PassStory {
  const meta = parseEventCreateMetadata(pass.event.description);
  return buildPassStory({
    eventTitle: pass.event.title,
    startsAt: pass.event.startsAt,
    location: pass.event.location,
    coverUrl: pass.event.coverUrl,
    organizerName: pass.event.organizerName || meta.organizer,
    holderName: pass.holderName,
    accessTypeLabel: pass.accessTypeLabel,
    categorySlug: pass.event.categorySlug || null,
    subtitle: pass.event.subtitle || meta.subtitle || null,
    dressCode: pass.event.dressCode || meta.dressCode || null,
    guestNotes: pass.event.guestNotes || meta.guestNotes || null,
    celebrantName1: pass.event.celebrantName1 || meta.celebrantName1 || null,
    celebrantName2: pass.event.celebrantName2 || meta.celebrantName2 || null,
  });
}
