import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { normalizeCategorySlug } from '@/lib/creative-categories';
import {
  guestAccessCodes,
  guestLabelForCategory,
} from '@/lib/category-event-matrix';
import {
  cloneParticipantRoles,
  defaultVendrePriceForCode,
  type AccessTypeItem,
} from '@/lib/access-types';
import {
  inviterAccessLabel,
  teamBadgeLabel,
  vendreTicketLabel,
} from '@/lib/invora-supports';
import { teamCodesForCategory } from '@/lib/team-presets';
import type { ExperienceUniverse } from '@/types/experience-create';

type Profile = {
  guestCodes: string[];
  teamCodes: string[];
  /** Libellé invité en univers INVITER */
  guestLabel?: string;
};

const LABEL_OVERRIDES: Record<string, string> = {
  invited: 'Invité',
  backstage: 'Backstage',
  loge: 'Loge',
};

function teamCodesForGuestList(guestCodes: string[], categorySlug: CreativeCategorySlug): string[] {
  const privateTeam = teamCodesForCategory(categorySlug);
  const allowed = privateTeam.filter((code) => !guestCodes.includes(code));
  return allowed.length > 0 ? allowed : teamCodesForCategory(categorySlug).filter((code) => !guestCodes.includes(code));
}

function profileFor(
  universe: ExperienceUniverse,
  categorySlug: CreativeCategorySlug,
): Profile {
  const slug = normalizeCategorySlug(categorySlug);
  const guestCodes = guestAccessCodes(universe, slug);
  const fallbackCodes =
    guestCodes.length > 0
      ? guestCodes
      : universe === 'vendre'
        ? ['standard', 'staff']
        : ['standard'];
  return {
    guestCodes: fallbackCodes,
    teamCodes: teamCodesForGuestList(fallbackCodes, slug),
    guestLabel: guestLabelForCategory(universe, slug),
  };
}

function displayGroup(
  code: string,
  guestCodes: string[],
  teamCodes: string[],
  template: AccessTypeItem,
): 'guest' | 'team' {
  if (guestCodes.includes(code)) return 'guest';
  if (teamCodes.includes(code)) return 'team';
  return template.group;
}

function labelFor(
  code: string,
  universe: ExperienceUniverse,
  group: 'guest' | 'team',
  guestLabel?: string,
): string {
  if (group === 'team') return teamBadgeLabel(code);
  if (universe === 'vendre') return vendreTicketLabel(code);
  if (code === 'standard' && guestLabel) return guestLabel;
  return inviterAccessLabel(code) ?? LABEL_OVERRIDES[code] ?? code;
}

/** Rôles autorisés pour une sous-catégorie — quantités à 0 par défaut.
 * INVITER : tous les types d'accès invités sont proposés ; l'organisateur active ceux qu'il veut.
 * VENDRE : reste filtré par le profil catégorie.
 */
export function participantRolesForCategory(
  universe: ExperienceUniverse,
  categorySlug: CreativeCategorySlug,
): AccessTypeItem[] {
  const profile = profileFor(universe, categorySlug);
  const templates = cloneParticipantRoles();

  if (universe === 'inviter') {
    const guests = templates
      .filter((r) => r.group === 'guest')
      .map((r) => ({
        ...r,
        group: 'guest' as const,
        label: labelFor(r.code, universe, 'guest', profile.guestLabel),
        enabled: false,
        quantity: 0,
      }));
    const teamAllowed = new Set(profile.teamCodes);
    const teams = templates
      .filter((r) => r.group === 'team' && teamAllowed.has(r.code))
      .map((r) => ({
        ...r,
        group: 'team' as const,
        label: labelFor(r.code, universe, 'team', profile.guestLabel),
        enabled: false,
        quantity: 0,
      }));
    return [...guests, ...teams];
  }

  const allowed = new Set([...profile.guestCodes, ...profile.teamCodes]);
  return templates
    .filter((r) => allowed.has(r.code))
    .map((r) => ({
      ...r,
      group: displayGroup(r.code, profile.guestCodes, profile.teamCodes, r),
      label: labelFor(
        r.code,
        universe,
        displayGroup(r.code, profile.guestCodes, profile.teamCodes, r),
        profile.guestLabel,
      ),
      enabled: false,
      quantity: 0,
    }));
}

/** Types invités uniquement — INVITER = catalogue complet */
export function guestRolesForCategory(
  universe: ExperienceUniverse,
  categorySlug: CreativeCategorySlug,
): AccessTypeItem[] {
  return participantRolesForCategory(universe, categorySlug).filter((r) => r.group === 'guest');
}

/** Active le premier type invité avec une quantité par défaut */
export function defaultParticipantRoles(
  universe: ExperienceUniverse,
  categorySlug: CreativeCategorySlug,
  capacity = 100,
): AccessTypeItem[] {
  const roles = participantRolesForCategory(universe, categorySlug);
  const firstGuest = roles.find((r) => r.group === 'guest');
  if (!firstGuest) return roles;

  return roles.map((r) => {
    if (r.code !== firstGuest.code) return r;
    const base = { ...r, enabled: true, quantity: capacity };
    if (universe === 'vendre') {
      return { ...base, priceFcfa: defaultVendrePriceForCode(r.code) };
    }
    return base;
  });
}

export function categoryAccessProfile(
  universe: ExperienceUniverse,
  categorySlug: CreativeCategorySlug,
): Profile {
  return profileFor(universe, categorySlug);
}

/** Profil matrice complet — capacité, layout carte, etc. */
export { categoryEventProfile, defaultCapacityForCategory } from '@/lib/category-event-matrix';
