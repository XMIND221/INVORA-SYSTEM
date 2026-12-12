import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarPlus,
  CreditCard,
  Pause,
  Play,
  ScanLine,
  ShieldAlert,
  Ticket,
  UserPlus,
  type LucideIcon,
} from 'lucide-react';
import { AdminEmpty, AdminError, AdminLoading } from '@/components/admin/AdminUi';
import { Segmented } from '@/components/admin/AdminWidgets';
import { statusFr, timeAgo } from '@/components/admin/adminAccessLabels';
import { useLiveFeed } from '@/hooks/usePlatformAdmin';
import { ADMIN_ROUTES } from '@/lib/constants';
import { adminErrorMessage, type LiveFeedItem, type LiveFeedKind } from '@/services/platform-admin.service';

const KIND: Record<LiveFeedKind, { label: string; icon: LucideIcon; color: string }> = {
  signup: { label: 'Inscription', icon: UserPlus, color: '#60a5fa' },
  event: { label: 'Événement', icon: CalendarPlus, color: '#d6b16e' },
  scan: { label: 'Scan', icon: ScanLine, color: '#34d399' },
  payment: { label: 'Paiement', icon: CreditCard, color: '#a78bfa' },
  claim: { label: 'Invitation', icon: Ticket, color: '#f472b6' },
  security: { label: 'Sécurité', icon: ShieldAlert, color: '#f87171' },
};

function resultTone(item: LiveFeedItem): string {
  const r = (item.result ?? '').toLowerCase();
  if (item.kind === 'security' && item.detail === 'route_denied') return 'text-rose-300';
  if (['invalid', 'duplicate', 'expired', 'failed', 'cancelled'].includes(r)) return 'text-rose-300';
  if (['pending', 'processing'].includes(r)) return 'text-amber-300';
  if (['valid', 'completed', 'paid'].includes(r)) return 'text-emerald-300';
  return 'text-[var(--admin-muted)]';
}

function detailText(item: LiveFeedItem): string {
  if (item.kind === 'security') {
    if (item.detail === 'route_denied') return 'Accès refusé à une zone réservée';
    if (item.detail === 'admin.login') return 'Connexion à l’administration';
  }
  return item.detail ?? '';
}

/** Sécurité › Activité en direct : ce qui se passe sur la plateforme, rafraîchi toutes les 15 s. */
export default function AdminLiveFeedPage() {
  const [paused, setPaused] = useState(false);
  const [kind, setKind] = useState<'all' | LiveFeedKind>('all');
  const q = useLiveFeed(paused);
  const rows = (q.data ?? []).filter((r) => kind === 'all' || r.kind === kind);
  const counts = (k: LiveFeedKind) => (q.data ?? []).filter((r) => r.kind === k).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          options={[
            { value: 'all' as const, label: 'Tout', count: q.data?.length ?? 0 },
            ...(Object.keys(KIND) as LiveFeedKind[]).map((k) => ({ value: k, label: KIND[k].label, count: counts(k) })),
          ]}
          value={kind}
          onChange={setKind}
        />
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-2 text-xs text-[var(--admin-muted)]">
            {paused ? (
              <span className="size-2 rounded-full bg-[var(--admin-faint)]" />
            ) : (
              <span className="admin-live-dot" />
            )}
            {paused ? 'En pause' : 'En direct · toutes les 15 s'}
          </span>
          <button
            type="button"
            className="admin-btn-ghost"
            onClick={() => {
              setPaused((p) => !p);
            }}
          >
            {paused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
            {paused ? 'Reprendre' : 'Pause'}
          </button>
        </div>
      </div>

      {q.isLoading ? (
        <AdminLoading label="Connexion au flux d’activité…" />
      ) : q.error ? (
        <AdminError message={adminErrorMessage(q.error)} onRetry={() => void q.refetch()} />
      ) : rows.length === 0 ? (
        <AdminEmpty title="Aucune activité" hint="Rien à afficher pour ce filtre." />
      ) : (
        <ol className="admin-card divide-y divide-[var(--admin-border)] overflow-hidden">
          {rows.map((r, idx) => {
            const k = KIND[r.kind];
            const Icon = k.icon;
            const href =
              r.refType === 'user' && r.refId
                ? `${ADMIN_ROUTES.users}?user=${encodeURIComponent(r.refId)}`
                : r.refType === 'event'
                  ? `${ADMIN_ROUTES.events}?q=${encodeURIComponent(r.kind === 'event' ? r.title : (r.detail ?? ''))}`
                  : null;
            const content = (
              <>
                <span
                  className="grid size-9 shrink-0 place-items-center rounded-xl"
                  style={{ background: `${k.color}1f`, color: k.color }}
                >
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[var(--admin-fg)]">{r.title}</p>
                  <p className="truncate text-xs text-[var(--admin-muted)]">
                    <span style={{ color: k.color }}>{k.label}</span> · {detailText(r)}
                  </p>
                </div>
                {r.result ? (
                  <span className={`text-xs font-semibold ${resultTone(r)}`}>{statusFr(r.result)}</span>
                ) : null}
                <span className="w-24 shrink-0 text-right text-xs tabular-nums text-[var(--admin-faint)]">
                  {timeAgo(r.at)}
                </span>
              </>
            );
            return (
              <li key={`${r.kind}-${r.at}-${String(idx)}`}>
                {href ? (
                  <Link to={href} className="flex items-center gap-3 px-4 py-3 transition hover:bg-white/[0.025]">
                    {content}
                  </Link>
                ) : (
                  <div className="flex items-center gap-3 px-4 py-3">{content}</div>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
