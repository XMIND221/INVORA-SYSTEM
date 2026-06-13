import { participantTotals } from '@/lib/access-types';
import type { ExperienceCreateDraft } from '@/types/experience-create';

export function toStartsAtIso(date: string, time: string): string | undefined {
  const d = date.trim();
  if (!d) return undefined;
  const t = time.trim() || '20:00';
  const ms = Date.parse(`${d}T${t}:00`);
  if (Number.isNaN(ms)) return undefined;
  return new Date(ms).toISOString();
}

export function isoToDateTimeParts(iso: string | null | undefined): { date: string; time: string } {
  if (!iso) return { date: '', time: '20:00' };
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { date: '', time: '20:00' };
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  };
}

export function validateCategoryStep(draft: ExperienceCreateDraft): string[] {
  const errors: string[] = [];
  if (!draft.categorySlug) errors.push('Choisissez une catégorie pour continuer');
  return errors;
}

export function validatePhotoStep(_draft: ExperienceCreateDraft): string[] {
  return [];
}

export function validateVariantStep(draft: ExperienceCreateDraft): string[] {
  const errors: string[] = [];
  if (!draft.selectedVariant) errors.push('Choisissez un style visuel');
  return errors;
}

export function validateInfoStep(draft: ExperienceCreateDraft): string[] {
  const errors: string[] = [];
  if (draft.title.trim().length < 2) errors.push('Donnez un nom à votre expérience (2 caractères minimum)');
  if (!draft.date.trim()) errors.push('Indiquez la date de l\'événement');
  if (!toStartsAtIso(draft.date, draft.time)) errors.push('Date ou heure incorrecte');
  return errors;
}

export function validateLocationStep(draft: ExperienceCreateDraft): string[] {
  const errors: string[] = [];
  const loc = draft.locationAddress.trim() || draft.location.trim();
  if (!loc) errors.push('Sélectionnez ou saisissez un lieu');
  if (draft.locationLat == null || draft.locationLng == null) {
    errors.push('Confirmez le lieu via la carte, votre position ou une adresse');
  }
  return errors;
}

export function validateParticipantsStep(draft: ExperienceCreateDraft): string[] {
  const errors: string[] = [];
  if (draft.universe === 'vendre') {
    const price = parseInt(draft.ticketPriceFcfa.replace(/\s/g, ''), 10);
    const qty = parseInt(draft.ticketQuantity, 10);
    if (!price || price < 100) errors.push('Indiquez un prix billet valide (min. 100 FCFA)');
    if (!qty || qty < 1) errors.push('Indiquez une quantité de billets');
    return errors;
  }
  const { total } = participantTotals(draft.participantRoles);
  if (total < 1) errors.push('Ajoutez au moins un participant ou membre d\'équipe');
  return errors;
}

/** @deprecated alias participants */
export function validateAccessStep(draft: ExperienceCreateDraft): string[] {
  return validateParticipantsStep(draft);
}

export function validatePreviewStep(draft: ExperienceCreateDraft): string[] {
  return [
    ...validateCategoryStep(draft),
    ...validateInfoStep(draft),
    ...validateLocationStep(draft),
    ...validateParticipantsStep(draft),
    ...validateVariantStep(draft),
  ];
}

/** @deprecated alias */
export function validateConfigStep(draft: ExperienceCreateDraft): string[] {
  return validateParticipantsStep(draft);
}

export function defaultVisibility(universe: ExperienceCreateDraft['universe']) {
  return universe === 'vendre' ? 'public' : 'private';
}
