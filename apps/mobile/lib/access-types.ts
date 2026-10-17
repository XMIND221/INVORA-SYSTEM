import { isCustomAccessCode } from '@/lib/access-type-theme';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { supabase } from '@/lib/supabase';

export type AccessTypeItem = {
  code: string;
  label: string;
  group: 'guest' | 'team';
  enabled: boolean;
  quantity: number;
  icon: InvoraIconName;
  defaultQty: number;
  /** VENDRE — prix public FCFA pour ce type de billet */
  priceFcfa?: number;
};

/** Prix par défaut VENDRE — chaque type a son propre tarif */
export const VENDRE_DEFAULT_PRICES: Record<string, number> = {
  standard: 5_000,
  vip: 15_000,
  vvip: 35_000,
  backstage: 25_000,
  loge: 45_000,
  press: 0,
  staff: 0,
  artist: 12_000,
  famille: 5_000,
};

export function defaultVendrePriceForCode(code: string): number {
  return VENDRE_DEFAULT_PRICES[code] ?? 5_000;
}

export function vendreTotalTicketStock(roles: AccessTypeItem[]): number {
  return roles
    .filter((r) => r.group === 'guest' && r.quantity > 0)
    .reduce((sum, r) => sum + r.quantity, 0);
}

/** Prix d'appel Mother Card — le plus bas parmi les billets en vente */
export function vendreEntryPriceFcfa(roles: AccessTypeItem[]): number {
  const prices = roles
    .filter((r) => r.group === 'guest' && r.quantity > 0)
    .map((r) => r.priceFcfa ?? defaultVendrePriceForCode(r.code))
    .filter((p) => p >= 100);
  return prices.length > 0 ? Math.min(...prices) : 0;
}

export function vendrePotentialRevenue(roles: AccessTypeItem[]): number {
  return roles
    .filter((r) => r.group === 'guest' && r.quantity > 0)
    .reduce((sum, r) => {
      const price = r.priceFcfa ?? defaultVendrePriceForCode(r.code);
      return price >= 100 ? sum + price * r.quantity : sum;
    }, 0);
}

/** Types invités vendables à la publication (prix ≥ 100 FCFA) */
export function vendreSellableTicketRoles(roles: AccessTypeItem[]): AccessTypeItem[] {
  return roles.filter((r) => {
    if (r.group !== 'guest' || r.quantity < 1) return false;
    const price = r.priceFcfa ?? defaultVendrePriceForCode(r.code);
    return price >= 100;
  });
}

export function syncVendreDraftTotals(roles: AccessTypeItem[]): {
  ticketQuantity: string;
  ticketPriceFcfa: string;
  capacity: string;
} {
  const total = vendreTotalTicketStock(roles);
  const entry = vendreEntryPriceFcfa(roles);
  return {
    ticketQuantity: String(total),
    ticketPriceFcfa: entry > 0 ? String(entry) : '',
    capacity: String(Math.max(total, 1)),
  };
}

/** Cartes d'accès INVITER autorisées (aperçu & configuration) */
export const INVITER_GUEST_TYPE_CODES = ['standard', 'vip', 'press', 'staff', 'famille'] as const;

export type InviterGuestTypeCode = (typeof INVITER_GUEST_TYPE_CODES)[number];

export const PARTICIPANT_ROLES: AccessTypeItem[] = [
  { code: 'standard', label: 'Invité', group: 'guest', enabled: false, quantity: 0, icon: 'people', defaultQty: 100 },
  { code: 'famille', label: 'Famille', group: 'guest', enabled: false, quantity: 0, icon: 'heart', defaultQty: 50 },
  { code: 'vip', label: 'VIP', group: 'guest', enabled: false, quantity: 0, icon: 'star', defaultQty: 25 },
  { code: 'vvip', label: 'VVIP', group: 'guest', enabled: false, quantity: 0, icon: 'diamond', defaultQty: 10 },
  { code: 'participant', label: 'Participant', group: 'guest', enabled: false, quantity: 0, icon: 'people', defaultQty: 40 },
  { code: 'press', label: 'Presse', group: 'team', enabled: false, quantity: 0, icon: 'newspaper', defaultQty: 15 },
  { code: 'staff', label: 'Staff', group: 'guest', enabled: false, quantity: 0, icon: 'briefcase', defaultQty: 6 },
  { code: 'conferencier', label: 'Conférencier', group: 'guest', enabled: false, quantity: 0, icon: 'megaphone', defaultQty: 8 },
  { code: 'formateur', label: 'Formateur', group: 'guest', enabled: false, quantity: 0, icon: 'briefcase', defaultQty: 8 },
  { code: 'jury', label: 'Jury', group: 'guest', enabled: false, quantity: 0, icon: 'ribbon', defaultQty: 8 },
  { code: 'autorite', label: 'Autorité', group: 'guest', enabled: false, quantity: 0, icon: 'business', defaultQty: 6 },
  { code: 'organization', label: 'Organisation', group: 'team', enabled: false, quantity: 0, icon: 'business', defaultQty: 4 },
  { code: 'security', label: 'Sécurité', group: 'team', enabled: false, quantity: 0, icon: 'shield', defaultQty: 4 },
  { code: 'scanner', label: 'Scanner', group: 'team', enabled: false, quantity: 0, icon: 'qr-code', defaultQty: 3 },
  { code: 'reception', label: 'Accueil', group: 'team', enabled: false, quantity: 0, icon: 'log-in', defaultQty: 4 },
  { code: 'photographer', label: 'Photographe', group: 'team', enabled: false, quantity: 0, icon: 'camera', defaultQty: 2 },
  { code: 'videographer', label: 'Vidéaste', group: 'team', enabled: false, quantity: 0, icon: 'videocam', defaultQty: 2 },
  { code: 'technician', label: 'Technique', group: 'team', enabled: false, quantity: 0, icon: 'construct', defaultQty: 3 },
  { code: 'partner', label: 'Partenaire', group: 'team', enabled: false, quantity: 0, icon: 'business', defaultQty: 12 },
  { code: 'sponsor', label: 'Sponsor', group: 'team', enabled: false, quantity: 0, icon: 'pricetags', defaultQty: 8 },
  { code: 'volunteer', label: 'Bénévole', group: 'team', enabled: false, quantity: 0, icon: 'heart', defaultQty: 6 },
];

/** @deprecated legacy toggles */
export const GUEST_ACCESS_TYPES: AccessTypeItem[] = PARTICIPANT_ROLES.filter((r) => r.group === 'guest');
export const TEAM_ACCESS_TYPES: AccessTypeItem[] = PARTICIPANT_ROLES.filter((r) => r.group === 'team');

export function inviterGuestRoleTemplates(guestCodes?: readonly string[]): AccessTypeItem[] {
  const codes = guestCodes ?? INVITER_GUEST_TYPE_CODES;
  return codes.map((code) => {
    const template = PARTICIPANT_ROLES.find((r) => r.code === code);
    return template
      ? { ...template, group: 'guest' as const }
      : { code, label: code, group: 'guest' as const, enabled: false, quantity: 0, icon: 'people', defaultQty: 10 };
  });
}

export function isInviterGuestTypeCode(code: string): code is InviterGuestTypeCode {
  return (INVITER_GUEST_TYPE_CODES as readonly string[]).includes(code);
}

export function cloneParticipantRoles(): AccessTypeItem[] {
  return PARTICIPANT_ROLES.map((r) => ({ ...r }));
}

export function participantTotals(roles: AccessTypeItem[]) {
  const guest = roles.filter((r) => r.group === 'guest' && r.quantity > 0);
  const team = roles.filter((r) => r.group === 'team' && r.quantity > 0);
  const guestTotal = guest.reduce((s, r) => s + r.quantity, 0);
  const teamTotal = team.reduce((s, r) => s + r.quantity, 0);
  return { guestTotal, teamTotal, total: guestTotal + teamTotal, guest, team };
}

export function buildAccessTypesPayload(roles: AccessTypeItem[]): {
  guest: Array<{ code: string; label: string; group: string; enabled: boolean; quantity: number }>;
  team: Array<{ code: string; label: string; group: string; enabled: boolean; quantity: number }>;
} {
  const active = roles.filter((r) => r.quantity > 0);
  return {
    guest: active
      .filter((r) => r.group === 'guest')
      .map((r) => ({ code: r.code, label: r.label, group: r.group, enabled: true, quantity: r.quantity })),
    team: active
      .filter((r) => r.group === 'team')
      .map((r) => ({ code: r.code, label: r.label, group: r.group, enabled: true, quantity: r.quantity })),
  };
}

/** Applique une modification de quantité sur un rôle (crée la liste complète si besoin). */
export function patchAccessRole(
  roles: AccessTypeItem[],
  code: string,
  patch: { quantity?: number },
): AccessTypeItem[] {
  const base = roles.length > 0 ? roles : cloneParticipantRoles();
  const idx = base.findIndex((r) => r.code === code);
  if (idx === -1) {
    const template = PARTICIPANT_ROLES.find((r) => r.code === code);
    if (!template) return base;
    const quantity = patch.quantity ?? template.defaultQty ?? 1;
    return [...base, { ...template, quantity, enabled: quantity > 0 }];
  }
  return base.map((r) => {
    if (r.code !== code) return r;
    const quantity = patch.quantity ?? r.quantity;
    return { ...r, quantity, enabled: quantity > 0 };
  });
}

/** Fusionne les changements d'un groupe (guest|team) avec la config serveur — évite d'écraser l'autre groupe. */
export function mergeAccessRolesForSave(
  serverRoles: AccessTypeItem[],
  localRoles: AccessTypeItem[],
  group: 'guest' | 'team',
): AccessTypeItem[] {
  const base = serverRoles.length > 0 ? serverRoles : cloneParticipantRoles();
  const merged = base.map((sr) => {
    if (sr.group !== group) return sr;
    const local = localRoles.find((r) => r.code === sr.code);
    if (!local) return sr;
    return {
      ...sr,
      quantity: local.quantity,
      enabled: local.quantity > 0,
      label: local.label || sr.label,
    };
  });

  const baseCodes = new Set(merged.map((r) => r.code));
  for (const local of localRoles) {
    if (local.group !== group || baseCodes.has(local.code)) continue;
    if (local.quantity <= 0 && !local.enabled) continue;
    merged.push(local);
  }

  return merged;
}

/** @deprecated */
export function buildAccessTypesPayloadLegacy(
  guest: AccessTypeItem[],
  team: AccessTypeItem[],
) {
  return buildAccessTypesPayload([...guest, ...team]);
}

type ConfigEntry = {
  code: string;
  label: string;
  group?: string;
  enabled?: boolean;
  quantity?: number;
};

function roleFromUnknownCode(
  code: string,
  label: string,
  group: 'guest' | 'team',
  quantity: number,
): AccessTypeItem {
  const template = PARTICIPANT_ROLES.find((r) => r.code === code);
  if (template) {
    return {
      ...template,
      label: label || template.label,
      quantity,
      enabled: quantity > 0,
    };
  }
  return {
    code,
    label: label || code,
    group,
    enabled: quantity > 0,
    quantity,
    icon: isCustomAccessCode(code) ? 'sparkles' : 'people',
    defaultQty: quantity > 0 ? quantity : 10,
  };
}

/** Types invités configurés sur l'événement (catalogue + personnalisés). */
export function activeGuestRoles(roles: AccessTypeItem[]): AccessTypeItem[] {
  return roles.filter((r) => r.group === 'guest' && r.quantity > 0);
}

/** Badges équipe configurés sur l'événement (catalogue + personnalisés). */
export function activeTeamRoles(roles: AccessTypeItem[]): AccessTypeItem[] {
  return roles.filter((r) => r.group === 'team' && r.quantity > 0);
}

export async function loadParticipantRolesFromEvent(eventId: string): Promise<AccessTypeItem[]> {
  const { data, error } = await supabase
    .from('events')
    .select('access_types_config')
    .eq('id', eventId)
    .maybeSingle();

  if (error) throw error;

  const config = (data?.access_types_config ?? {}) as Record<string, ConfigEntry[]>;
  const roles = cloneParticipantRoles();
  const knownCodes = new Set(roles.map((r) => r.code));
  const extras: AccessTypeItem[] = [];

  const { data: typesData, error: typesError } = await supabase
    .from('access_types')
    .select('code, label, max_guests, description')
    .eq('event_id', eventId);

  if (typesError) throw typesError;

  const tableByCode = new Map(
    (typesData ?? []).map((t) => {
      const row = t as { code: string; label: string; max_guests: number | null; description?: string };
      return [
        String(row.code).toLowerCase(),
        {
          label: String(row.label ?? ''),
          maxGuests: Number(row.max_guests ?? 0),
          group: row.description === 'team' ? ('team' as const) : ('guest' as const),
        },
      ];
    }),
  );

  for (const group of ['guest', 'team'] as const) {
    for (const item of config[group] ?? []) {
      if (item.enabled === false) continue;
      const code = String(item.code).toLowerCase();
      const table = tableByCode.get(code);
      const qty = Math.max(Number(item.quantity ?? 0), table?.maxGuests ?? 0);
      const label = item.label || table?.label || code;
      const role = roles.find((r) => r.code === code);
      if (role) {
        role.quantity = qty;
        role.enabled = qty > 0;
        if (label) role.label = label;
        continue;
      }
      if (qty > 0 || table) {
        extras.push(roleFromUnknownCode(code, label, group, qty));
        knownCodes.add(code);
      }
    }
  }

  for (const [code, table] of tableByCode) {
    if (knownCodes.has(code)) continue;
    if (table.maxGuests <= 0) continue;
    extras.push(roleFromUnknownCode(code, table.label, table.group, table.maxGuests));
    knownCodes.add(code);
  }

  for (const role of roles) {
    const tableQty = tableByCode.get(role.code)?.maxGuests ?? 0;
    if (role.quantity === 0 && tableQty > 0) {
      role.quantity = tableQty;
      role.enabled = true;
      const tableLabel = tableByCode.get(role.code)?.label;
      if (tableLabel && !config.guest?.some((i) => i.code === role.code) && !config.team?.some((i) => i.code === role.code)) {
        role.label = tableLabel;
      }
    }
  }

  return [...roles, ...extras];
}
