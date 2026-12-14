import {
  defaultVendrePriceForCode,
  participantTotals,
  vendreSellableTicketRoles,
} from '@/lib/access-types';
import { validateCategoryIdentity } from '@/lib/create-category-identity';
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
  if (!draft.universe) errors.push('Choisissez INVITER ou VENDRE');
  return errors;
}

export function validateGestionStep(draft: ExperienceCreateDraft): string[] {
  // Étape « Gestion » retirée (déc. 2026) : un événement sans choix est géré en solo.
  void draft;
  return [];
}

/** @deprecated alias intent */
export function validateIntentStep(draft: ExperienceCreateDraft): string[] {
  return validateCategoryStep(draft);
}

export function validatePhotoStep(draft: ExperienceCreateDraft): string[] {
  if (draft.coverUri || draft.photoSkipped) return [];
  return ['Ajoutez une photo ou utilisez le visuel catégorie'];
}

export function validateVariantStep(_draft: ExperienceCreateDraft): string[] {
  return [];
}

export function validateInfoStep(draft: ExperienceCreateDraft): string[] {
  const errors: string[] = [];
  errors.push(...validateCategoryIdentity(draft));
  if (draft.title.trim().length < 2) errors.push('Donnez un nom à votre expérience (2 caractères minimum)');
  if (!draft.date.trim()) errors.push('Indiquez la date de l\'événement');
  if (!toStartsAtIso(draft.date, draft.time)) errors.push('Date ou heure incorrecte');
  return errors;
}

export function validateLocationStep(draft: ExperienceCreateDraft, express = false): string[] {
  if (draft.locationPending || express) return [];
  const errors: string[] = [];
  const loc = draft.locationAddress.trim() || draft.location.trim();
  if (!loc) errors.push('Sélectionnez ou saisissez un lieu');
  if (draft.locationLat == null || draft.locationLng == null) {
    errors.push('Confirmez le lieu via la carte, votre position ou une adresse');
  }
  return errors;
}

export function validateEssentielStep(draft: ExperienceCreateDraft, express = false): string[] {
  return [
    ...validateInfoStep(draft),
    ...validateLocationStep(draft, express),
    ...validatePhotoStep(draft),
  ];
}

export function validateParticipantsStep(draft: ExperienceCreateDraft): string[] {
  const errors: string[] = [];
  if (draft.universe === 'vendre') {
    const sellable = vendreSellableTicketRoles(draft.participantRoles);
    if (sellable.length === 0) {
      errors.push('Activez au moins un type de billet avec un prix (min. 100 FCFA)');
    }
    for (const role of draft.participantRoles.filter((r) => r.group === 'guest' && r.quantity > 0)) {
      const price = role.priceFcfa ?? defaultVendrePriceForCode(role.code);
      if (price > 0 && price < 100) {
        errors.push(`Prix invalide pour ${role.label} (min. 100 FCFA)`);
      }
    }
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
    ...validateEssentielStep(draft, false),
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
