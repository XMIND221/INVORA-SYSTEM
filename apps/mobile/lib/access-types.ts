import { supabase } from '@/lib/supabase';

export type AccessTypeItem = {
  code: string;
  label: string;
  group: 'guest' | 'team';
  enabled: boolean;
  quantity: number;
  icon: string;
  defaultQty: number;
};

/** Types invités affichés dans le hub INVITER (mariage, baptême, privé). */
export const INVITER_GUEST_TYPE_CODES = ['famille', 'standard', 'vip', 'press'] as const;

export type InviterGuestTypeCode = (typeof INVITER_GUEST_TYPE_CODES)[number];

export const PARTICIPANT_ROLES: AccessTypeItem[] = [
  { code: 'famille', label: 'Famille', group: 'guest', enabled: false, quantity: 0, icon: 'heart-outline', defaultQty: 50 },
  { code: 'standard', label: 'Standard', group: 'guest', enabled: false, quantity: 0, icon: 'people-outline', defaultQty: 100 },
  { code: 'vip', label: 'VIP', group: 'guest', enabled: false, quantity: 0, icon: 'star-outline', defaultQty: 25 },
  { code: 'vvip', label: 'VVIP', group: 'guest', enabled: false, quantity: 0, icon: 'diamond-outline', defaultQty: 10 },
  { code: 'sponsor', label: 'Sponsors', group: 'guest', enabled: false, quantity: 0, icon: 'pricetags-outline', defaultQty: 8 },
  { code: 'partner', label: 'Partenaires', group: 'guest', enabled: false, quantity: 0, icon: 'business-outline', defaultQty: 12 },
  { code: 'artist', label: 'Artistes', group: 'guest', enabled: false, quantity: 0, icon: 'musical-notes-outline', defaultQty: 6 },
  { code: 'press', label: 'Presse', group: 'guest', enabled: false, quantity: 0, icon: 'newspaper-outline', defaultQty: 15 },
  { code: 'staff', label: 'Staff', group: 'team', enabled: false, quantity: 0, icon: 'briefcase-outline', defaultQty: 6 },
  { code: 'security', label: 'Sécurité', group: 'team', enabled: false, quantity: 0, icon: 'shield-outline', defaultQty: 4 },
  { code: 'scanner', label: 'Scanner', group: 'team', enabled: false, quantity: 0, icon: 'qr-code-outline', defaultQty: 3 },
  { code: 'reception', label: 'Accueil', group: 'team', enabled: false, quantity: 0, icon: 'log-in-outline', defaultQty: 4 },
  { code: 'photographer', label: 'Photographe', group: 'team', enabled: false, quantity: 0, icon: 'camera-outline', defaultQty: 2 },
  { code: 'technician', label: 'Technicien', group: 'team', enabled: false, quantity: 0, icon: 'construct-outline', defaultQty: 3 },
];

/** @deprecated legacy toggles */
export const GUEST_ACCESS_TYPES: AccessTypeItem[] = PARTICIPANT_ROLES.filter((r) => r.group === 'guest');
export const TEAM_ACCESS_TYPES: AccessTypeItem[] = PARTICIPANT_ROLES.filter((r) => r.group === 'team');

export function inviterGuestRoleTemplates(): AccessTypeItem[] {
  return INVITER_GUEST_TYPE_CODES.map((code) => {
    const template = PARTICIPANT_ROLES.find((r) => r.code === code);
    return template ? { ...template } : { code, label: code, group: 'guest' as const, enabled: false, quantity: 0, icon: 'people-outline', defaultQty: 10 };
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
  return base.map((sr) => {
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

export async function loadParticipantRolesFromEvent(eventId: string): Promise<AccessTypeItem[]> {
  const { data, error } = await supabase
    .from('events')
    .select('access_types_config')
    .eq('id', eventId)
    .maybeSingle();

  if (error) throw error;

  const config = (data?.access_types_config ?? {}) as Record<string, ConfigEntry[]>;
  const roles = cloneParticipantRoles();

  const { data: typesData, error: typesError } = await supabase
    .from('access_types')
    .select('code, label, max_guests')
    .eq('event_id', eventId);

  if (typesError) throw typesError;

  const maxByCode = new Map(
    (typesData ?? []).map((t) => [
      String((t as { code: string }).code),
      Number((t as { max_guests: number | null }).max_guests ?? 0),
    ]),
  );

  for (const group of ['guest', 'team'] as const) {
    for (const item of config[group] ?? []) {
      if (item.enabled === false) continue;
      const code = String(item.code).toLowerCase();
      const role = roles.find((r) => r.code === code);
      if (!role) continue;
      const qty = Math.max(Number(item.quantity ?? 0), maxByCode.get(code) ?? 0);
      role.quantity = qty;
      role.enabled = qty > 0;
      if (item.label) role.label = item.label;
    }
  }

  for (const role of roles) {
    if (role.quantity === 0 && (maxByCode.get(role.code) ?? 0) > 0) {
      role.quantity = maxByCode.get(role.code)!;
      role.enabled = true;
    }
  }

  return roles;
}
