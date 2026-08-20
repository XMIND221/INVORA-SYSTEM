import type { PassStory, PassStoryInput, PassStorySlide } from "./types";

const MARIAGE_HINT =
  /\b(mariage|wedding|mariés|maries|mariée|mariee|épousailles|epousailles)\b/i;

function resolveFamily(input: PassStoryInput) {
  const slug = (input.categorySlug ?? "").trim().toLowerCase();
  if (slug === "mariage") return "mariage" as const;
  if (MARIAGE_HINT.test(input.eventTitle)) return "mariage" as const;
  return "generic" as const;
}

function nonEmpty(...parts: Array<string | null | undefined>): string[] {
  return parts.map((p) => (p ?? "").trim()).filter(Boolean);
}

function buildMariage(input: PassStoryInput): PassStorySlide[] {
  const dateLabel = input.dateLabel?.trim() || null;
  const place = input.location?.trim() || null;
  const cover = input.coverUrl?.trim() || null;
  const notes = input.guestNotes?.trim() || null;
  const dress = input.dressCode?.trim() || null;

  const slides: PassStorySlide[] = [
    {
      id: "card",
      required: true,
      eyebrow: "Votre accès",
      title: input.eventTitle || "Mariage",
      lines: nonEmpty(input.holderName, input.accessTypeLabel),
      mood: "card",
      coverUrl: cover,
    },
    {
      id: "ceremony",
      eyebrow: "Cérémonie",
      title: "Le oui",
      lines: nonEmpty(
        dateLabel,
        place ? `Lieu · ${place}` : "Le lieu vous sera précisé par les hôtes",
      ),
      mood: "ceremony",
      coverUrl: cover,
      mapsQuery: place,
    },
    {
      id: "reception",
      eyebrow: "Réception",
      title: "La fête continue",
      lines: nonEmpty(
        notes || "Cocktail & réception après la cérémonie",
        notes ? null : "Suivez l’ambiance — les détails vivants sont avec vos hôtes",
      ),
      mood: "reception",
      coverUrl: cover,
    },
  ];

  if (place) {
    slides.push({
      id: "venue",
      eyebrow: "Lieu",
      title: place,
      lines: nonEmpty(dateLabel, "Ouvrir l’itinéraire"),
      mood: "venue",
      coverUrl: cover,
      mapsQuery: place,
    });
  }

  slides.push({
    id: "dress",
    eyebrow: "Dress code & notes",
    title: dress || "Élégance de soirée",
    lines: nonEmpty(
      dress ? null : "Tenue habillée recommandée",
      input.organizerName
        ? `Avec toute l’affection — ${input.organizerName}`
        : "Avec toute l’affection des mariés",
    ),
    mood: "dress",
    coverUrl: cover,
  });

  return slides;
}

function buildGeneric(input: PassStoryInput): PassStorySlide[] {
  const dateLabel = input.dateLabel?.trim() || null;
  const place = input.location?.trim() || null;
  const cover = input.coverUrl?.trim() || null;
  const notes = input.guestNotes?.trim() || null;
  const dress = input.dressCode?.trim() || null;
  const subtitle = input.subtitle?.trim() || null;

  const slides: PassStorySlide[] = [
    {
      id: "card",
      required: true,
      eyebrow: "Votre accès",
      title: input.eventTitle || "Événement",
      lines: nonEmpty(input.holderName, input.accessTypeLabel),
      mood: "card",
      coverUrl: cover,
    },
    {
      id: "when_where",
      eyebrow: "Quand & où",
      title: input.eventTitle || "Rendez-vous",
      lines: nonEmpty(dateLabel, place, subtitle),
      mood: "neutral",
      coverUrl: cover,
      mapsQuery: place,
    },
  ];

  const practical = nonEmpty(
    notes,
    dress ? `Dress code · ${dress}` : null,
    place ? "Présentez votre QR à l’entrée" : null,
    input.organizerName ? `Organisé par ${input.organizerName}` : null,
  );
  if (practical.length) {
    slides.push({
      id: "practical",
      eyebrow: "Infos pratiques",
      title: "À savoir",
      lines: practical,
      mood: "neutral",
      coverUrl: cover,
      mapsQuery: place,
    });
  }

  return slides;
}

export function buildPassStory(input: PassStoryInput): PassStory {
  const family = resolveFamily(input);
  const raw = family === "mariage" ? buildMariage(input) : buildGeneric(input);
  const slides = raw.filter((s) => {
    if (s.required || s.id === "card") return true;
    return s.title.trim().length > 0 && s.lines.some((l) => l.trim().length > 0);
  });
  return { family, slides };
}
