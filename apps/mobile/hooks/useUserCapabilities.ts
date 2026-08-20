import { useMemo } from 'react';
import { useRole } from '@/contexts/RoleContext';
import { useResolvedNavigation } from '@/hooks/useResolvedNavigation';
import { capsFromPermissions, ROLE_CAPS, type AppRole } from '@/lib/role-capabilities';
import { isFinanceTabVisible, isTabVisible } from '@/lib/navigation-engine';

export function useUserCapabilities() {
  const roleCtx = useRole();
  const resolvedNav = useResolvedNavigation();
  const { activeRole, availableRoles, mergedPermissions, can } = roleCtx;
  const role = activeRole as AppRole;
  const caps = capsFromPermissions(mergedPermissions, role);
  const hasOrganizer =
    availableRoles.includes('organisateur') || availableRoles.includes('admin') || role === 'organisateur';
  const hasPartner = availableRoles.includes('partenaire');

  return useMemo(
    () => ({
      ...roleCtx,
      role,
      isOrganizer: hasOrganizer,
      isParticipant: true,
      isScanner: availableRoles.includes('scanner') || can('scanner.use'),
      isPartner: hasPartner,
      isAdmin: availableRoles.includes('admin'),
      showOrganizerDashboard: can('events.manage') || can('events.create') || can('analytics.view'),
      showExperiencesTab: isTabVisible('evenements', resolvedNav.tabs),
      showScannerTab: isTabVisible('scanner', resolvedNav.tabs),
      showWalletTab: isTabVisible('wallet', resolvedNav.tabs),
      showFinanceTab: isFinanceTabVisible(availableRoles),
      showWallet: can('wallet.view'),
      showPartners: can('partners.manage'),
      showFinance: can('finance.view'),
      showPartnerFinance: can('finance.partner'),
      permissions: caps,
      permissionKeys: mergedPermissions,
    }),
    [roleCtx, role, caps, mergedPermissions, resolvedNav.tabs, can, hasOrganizer, hasPartner, availableRoles],
  );
}

/** Fallback hors RoleProvider (tests / chargement initial). */
export function useUserCapabilitiesFallback(primaryRole?: AppRole) {
  const role = primaryRole ?? 'participant';
  const permissions = ROLE_CAPS[role];
  return {
    role,
    permissions,
    isOrganizer: role === 'organisateur' || role === 'admin',
    isParticipant: role === 'participant',
    isScanner: role === 'scanner',
    isPartner: role === 'partenaire',
    isAdmin: role === 'admin',
    showOrganizerDashboard: permissions.canViewAnalytics || permissions.canCreateExperience,
    showExperiencesTab: role !== 'participant' && role !== 'scanner' && role !== 'partenaire',
    showScannerTab: permissions.canScan || role === 'organisateur' || role === 'admin',
    showWalletTab: true,
    showFinanceTab: role === 'partenaire' || role === 'admin',
    showWallet: true,
    showPartners: permissions.canManagePartners,
    showFinance: permissions.canViewFinance,
    showPartnerFinance: permissions.canViewPartnerFinance,
  };
}
