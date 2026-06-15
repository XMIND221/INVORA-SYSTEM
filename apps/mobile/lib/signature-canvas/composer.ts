import type { ArtDirection, ComposedHeadline, ComposedSignature, SignatureComposerInput } from '@/lib/signature-canvas/types';

const MONTHS_FR = [
  'JANVIER', 'FÉVRIER', 'MARS', 'AVRIL', 'MAI', 'JUIN',
  'JUILLET', 'AOÛT', 'SEPTEMBRE', 'OCTOBRE', 'NOVEMBRE', 'DÉCEMBRE',
];

function capitalizeWord(w: string): string {
  if (!w) return w;
  return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
}

function parseHeadline(title: string): ComposedHeadline {
  const raw = title.trim() || 'Votre événement';
  const amp = raw.match(/^(.+?)\s*(?:&|\+|\/)\s*(.+)$/i);
  if (amp) {
    return {
      mode: 'couple',
      line1: capitalizeWord(amp[1]!.trim()),
      connector: '&',
      line2: capitalizeWord(amp[2]!.trim()),
    };
  }
  const et = raw.match(/^(.+?)\s+et\s+(.+)$/i);
  if (et) {
    return {
      mode: 'couple',
      line1: capitalizeWord(et[1]!.trim()),
      connector: 'et',
      line2: capitalizeWord(et[2]!.trim()),
    };
  }
  return { mode: 'single', text: raw };
}

function formatEyebrow(dateLabel?: string, location?: string): string {
  const parts: string[] = [];
  if (dateLabel?.trim()) {
    parts.push(dateLabel.trim().toUpperCase().replace(/\s*·\s*/g, ' · '));
  }
  if (location?.trim()) {
    const loc = location.split('·').pop()?.trim() ?? location.trim();
    parts.push(loc.toUpperCase());
  }
  return parts.join(' · ') || 'CÉLÉBRATION · INVORA';
}

function formatMeta(dateLabel?: string, location?: string, locationAddress?: string): string {
  const loc = locationAddress?.trim() || location?.trim() || '';
  if (dateLabel && loc) return `${dateLabel.trim()} · ${loc}`;
  return dateLabel?.trim() || loc || '';
}

/** Données draft → champs typographiques (photo requise en amont) */
export function composeSignature(
  input: SignatureComposerInput,
  artDirection: ArtDirection,
): ComposedSignature | null {
  const photo = input.coverUri?.trim();
  if (!photo) return null;

  const headline = parseHeadline(input.title);
  const subline =
    input.subtitle?.trim() ||
    artDirection.tagline ||
    'Célébrons ce moment ensemble';

  return {
    eyebrow: formatEyebrow(input.dateLabel, input.location),
    headline,
    subline,
    meta: formatMeta(input.dateLabel, input.location, input.locationAddress),
    footer: artDirection.badge ?? `KIT ${String(artDirection.kitIndex).padStart(2, '0')} · INVORA`,
    photoUri: photo,
  };
}

export function formatEventDatePremium(dateStr?: string): string {
  if (!dateStr?.trim()) return '';
  const iso = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) {
    const day = Number(iso[3]);
    const month = MONTHS_FR[Number(iso[2]) - 1] ?? '';
    return `${day} ${month} ${iso[1]}`;
  }
  return dateStr.trim().toUpperCase();
}
