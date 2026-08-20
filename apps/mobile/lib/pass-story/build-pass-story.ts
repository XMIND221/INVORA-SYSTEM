import {
  formatPassStoryDate,
  formatPassStoryTime,
  resolvePassStoryFamily,
} from '@/lib/pass-story/templates';
import type { PassStory, PassStoryInput, PassStorySlide } from '@/lib/pass-story/types';
import type { DigitalPass } from '@/types/digital-pass';
import { parseEventCreateMetadata } from '@/lib/event-create-metadata';

function nonEmpty(...parts: Array<string | null | undefined>): string[] {
  return parts.map((p) => (p ?? '').trim()).filter(Boolean);
}

function buildMariageSlides(input: PassStoryInput): PassStorySlide[] {
  const dateLabel = formatPassStoryDate(input.startsAt);
  const timeLabel = formatPassStoryTime(input.startsAt);
  const place = input.location?.trim() || null;
  const cover = input.coverUrl?.trim() || null;
  const notes = input.guestNotes?.trim() || null;
  const dress = input.dressCode?.trim() || null;

  const slides: PassStorySlide[] = [
    {
      id: 'card',
      required: true,
      eyebrow: 'Votre accès',
      title: input.eventTitle || 'Mariage',
      lines: nonEmpty(input.holderName, input.accessTypeLabel),
      mood: 'card',
      coverUrl: cover,
    },
    {
      id: 'ceremony',
      eyebrow: 'Cérémonie',
      title: 'Le oui',
      lines: nonEmpty(
        timeLabel ? `À ${timeLabel}` : dateLabel,
        place ? `Lieu · ${place}` : 'Le lieu vous sera précisé par les hôtes',
      ),
      mood: 'ceremony',
      coverUrl: cover,
      mapsQuery: place,
    },
    {
      id: 'reception',
      eyebrow: 'Réception',
      title: 'La fête continue',
      lines: nonEmpty(
        notes || 'Cocktail & réception après la cérémonie',
        notes ? null : 'Suivez l’ambiance — les détails vivants sont avec vos hôtes',
      ),
      mood: 'reception',
      coverUrl: cover,
    },
  ];

  if (place) {
    slides.push({
      id: 'venue',
      eyebrow: 'Lieu',
      title: place,
      lines: nonEmpty(dateLabel, 'Ouvrir l’itinéraire'),
      mood: 'venue',
      coverUrl: cover,
      mapsQuery: place,
    });
  }

  slides.push({
    id: 'dress',
    eyebrow: 'Dress code & notes',
    title: dress || 'Élégance de soirée',
    lines: nonEmpty(
      dress ? null : 'Tenue habillée recommandée',
      input.organizerName
        ? `Avec toute l’affection — ${input.organizerName}`
        : 'Avec toute l’affection des mariés',
    ),
    mood: 'dress',
    coverUrl: cover,
  });

  return slides;
}

function buildGenericSlides(input: PassStoryInput): PassStorySlide[] {
  const dateLabel = formatPassStoryDate(input.startsAt);
  const timeLabel = formatPassStoryTime(input.startsAt);
  const place = input.location?.trim() || null;
  const cover = input.coverUrl?.trim() || null;
  const notes = input.guestNotes?.trim() || null;
  const dress = input.dressCode?.trim() || null;
  const subtitle = input.subtitle?.trim() || null;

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
      eyebrow: 'Quand & où',
      title: input.eventTitle || 'Rendez-vous',
      lines: nonEmpty(
        [dateLabel, timeLabel].filter(Boolean).join(' · ') || dateLabel,
        place,
        subtitle,
      ),
      mood: 'neutral',
      coverUrl: cover,
      mapsQuery: place,
    },
  ];

  const practical = nonEmpty(
    notes,
    dress ? `Dress code · ${dress}` : null,
    place ? 'Présentez votre QR à l’entrée' : null,
    input.organizerName ? `Organisé par ${input.organizerName}` : null,
  );
  if (practical.length) {
    slides.push({
      id: 'practical',
      eyebrow: 'Infos pratiques',
      title: 'À savoir',
      lines: practical,
      mood: 'neutral',
      coverUrl: cover,
      mapsQuery: place,
    });
  }

  return slides;
}

/** Drop empty context slides (never drop card). */
export function filterPassStorySlides(slides: PassStorySlide[]): PassStorySlide[] {
  return slides.filter((s) => {
    if (s.required || s.id === 'card') return true;
    return s.title.trim().length > 0 && s.lines.some((l) => l.trim().length > 0);
  });
}

export function buildPassStory(input: PassStoryInput): PassStory {
  const family = resolvePassStoryFamily(input);
  const raw = family === 'mariage' ? buildMariageSlides(input) : buildGenericSlides(input);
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
  });
}
