import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { syncTitleFromCategoryIdentity } from '@/lib/create-category-identity';
import type { ExperienceCreateDraft } from '@/types/experience-create';

export function defaultEventDateIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function defaultEventTime(): string {
  return '20:00';
}

function firstNamePart(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name.trim();
}

/** Titre proposé depuis catégorie + identité — sans écraser un titre personnalisé. */
export function suggestEventTitle(
  draft: Pick<
    ExperienceCreateDraft,
    | 'categorySlug'
    | 'categoryLabel'
    | 'celebrantName1'
    | 'celebrantName2'
    | 'organizer'
    | 'title'
  >,
): string {
  const fromIdentity = syncTitleFromCategoryIdentity(draft as ExperienceCreateDraft);
  if (fromIdentity.title?.trim()) return fromIdentity.title.trim();

  const label = draft.categoryLabel?.trim() ?? '';
  const n1 = draft.celebrantName1?.trim() ?? '';
  const n2 = draft.celebrantName2?.trim() ?? '';
  const org = draft.organizer?.trim() ?? '';

  if (label && n1) {
    if (/mariage/i.test(label)) return `Mariage de ${firstNamePart(n1)}${n2 ? ` & ${firstNamePart(n2)}` : ''}`;
    if (/bapt|communion|baby shower/i.test(label)) return `${label} de ${n1}`;
    if (/anniversaire/i.test(label)) return `Anniversaire de ${firstNamePart(n1)}`;
    if (/mawlid|iftar|veillée|retraite|relig/i.test(label)) return n1 ? `${label} — ${n1}` : label;
    if (/gala|dîner|cocktail|soirée|vip/i.test(label)) return n1 ? `${label} · ${n1}` : label;
    if (/conférence|séminaire|forum|business|entreprise/i.test(label)) {
      return org ? `${label} — ${org}` : n1 ? `${label} — ${n1}` : label;
    }
    return `${label}${n1 ? ` — ${n1}` : ''}`;
  }

  if (label) return label;
  if (n1) return n1;
  if (org) return org;
  return '';
}

export function essentielSmartDefaults(
  draft: ExperienceCreateDraft,
): Partial<ExperienceCreateDraft> {
  const patch: Partial<ExperienceCreateDraft> = {};
  if (!draft.date?.trim()) patch.date = defaultEventDateIso();
  if (!draft.time?.trim()) patch.time = defaultEventTime();
  if (!draft.title?.trim()) {
    const suggested = suggestEventTitle(draft);
    if (suggested) patch.title = suggested;
  }
  return patch;
}

export function formatEssentielDateLabel(iso: string): string {
  if (!iso.trim()) return 'Choisir une date';
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function parseEssentielDate(iso: string): Date {
  const d = new Date(`${iso}T12:00:00`);
  return Number.isNaN(d.getTime()) ? new Date() : d;
}

export function parseEssentielTime(time: string): Date {
  const [h, m] = time.split(':').map((v) => Number.parseInt(v, 10));
  const d = new Date();
  d.setHours(Number.isFinite(h) ? h : 20, Number.isFinite(m) ? m : 0, 0, 0);
  return d;
}

export function formatEssentielTimeLabel(time: string): string {
  if (!time.trim()) return '20:00';
  const d = parseEssentielTime(time);
  return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

export function timeToHHMM(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export function dateToIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function isEssentielComplete(input: {
  title: string;
  date: string;
  categorySlug?: CreativeCategorySlug | '';
}): boolean {
  return Boolean(input.title.trim() && input.date.trim() && input.categorySlug);
}
