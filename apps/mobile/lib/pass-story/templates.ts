import type { PassStoryFamily, PassStoryInput } from '@/lib/pass-story/types';

const MARIAGE_HINT =
  /\b(mariage|wedding|mariés|maries|mariée|mariee|épousailles|epousailles)\b/i;

export function resolvePassStoryFamily(input: PassStoryInput): PassStoryFamily {
  const slug = (input.categorySlug ?? '').trim().toLowerCase();
  if (slug === 'mariage') return 'mariage';
  if (MARIAGE_HINT.test(input.eventTitle)) return 'mariage';
  return 'generic';
}

export function formatPassStoryDate(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC', // heure de Dakar
  });
}

export function formatPassStoryTime(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}
