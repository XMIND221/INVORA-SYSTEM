import type { EventManagementMode } from '@/lib/event-management-mode';
import type { ExperienceCreateDraft } from '@/types/experience-create';

export type EventCreateMetadata = {
  categoryLabel?: string;
  organizer?: string;
  celebrantName1?: string;
  celebrantName2?: string;
  managementMode?: EventManagementMode;
  photoSkipped?: boolean;
  packThemeColor?: string;
  packThemeName?: string;
  subtitle?: string;
  dressCode?: string;
  guestNotes?: string;
  categorySlug?: string;
  /** Création rapide (chat) — 2 crédits / invitation et 2 000 FCFA une fois. */
  briefTariff?: boolean;
  /** Style d’affiche choisi à l’étape 4 (montré à l’invité). */
  posterStyle?: string;
};

const TAG_RE = /\[([a-z_]+):([^\]]*)\]/gi;

function tag(key: string, value: string): string {
  const safe = value.trim().replace(/\]/g, '');
  if (!safe) return '';
  return `[${key}:${safe}]`;
}

/** Ajoute les métadonnées création dans la description événement (lecture hub). */
export function serializeCreateMetadataInDescription(
  draft: ExperienceCreateDraft,
  descriptionBody: string,
): string {
  const tags = [
    draft.categoryLabel?.trim() ? tag('category_label', draft.categoryLabel) : '',
    draft.categorySlug?.trim() ? tag('category_slug', draft.categorySlug) : '',
    draft.organizer?.trim() ? tag('organizer', draft.organizer) : '',
    draft.celebrantName1?.trim() ? tag('celebrant1', draft.celebrantName1) : '',
    draft.celebrantName2?.trim() ? tag('celebrant2', draft.celebrantName2) : '',
    draft.managementMode ? tag('management', draft.managementMode) : '',
    draft.photoSkipped ? tag('photo_skipped', '1') : '',
    draft.packThemeColor?.trim() ? tag('pack_theme', draft.packThemeColor) : '',
    draft.packThemeName?.trim() ? tag('pack_theme_name', draft.packThemeName) : '',
    draft.subtitle?.trim() ? tag('subtitle', draft.subtitle) : '',
    draft.dressCode?.trim() ? tag('dress_code', draft.dressCode) : '',
    draft.guestNotes?.trim() ? tag('guest_notes', draft.guestNotes) : '',
    draft.briefTariff ? tag('brief_tariff', '1') : '',
    draft.posterStyle?.trim() ? tag('poster_style', draft.posterStyle) : '',
  ].filter(Boolean);

  const base = descriptionBody.trim();
  if (tags.length === 0) return base;
  return base ? `${base}\n${tags.join('\n')}` : tags.join('\n');
}

export function parseEventCreateMetadata(
  description: string | null | undefined,
): EventCreateMetadata {
  const meta: EventCreateMetadata = {};
  if (!description?.trim()) return meta;

  for (const match of description.matchAll(TAG_RE)) {
    const key = String(match[1] ?? '').toLowerCase();
    const value = String(match[2] ?? '').trim();
    if (!value) continue;
    switch (key) {
      case 'category_label':
        meta.categoryLabel = value;
        break;
      case 'category_slug':
        meta.categorySlug = value;
        break;
      case 'organizer':
        meta.organizer = value;
        break;
      case 'celebrant1':
        meta.celebrantName1 = value;
        break;
      case 'celebrant2':
        meta.celebrantName2 = value;
        break;
      case 'management':
        if (value === 'solo' || value === 'collaborative') meta.managementMode = value;
        break;
      case 'photo_skipped':
        meta.photoSkipped = value === '1' || value.toLowerCase() === 'true';
        break;
      case 'pack_theme':
        meta.packThemeColor = value;
        break;
      case 'pack_theme_name':
        meta.packThemeName = value;
        break;
      case 'subtitle':
        meta.subtitle = value;
        break;
      case 'dress_code':
        meta.dressCode = value;
        break;
      case 'guest_notes':
        meta.guestNotes = value;
        break;
      case 'brief_tariff':
        meta.briefTariff = value === '1' || value.toLowerCase() === 'true';
        break;
      case 'poster_style':
        meta.posterStyle = value;
        break;
      default:
        break;
    }
  }

  const legacyCategory = description
    .split('\n')
    .map((line) => line.trim())
    .find((line) => /^\[[^\]:]+\]$/.test(line));
  if (!meta.categoryLabel && legacyCategory) {
    meta.categoryLabel = legacyCategory.slice(1, -1);
  }

  return meta;
}

export function managementModeLabel(mode: EventManagementMode | undefined): string {
  return mode === 'collaborative' ? 'Collaboratif' : 'Solo';
}
