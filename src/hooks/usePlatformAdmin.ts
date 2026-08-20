import { useQuery } from '@tanstack/react-query';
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
} from '@/services/platform-admin.service';

export function useSuperAdminAccess() {
  const query = useQuery({
    queryKey: ['super-admin-permissions'],
    queryFn: fetchSuperAdminPermissions,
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

export function usePlatformAdminUsers(search?: string, status?: string) {
  return useQuery({
    queryKey: ['platform-admin-users', search, status],
    queryFn: () => listPlatformAdminUsers(search, status),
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

export function usePlatformAdminEvents(search?: string, status?: string) {
  return useQuery({
    queryKey: ['platform-admin-events', search, status],
    queryFn: () => listPlatformAdminEvents(search, status),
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

export function usePlatformAdminCreditLedger(userId?: string) {
  return useQuery({
    queryKey: ['platform-admin-credits', userId],
    queryFn: () => listPlatformAdminCreditLedger(userId),
    staleTime: 15_000,
  });
}

export function usePlatformAdminPayments(status?: string, search?: string) {
  return useQuery({
    queryKey: ['platform-admin-payments', status, search],
    queryFn: () => listPlatformAdminPayments(status, search),
    staleTime: 15_000,
  });
}

export function usePlatformAdminSms(kind?: string, search?: string) {
  return useQuery({
    queryKey: ['platform-admin-sms', kind, search],
    queryFn: () => listPlatformAdminSms(kind, search),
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
) {
  return useQuery({
    queryKey: ['platform-admin-support', status, category, priority, search],
    queryFn: () => listPlatformAdminSupportTickets(status, category, priority, search),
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

export function usePlatformAdminAuditLogs(actionFilter?: string) {
  return useQuery({
    queryKey: ['platform-admin-audit', actionFilter],
    queryFn: () => listPlatformAdminAuditLogs(actionFilter),
    staleTime: 15_000,
  });
}
