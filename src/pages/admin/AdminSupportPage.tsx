import { useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { AlertCircle, LifeBuoy } from 'lucide-react';
import { AdminKpiCard, AdminPageHeader, AdminPager } from '@/components/admin/AdminUi';
import { SupportCreateModal } from '@/components/admin/support/SupportCreateModal';
import { SupportInbox, type SupportInboxFilters } from '@/components/admin/support/SupportInbox';
import { SupportTicketPanel } from '@/components/admin/support/SupportTicketPanel';
import {
  usePlatformAdminSupport,
  usePlatformAdminSupportDashboard,
  usePlatformAdminSupportDetail,
} from '@/hooks/usePlatformAdmin';
import {
  platformAdminCreateSupportTicket,
  platformAdminReplySupportTicket,
  platformAdminUpdateSupportTicket,
} from '@/services/platform-admin.service';

export default function AdminSupportPage() {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState<SupportInboxFilters>({
    status: '',
    category: '',
    priority: '',
    search: '',
  });
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [page, setPage] = useState(0);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedSearch(filters.search), 300);
    return () => window.clearTimeout(t);
  }, [filters.search]);

  useEffect(() => {
    setPage(0);
  }, [filters.status, filters.category, filters.priority, debouncedSearch]);

  const { data: stats } = usePlatformAdminSupportDashboard();
  const { data: inbox, isLoading } = usePlatformAdminSupport(
    filters.status || undefined,
    filters.category || undefined,
    filters.priority || undefined,
    debouncedSearch || undefined,
    page,
  );
  const { data: detail, isLoading: detailLoading } = usePlatformAdminSupportDetail(selectedId);

  const tickets = inbox?.rows ?? [];

  useEffect(() => {
    if (!selectedId && tickets.length > 0) {
      const first = tickets[0];
      if (first) setSelectedId(first.id);
    }
  }, [tickets, selectedId]);

  const activeCount = useMemo(
    () => (stats?.open ?? 0) + (stats?.inProgress ?? 0),
    [stats],
  );

  async function refresh() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['platform-admin-support'] }),
      queryClient.invalidateQueries({ queryKey: ['platform-admin-support-dashboard'] }),
      queryClient.invalidateQueries({ queryKey: ['platform-admin-support-detail'] }),
    ]);
  }

  async function handleReply(
    body: string,
    options: { status?: string; priority?: string; isInternal: boolean },
  ) {
    if (!selectedId) return;
    setBusy(true);
    try {
      await platformAdminReplySupportTicket(selectedId, body, options);
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleUpdateMeta(options: { status?: string; priority?: string }) {
    if (!selectedId || (!options.status && !options.priority)) return;
    setBusy(true);
    try {
      await platformAdminUpdateSupportTicket(selectedId, options);
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleCreate(data: {
    subject: string;
    message: string;
    category: string;
    priority: string;
    userEmail: string;
    userName: string;
  }) {
    setBusy(true);
    try {
      const result = await platformAdminCreateSupportTicket(data);
      const ticketId = (result as { ticketId?: string }).ticketId;
      setCreateOpen(false);
      await refresh();
      if (ticketId) setSelectedId(ticketId);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="pb-8">
      <AdminPageHeader
        title="Centre Support"
        subtitle="Inbox unifiée — tickets, réclamations et fil de discussion INVORA"
        actions={
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1.5 text-xs text-violet-200">
            <LifeBuoy className="size-3.5" />
            {activeCount} actif{activeCount > 1 ? 's' : ''}
          </div>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        <AdminKpiCard label="Ouverts" value={stats?.open ?? '—'} accent="amber" />
        <AdminKpiCard label="En cours" value={stats?.inProgress ?? '—'} accent="violet" />
        <AdminKpiCard label="Urgents" value={stats?.urgent ?? '—'} accent="rose" />
        <AdminKpiCard label="Aujourd'hui" value={stats?.today ?? '—'} />
        <AdminKpiCard label="Résolus" value={stats?.resolved ?? '—'} accent="emerald" />
        <AdminKpiCard label="Fermés" value={stats?.closed ?? '—'} />
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <SupportInbox
            tickets={tickets}
            total={inbox?.total ?? 0}
            isLoading={isLoading}
            selectedId={selectedId}
            filters={filters}
            onFiltersChange={(patch) => setFilters((f) => ({ ...f, ...patch }))}
            onSelect={setSelectedId}
            onCreateClick={() => setCreateOpen(true)}
          />
          <AdminPager page={page} total={inbox?.total ?? 0} onPageChange={setPage} />
        </div>
        <div className="lg:col-span-3">
          <SupportTicketPanel
            ticket={detail}
            isLoading={detailLoading && !!selectedId}
            busy={busy}
            onReply={handleReply}
            onUpdateMeta={handleUpdateMeta}
          />
        </div>
      </div>

      {!isLoading && tickets.length === 0 ? (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-white/8 bg-white/[0.02] p-4 text-sm text-zinc-500">
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-zinc-600" />
          <div>
            <p className="font-medium text-zinc-300">Boîte vide pour l&apos;instant</p>
            <p className="mt-1 text-xs">
              Créez un ticket manuellement ou attendez les réclamations depuis l&apos;app organisateur
              (prochainement). Chaque action admin est journalisée.
            </p>
          </div>
        </div>
      ) : null}

      <SupportCreateModal
        open={createOpen}
        busy={busy}
        onClose={() => setCreateOpen(false)}
        onSubmit={(data) => void handleCreate(data)}
      />
    </div>
  );
}
