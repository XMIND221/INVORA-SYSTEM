import { Inbox, Loader2, Plus, Search } from 'lucide-react';
import { AdminBadge } from '@/components/admin/AdminUi';
import {
  relativeTimeFr,
  SUPPORT_CATEGORIES,
  SUPPORT_PRIORITY,
  SUPPORT_STATUS,
  supportCategoryLabel,
  type SupportPriorityKey,
  type SupportStatusKey,
} from '@/components/admin/support/support-constants';
import type { AdminSupportRow } from '@/services/platform-admin.service';

export type SupportInboxFilters = {
  status: string;
  category: string;
  priority: string;
  search: string;
};

type Props = {
  tickets: AdminSupportRow[];
  total: number;
  isLoading: boolean;
  selectedId: string | null;
  filters: SupportInboxFilters;
  onFiltersChange: (patch: Partial<SupportInboxFilters>) => void;
  onSelect: (id: string) => void;
  onCreateClick: () => void;
};

export function SupportInbox({
  tickets,
  total,
  isLoading,
  selectedId,
  filters,
  onFiltersChange,
  onSelect,
  onCreateClick,
}: Props) {
  return (
    <div className="flex h-full min-h-[520px] flex-col rounded-2xl border border-white/8 bg-[#0a0a10]/80 backdrop-blur-sm">
      <div className="border-b border-white/8 p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-medium text-zinc-200">
            <Inbox className="size-4 text-violet-400" />
            Boîte de réception
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-zinc-400">{total}</span>
          </div>
          <button
            type="button"
            onClick={onCreateClick}
            className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-violet-500"
          >
            <Plus className="size-3.5" />
            Nouveau
          </button>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-600" />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => onFiltersChange({ search: e.target.value })}
            placeholder="Référence, sujet, email…"
            className="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 pl-10 pr-3 text-sm text-zinc-100 outline-none focus:border-violet-500/40"
          />
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {(['', 'open', 'in_progress', 'resolved', 'closed'] as const).map((s) => (
            <button
              key={s || 'all'}
              type="button"
              onClick={() => onFiltersChange({ status: s })}
              className={`rounded-full px-2.5 py-1 text-[11px] transition ${
                filters.status === s
                  ? 'bg-violet-500/20 text-violet-200'
                  : 'bg-white/5 text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {s ? SUPPORT_STATUS[s as SupportStatusKey]?.label : 'Tous'}
            </button>
          ))}
        </div>

        <div className="mt-2 grid grid-cols-2 gap-2">
          <select
            value={filters.category}
            onChange={(e) => onFiltersChange({ category: e.target.value })}
            className="rounded-lg border border-white/10 bg-black/30 px-2 py-1.5 text-xs text-zinc-300"
          >
            <option value="">Toutes catégories</option>
            {SUPPORT_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
          <select
            value={filters.priority}
            onChange={(e) => onFiltersChange({ priority: e.target.value })}
            className="rounded-lg border border-white/10 bg-black/30 px-2 py-1.5 text-xs text-zinc-300"
          >
            <option value="">Toutes priorités</option>
            {(Object.keys(SUPPORT_PRIORITY) as SupportPriorityKey[]).map((p) => (
              <option key={p} value={p}>
                {SUPPORT_PRIORITY[p].label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="size-6 animate-spin text-violet-400" />
          </div>
        ) : tickets.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-sm text-zinc-400">Aucun ticket</p>
            <p className="mt-1 text-xs text-zinc-600">
              Les réclamations et messages utilisateurs apparaîtront ici.
            </p>
          </div>
        ) : (
          <ul>
            {tickets.map((t) => {
              const active = selectedId === t.id;
              const statusMeta = SUPPORT_STATUS[t.status as SupportStatusKey];
              const priorityMeta = SUPPORT_PRIORITY[t.priority as SupportPriorityKey];
              return (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(t.id)}
                    className={`w-full border-b border-white/5 px-4 py-3 text-left transition ${
                      active ? 'bg-violet-500/10' : 'hover:bg-white/[0.03]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          {t.reference ? (
                            <span className="font-mono text-[10px] text-violet-400/90">{t.reference}</span>
                          ) : null}
                          {t.priority === 'urgent' || t.priority === 'high' ? (
                            <AdminBadge tone={priorityMeta?.tone ?? 'neutral'}>
                              {priorityMeta?.label}
                            </AdminBadge>
                          ) : null}
                        </div>
                        <p className="mt-1 truncate text-sm font-medium text-zinc-100">{t.subject}</p>
                        <p className="mt-0.5 truncate text-xs text-zinc-500">
                          {t.userName ?? t.userEmail ?? 'Utilisateur inconnu'}
                        </p>
                        <p className="mt-1 line-clamp-2 text-xs text-zinc-600">{t.preview}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <AdminBadge tone={statusMeta?.tone ?? 'neutral'}>
                          {statusMeta?.label ?? t.status}
                        </AdminBadge>
                        <p className="mt-2 text-[10px] text-zinc-600">
                          {relativeTimeFr(t.lastMessageAt ?? t.updatedAt)}
                        </p>
                      </div>
                    </div>
                    <p className="mt-2 text-[10px] uppercase tracking-wide text-zinc-600">
                      {supportCategoryLabel(t.category)}
                      {t.messageCount > 1 ? ` · ${t.messageCount} messages` : ''}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
