import { splitBuyerName } from './buyer-identity';

export const SENEGAL_CITIES = [
  'Dakar',
  'Thiès',
  'Saint-Louis',
  'Mbour',
  'Saly',
  'Rufisque',
  'Gorée',
  'Touba',
  'Kaolack',
  'Ziguinchor',
] as const;

export const OPENING_HOUR_PRESETS = [
  { label: 'Mar–Dim 10–19h', value: 'Mar – Dim · 10h – 19h' },
  { label: 'Lun–Ven 9–18h', value: 'Lun – Ven · 9h – 18h' },
  { label: 'Tous les jours 9–22h', value: 'Tous les jours · 9h – 22h' },
] as const;

export function profileContactFill(
  profile?: { full_name?: string | null; email?: string | null; phone?: string | null } | null,
  authEmail?: string | null,
): { email: string; phone: string; firstName: string; lastName: string } {
  const name = splitBuyerName(profile?.full_name ?? '');
  return {
    email: profile?.email?.trim() || authEmail?.trim() || '',
    phone: profile?.phone?.trim() || '',
    firstName: name.firstName,
    lastName: name.lastName,
  };
}

/** Si le nom public est vide ou encore égal à l’ancien nom officiel, suivre le nouveau. */
export function syncPublicName(
  official: string,
  publicName: string,
  previousOfficial: string,
): string {
  const pub = publicName.trim();
  if (!pub || pub === previousOfficial.trim()) return official;
  return publicName;
}

export function fillIfEmpty(current: string, suggestion: string): string {
  return current.trim() ? current : suggestion;
}

export function normalizeWebsite(raw: string): string {
  const value = raw.trim();
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) return value;
  if (value.includes('.')) return `https://${value.replace(/^\/+/, '')}`;
  return value;
}

export function normalizeSocialHandle(raw: string): string {
  return raw
    .trim()
    .replace(/^@+/, '')
    .replace(/^https?:\/\/(www\.)?(instagram|facebook)\.com\//i, '')
    .replace(/\/$/, '');
}
