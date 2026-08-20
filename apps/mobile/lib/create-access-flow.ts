import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { guestRolesForCategory, participantRolesForCategory } from '@/lib/category-access-profiles';
import {
  createCustomAccessCode,
  isCustomAccessCode,
} from '@/lib/access-type-theme';
import {
  defaultVendrePriceForCode,
  type AccessTypeItem,
} from '@/lib/access-types';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import type { ExperienceCreateDraft } from '@/types/experience-create';

export type CreateAccessItem = {
  code: string;
  name: string;
  quota: number;
  price?: number;
  enabled: boolean;
  custom?: boolean;
  icon?: InvoraIconName;
};

/** Invité (standard) toujours en tête, puis actifs, puis alpha. */
export function compareCreateAccessItems(a: CreateAccessItem, b: CreateAccessItem): number {
  const rank = (code: string) => (code === 'standard' ? 0 : 1);
  const byCode = rank(a.code) - rank(b.code);
  if (byCode !== 0) return byCode;
  if (a.enabled !== b.enabled) return a.enabled ? -1 : 1;
  return a.name.localeCompare(b.name, 'fr');
}

export function hasConfiguredGuestAccess(items: CreateAccessItem[]): boolean {
  return items.some((i) => i.enabled && i.quota > 0);
}

export function buildAccessItemsFromDraft(draft: ExperienceCreateDraft): CreateAccessItem[] {
  const universe = draft.universe ?? 'inviter';
  const slug = draft.categorySlug as CreativeCategorySlug | '';
  if (!slug) return [];

  const catalog = guestRolesForCategory(universe, slug);
  const saved = draft.participantRoles.filter((r) => r.group === 'guest');
  const defaultCapacity = parseInt(draft.accessCount, 10) || parseInt(draft.capacity, 10) || 100;
  const catalogCodes = new Set(catalog.map((r) => r.code));

  const catalogItems = catalog.map((role, index) => {
    const match = saved.find((r) => r.code === role.code);
    const enabled = match ? match.enabled : false;
    const quota = match?.quantity ?? (enabled ? defaultCapacity : 0);
    return {
      code: role.code,
      name: match?.label ?? role.label,
      quota: enabled ? quota : 0,
      price:
        universe === 'vendre'
          ? match?.priceFcfa ?? defaultVendrePriceForCode(role.code)
          : undefined,
      enabled,
      custom: false,
      icon: role.icon,
    };
  });

  const customItems = saved
    .filter((r) => r.enabled && r.quantity > 0 && (isCustomAccessCode(r.code) || !catalogCodes.has(r.code)))
    .map((r) => ({
      code: r.code,
      name: r.label,
      quota: r.quantity,
      price: universe === 'vendre' ? r.priceFcfa ?? defaultVendrePriceForCode(r.code) : undefined,
      enabled: true,
      custom: true,
      icon: r.icon,
    }));

  return [...catalogItems, ...customItems];
}

export function rolesFromAccessItems(
  items: CreateAccessItem[],
  universe: 'inviter' | 'vendre',
  categorySlug: CreativeCategorySlug,
): AccessTypeItem[] {
  const base = participantRolesForCategory(universe, categorySlug);
  const catalogCodes = new Set(base.filter((r) => r.group === 'guest').map((r) => r.code));

  const fromCatalog = base.map((role) => {
    if (role.group !== 'guest') return role;
    const item = items.find((i) => i.code === role.code);
    if (!item || !item.enabled || item.quota <= 0) {
      return { ...role, enabled: false, quantity: 0 };
    }
    return {
      ...role,
      enabled: true,
      quantity: item.quota,
      label: item.name.trim() || role.label,
      priceFcfa: universe === 'vendre' ? item.price ?? defaultVendrePriceForCode(role.code) : undefined,
    };
  });

  const customRoles: AccessTypeItem[] = items
    .filter((item) => item.enabled && item.quota > 0 && (item.custom || !catalogCodes.has(item.code)))
    .map((item) => ({
      code: item.code,
      label: item.name.trim() || 'Type personnalisé',
      group: 'guest' as const,
      enabled: true,
      quantity: item.quota,
      icon: item.icon ?? 'sparkles',
      defaultQty: item.quota,
      priceFcfa: universe === 'vendre' ? item.price ?? defaultVendrePriceForCode(item.code) : undefined,
    }));

  const existingCodes = new Set(fromCatalog.map((r) => r.code));
  return [...fromCatalog, ...customRoles.filter((r) => !existingCodes.has(r.code))];
}

export function newCustomAccessItem(
  name: string,
  defaultQuota: number,
  universe: 'inviter' | 'vendre',
): CreateAccessItem {
  const trimmed = name.trim();
  return {
    code: createCustomAccessCode(),
    name: trimmed || 'Nouveau type',
    quota: defaultQuota,
    price: universe === 'vendre' ? 5_000 : undefined,
    enabled: true,
    custom: true,
    icon: 'sparkles',
  };
}
