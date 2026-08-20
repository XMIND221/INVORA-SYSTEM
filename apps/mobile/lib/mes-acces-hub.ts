import type { AccessTypeItem } from '@/lib/access-types';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { accessRoleMeta } from '@/lib/access-role-meta';
import type { HubBilletsData, HubInvitationsData } from '@/types/hub-operations';

export type MesAccesRow = {
  code: string;
  label: string;
  accent: string;
  configured: number;
  issued: number;
  sent: number;
  used: number;
  pending: number;
  priceFcfa?: number;
  sold?: number;
  remaining?: number | null;
  ticketTypeId?: string;
  isActive?: boolean;
};

function normAccessCode(code: string): string {
  return code.trim().toLowerCase();
}

export function mesAccesRowsInviter(
  roles: AccessTypeItem[],
  invitations?: HubInvitationsData | null,
): MesAccesRow[] {
  const byRole = new Map(
    (invitations?.byRole ?? []).map((r) => [normAccessCode(r.code), r]),
  );

  const guestRoles = roles.filter((r) => r.group === 'guest');
  const seen = new Set<string>();

  const rows = guestRoles
    .filter((role) => {
      const issued = byRole.get(normAccessCode(role.code))?.total ?? 0;
      return role.quantity > 0 || issued > 0;
    })
    .map((role) => {
      const code = normAccessCode(role.code);
      seen.add(code);
      const meta = accessRoleMeta(role.code);
      const stats = byRole.get(code);
      return {
        code: role.code,
        label: role.label,
        accent: meta.accent,
        configured: role.quantity,
        issued: stats?.total ?? 0,
        sent: stats?.sent ?? 0,
        used: stats?.used ?? 0,
        pending: stats?.pending ?? 0,
      };
    });

  for (const stats of invitations?.byRole ?? []) {
    const code = normAccessCode(stats.code);
    if (seen.has(code) || stats.total <= 0) continue;
    const meta = accessRoleMeta(stats.code);
    rows.push({
      code: stats.code,
      label: stats.label,
      accent: meta.accent,
      configured: 0,
      issued: stats.total,
      sent: stats.sent,
      used: stats.used,
      pending: stats.pending,
    });
  }

  return rows;
}

export function mesAccesTotals(rows: MesAccesRow[], universe: 'inviter' | 'vendre') {
  if (universe === 'inviter') {
    const configured = rows.reduce((sum, row) => sum + row.configured, 0);
    const sent = rows.reduce((sum, row) => sum + row.sent, 0);
    const used = rows.reduce((sum, row) => sum + row.used, 0);
    return { configured, sent, used, remaining: Math.max(0, configured - sent), sold: 0 };
  }

  const sold = rows.reduce((sum, row) => sum + (row.sold ?? 0), 0);
  const stock = rows.reduce((sum, row) => sum + row.configured, 0);
  const remaining = rows.reduce(
    (sum, row) => sum + (typeof row.remaining === 'number' ? row.remaining : Math.max(0, row.configured - (row.sold ?? 0))),
    0,
  );
  return { configured: stock, sent: sold, used: 0, remaining, sold };
}

export function mesAccesRowsVendre(data: HubBilletsData | null | undefined): MesAccesRow[] {
  if (!data?.types?.length) return [];

  return data.types.map((t) => {
    const meta = accessRoleMeta(t.code);
    return {
      code: t.code,
      label: t.name,
      accent: meta.accent,
      configured: t.stock ?? 0,
      issued: t.sold,
      sent: t.sold,
      used: 0,
      pending: 0,
      priceFcfa: t.priceFcfa,
      sold: t.sold,
      remaining: t.remaining,
      ticketTypeId: t.id,
      isActive: t.isActive,
    };
  });
}

export type MesAccesAction = {
  id: string;
  label: string;
  subtitle: string;
  icon: InvoraIconName;
};

export function inviterActionsForAccess(): MesAccesAction[] {
  return [
    { id: 'add', label: 'Ajouter invités', subtitle: 'Saisie manuelle', icon: 'person-add' },
    { id: 'import', label: 'Importer contacts', subtitle: 'CSV · Excel · Carnet', icon: 'cloud-upload' },
    { id: 'distribute', label: 'Distribuer', subtitle: 'WhatsApp · Email · Lien privé', icon: 'paper-plane' },
    { id: 'confirmations', label: 'Voir confirmations', subtitle: 'Ouverts · Confirmés · Présents', icon: 'checkmark-done' },
    { id: 'remind', label: 'Relancer', subtitle: 'Invités sans réponse', icon: 'notifications' },
    { id: 'export', label: 'Exporter', subtitle: 'Liste & statuts', icon: 'download' },
  ];
}

export function vendreActionsForAccess(): MesAccesAction[] {
  return [
    { id: 'price', label: 'Prix', subtitle: 'Tarif public FCFA', icon: 'cash' },
    { id: 'stock', label: 'Quantité', subtitle: 'Stock disponible', icon: 'layers' },
    { id: 'sold', label: 'Billets vendus', subtitle: 'Achats confirmés', icon: 'ticket' },
    { id: 'remaining', label: 'Billets restants', subtitle: 'Capacité restante', icon: 'hourglass' },
    { id: 'link', label: 'Lien de vente', subtitle: 'Page publique INVORA', icon: 'link' },
    { id: 'qr', label: 'QR public', subtitle: 'Affiche & partage', icon: 'qr-code' },
  ];
}
