import { useQuery } from '@tanstack/react-query';
import { ADMIN_PAGE_SIZE } from '@/components/admin/AdminUi';
import { useAuth } from '@/hooks/useAuth';
import {
  fetchPlatformAdminDashboard,
  fetchSuperAdminPermissions,
  getPlatformAdminEventDetail,
  getPlatformAdminUserDetail,
  hasSuperAdminAccess,
  listPlatformAdminAuditLogs,
  listPlatformAdminCreditLedger,
  listPlatformAdminEvents,
  listPlatformAdminPayments,
  listPlatformAdminSms,
  listPlatformAdminSupportTickets,
  fetchPlatformAdminSupportDashboard,
  getPlatformAdminSupportTicketDetail,
  listPlatformAdminUsers,
  fetchAdminConsoleCounters,
  fetchFraudCenter,
  fetchSecurityOverview,
  fetchLiveFeed,
} from '@/services/platform-admin.service';

export function useSuperAdminAccess() {
  const { user, isAuthenticated } = useAuth();
  const userId = user?.id ?? null;

  const query = useQuery({
    queryKey: ['super-admin-permissions', userId],
    queryFn: fetchSuperAdminPermissions,
    enabled: isAuthenticated && !!userId,
    staleTime: 60_000,
    retry: false,
  });

  const permissions = query.data?.permissions ?? [];
  const isSuperAdmin = hasSuperAdminAccess(permissions);

  return {
    ...query,
    permissions,
    isSuperAdmin,
  };
}

export function usePlatformAdminDashboard() {
  return useQuery({
    queryKey: ['platform-admin-dashboard'],
    queryFn: fetchPlatformAdminDashboard,
    staleTime: 30_000,
  });
}

export function usePlatformAdminUsers(search?: string, status?: string, page = 0) {
  const offset = page * ADMIN_PAGE_SIZE;
  return useQuery({
    queryKey: ['platform-admin-users', search, status, page],
    queryFn: () => listPlatformAdminUsers(search, status, ADMIN_PAGE_SIZE, offset),
    staleTime: 15_000,
  });
}

export function usePlatformAdminUserDetail(userId: string | null) {
  return useQuery({
    queryKey: ['platform-admin-user', userId],
    queryFn: () => getPlatformAdminUserDetail(userId!),
    enabled: !!userId,
  });
}

export function usePlatformAdminEvents(search?: string, status?: string, page = 0) {
  const offset = page * ADMIN_PAGE_SIZE;
  return useQuery({
    queryKey: ['platform-admin-events', search, status, page],
    queryFn: () => listPlatformAdminEvents(search, status, ADMIN_PAGE_SIZE, offset),
    staleTime: 15_000,
  });
}

export function usePlatformAdminEventDetail(eventId: string | null) {
  return useQuery({
    queryKey: ['platform-admin-event', eventId],
    queryFn: () => getPlatformAdminEventDetail(eventId!),
    enabled: !!eventId,
  });
}

export function usePlatformAdminCreditLedger(userId?: string, page = 0) {
  const offset = page * ADMIN_PAGE_SIZE;
  return useQuery({
    queryKey: ['platform-admin-credits', userId, page],
    queryFn: () => listPlatformAdminCreditLedger(userId, ADMIN_PAGE_SIZE, offset),
    staleTime: 15_000,
  });
}

export function usePlatformAdminPayments(status?: string, search?: string, page = 0) {
  const offset = page * ADMIN_PAGE_SIZE;
  return useQuery({
    queryKey: ['platform-admin-payments', status, search, page],
    queryFn: () => listPlatformAdminPayments(status, search, ADMIN_PAGE_SIZE, offset),
    staleTime: 15_000,
  });
}

export function usePlatformAdminSms(kind?: string, search?: string, page = 0) {
  const offset = page * ADMIN_PAGE_SIZE;
  return useQuery({
    queryKey: ['platform-admin-sms', kind, search, page],
    queryFn: () => listPlatformAdminSms(kind, search, ADMIN_PAGE_SIZE, offset),
    staleTime: 15_000,
  });
}

export function usePlatformAdminSupportDashboard() {
  return useQuery({
    queryKey: ['platform-admin-support-dashboard'],
    queryFn: fetchPlatformAdminSupportDashboard,
    staleTime: 20_000,
  });
}

export function usePlatformAdminSupport(
  status?: string,
  category?: string,
  priority?: string,
  search?: string,
  page = 0,
) {
  const offset = page * ADMIN_PAGE_SIZE;
  return useQuery({
    queryKey: ['platform-admin-support', status, category, priority, search, page],
    queryFn: () =>
      listPlatformAdminSupportTickets(status, category, priority, search, ADMIN_PAGE_SIZE, offset),
    staleTime: 10_000,
  });
}

export function usePlatformAdminSupportDetail(ticketId: string | null) {
  return useQuery({
    queryKey: ['platform-admin-support-detail', ticketId],
    queryFn: () => getPlatformAdminSupportTicketDetail(ticketId!),
    enabled: !!ticketId,
    staleTime: 5_000,
  });
}

export function usePlatformAdminAuditLogs(actionFilter?: string, page = 0) {
  const offset = page * ADMIN_PAGE_SIZE;
  return useQuery({
    queryKey: ['platform-admin-audit', actionFilter, page],
    queryFn: () => listPlatformAdminAuditLogs(actionFilter, ADMIN_PAGE_SIZE, offset),
    staleTime: 15_000,
  });
}

/** Compteurs de la console (badges de la navigation et cartes « À traiter »). */
export function useAdminConsoleCounters() {
  return useQuery({
    queryKey: ['platform-admin', 'console-counters'],
    queryFn: fetchAdminConsoleCounters,
    staleTime: 30_000,
    refetchInterval: 60_000,
    retry: 1,
  });
}

export function useFraudCenter(days = 30) {
  return useQuery({
    queryKey: ['platform-admin', 'fraud-center', days],
    queryFn: () => fetchFraudCenter(days),
    staleTime: 60_000,
    refetchInterval: 120_000,
    retry: 1,
  });
}

export function useSecurityOverview(days = 7) {
  return useQuery({
    queryKey: ['platform-admin', 'security-overview', days],
    queryFn: () => fetchSecurityOverview(days),
    staleTime: 60_000,
    retry: 1,
  });
}

export function useLiveFeed(paused = false) {
  return useQuery({
    queryKey: ['platform-admin', 'live-feed'],
    queryFn: () => fetchLiveFeed(80),
    refetchInterval: paused ? false : 15_000,
    retry: 1,
  });
}
