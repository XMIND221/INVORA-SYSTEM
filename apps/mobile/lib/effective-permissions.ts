import type { AppRole } from '@/lib/role-capabilities';

/** Union permissions rôle + backend + grants implicites métier (Phase 7). */
export function resolveEffectivePermissions(
  mergedRolePermissions: string[],
  backendPermissions: string[],
  availableRoles: AppRole[],
): string[] {
  const keys = new Set<string>([...mergedRolePermissions, ...backendPermissions]);

  if (
    availableRoles.includes('organisateur') ||
    availableRoles.includes('admin') ||
    keys.has('events.manage') ||
    keys.has('events.create')
  ) {
    keys.add('scanner.use');
  }

  if (availableRoles.includes('organisateur') || availableRoles.includes('admin')) {
    keys.add('events.view');
    keys.add('events.create');
    keys.add('events.manage');
  }

  return [...keys];
}

export function hasEffectivePermission(
  permission: string,
  effective: string[],
  isAdmin: boolean,
): boolean {
  if (isAdmin) return true;
  return effective.includes(permission);
}
