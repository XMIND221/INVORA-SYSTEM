import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  AlertOctagon,
  Banknote,
  CalendarX2,
  CheckCircle2,
  ChevronDown,
  Coins,
  DoorOpen,
  Handshake,
  Mail,
  RefreshCw,
  ShieldAlert,
  UserX,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { AdminConfirmDialog, AdminError, AdminLoading } from '@/components/admin/AdminUi';
import { RiskGauge, Segmented, SeverityPill } from '@/components/admin/AdminWidgets';
import {
  FRAUD_CATEGORY_LABEL,
  SEVERITY,
  riskLevel,
  timeAgo,
  type Severity,
} from '@/components/admin/adminAccessLabels';
import { useFraudCenter } from '@/hooks/usePlatformAdmin';
import { ADMIN_ROUTES } from '@/lib/constants';
import {
  adminErrorMessage,
  platformAdminSetEventAction,
  platformAdminSetUserStatus,
  type FraudDetector,
  type FraudItem,
} from '@/services/platform-admin.service';

const CATEGORY_ICON: Record<string, LucideIcon> = {
  comptes: Users,
  invitations: Mail,
  acces: DoorOpen,
  paiements: Banknote,
  credits: Coins,
  parrainage: Handshake,
  securite: ShieldAlert,
};

type Pending = { kind: 'user' | 'event'; item: FraudItem; detector: FraudDetector } | null;

/** Nom de l'événement visé par un cas (selon la forme du détecteur). */
function eventName(d: FraudDetector, it: FraudItem): string {
  if (d.id === 'reentry_attempts' || d.id === 'scanner_alerts' || d.id === 'disputed_payments') return it.subtitle ?? '';
  if (d.id === 'claim_bruteforce' || d.id === 'checkout_burst') return '';
  return it.title;
}

/** Sécurité › Centre anti-fraude : tous les détecteurs, leurs cas et les actions de réponse. */
export default function AdminFraudCenterPage() {
  const qc = useQueryClient();
  const [days, setDays] = useState(30);
  const [category, setCategory] = useState<string>('all');
  const [open, setOpen] = useState<string | null>(null);
  const [pending, setPending] = useState<Pending>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const q = useFraudCenter(days);

  const detectors = q.data?.detectors ?? [];
  const flagged = detectors.filter((d) => d.count > 0);
  const clean = detectors.filter((d) => d.count === 0);

  const categories = useMemo(() => {
    const keys = Array.from(new Set(detectors.map((d) => d.category)));
    return [
      { value: 'all', label: 'Tout', count: flagged.length },
      ...keys.map((k) => ({
        value: k,
        label: FRAUD_CATEGORY_LABEL[k] ?? k,
        count: flagged.filter((d) => d.category === k).length,
      })),
    ];
  }, [detectors, flagged]);

  const visible = flagged
    .filter((d) => category === 'all' || d.category === category)
    .sort((a, b) => SEVERITY[b.severity].weight - SEVERITY[a.severity].weight || b.count - a.count);

  const bySeverity = (['critical', 'high', 'medium', 'low'] as Severity[]).map((s) => ({
    s,
    n: flagged.filter((d) => d.severity === s).reduce((sum, d) => sum + d.count, 0),
  }));

  async function confirmAction() {
    if (!pending?.item.refId) return;
    setBusy(true);
    try {
      if (pending.kind === 'user') {
        await platformAdminSetUserStatus(pending.item.refId, 'suspended');
        setNotice({ ok: true, text: `Compte suspendu : ${pending.item.title}.` });
      } else {
        await platformAdminSetEventAction(pending.item.refId, 'suspend');
        setNotice({ ok: true, text: `Événement suspendu : ${eventName(pending.detector, pending.item) || 'événement ciblé'}.` });
      }
      await qc.invalidateQueries({ queryKey: ['platform-admin'] });
    } catch (e) {
      setNotice({ ok: false, text: adminErrorMessage(e) });
    } finally {
      setBusy(false);
      setPending(null);
    }
  }

  if (q.isLoading) return <AdminLoading label="Analyse des signaux de fraude…" />;
  if (q.error) return <AdminError message={adminErrorMessage(q.error)} onRetry={() => void q.refetch()} />;
  if (!q.data) return null;

  const level = riskLevel(q.data.riskScore);

  return (
    <div className="space-y-6">
      {/* Bandeau de synthèse */}
      <section className="admin-card overflow-hidden p-5 sm:p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
          <RiskGauge score={q.data.riskScore} />
          <div className="min-w-0 flex-1">
            <p className="admin-eyebrow">Niveau de risque · {q.data.periodDays} derniers jours</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight" style={{ color: level.color }}>
              {level.label}
            </h2>
            <p className="mt-1 max-w-xl text-sm text-[var(--admin-muted)]">
              {flagged.length
                ? `${String(flagged.length)} contrôle(s) sur ${String(detectors.length)} signalent une anomalie. Les plus graves sont en haut de la liste.`
                : `Les ${String(detectors.length)} contrôles automatiques ne signalent rien.`}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {bySeverity.map(({ s, n }) => (
                <span
                  key={s}
                  className="inline-flex items-center gap-2 rounded-lg border border-[var(--admin-border)] bg-black/25 px-3 py-1.5 text-xs"
                >
                  <span className="size-2 rounded-full" style={{ background: SEVERITY[s].ring }} />
                  <span className="text-[var(--admin-muted)]">{SEVERITY[s].label}</span>
                  <span className="font-semibold tabular-nums text-[var(--admin-fg)]">{n}</span>
                </span>
              ))}
            </div>
          </div>
          <div className="flex flex-col items-start gap-3 lg:items-end">
            <Segmented
              options={[
                { value: 7, label: '7 j' },
                { value: 30, label: '30 j' },
                { value: 90, label: '90 j' },
              ]}
              value={days}
              onChange={setDays}
            />
            <button type="button" className="admin-btn-ghost" onClick={() => void q.refetch()}>
              <RefreshCw className={`size-3.5 ${q.isFetching ? 'animate-spin' : ''}`} />
              Relancer l’analyse
            </button>
            <p className="text-[11px] text-[var(--admin-faint)]">Analyse {timeAgo(q.data.generatedAt)}</p>
          </div>
        </div>
      </section>

      {notice ? (
        <p
          className={`rounded-xl border px-4 py-3 text-sm ${
            notice.ok
              ? 'border-emerald-400/25 bg-emerald-400/[0.07] text-emerald-300'
              : 'border-rose-400/25 bg-rose-400/[0.07] text-rose-300'
          }`}
        >
          {notice.text}
        </p>
      ) : null}

      <Segmented options={categories} value={category} onChange={setCategory} />

      {/* Détecteurs en alerte */}
      {visible.length === 0 ? (
        <div className="admin-card flex items-center gap-3 p-5 text-sm text-emerald-300">
          <CheckCircle2 className="size-5" />
          Aucune anomalie dans cette catégorie sur la période.
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((d) => {
            const Icon = CATEGORY_ICON[d.category] ?? AlertOctagon;
            const isOpen = open === d.id;
            const sev = SEVERITY[d.severity];
            return (
              <article key={d.id} className="admin-card overflow-hidden">
                <span className="absolute inset-y-0 left-0 w-1" style={{ background: sev.ring }} />
                <button
                  type="button"
                  onClick={() => {
                    setOpen(isOpen ? null : d.id);
                  }}
                  className="flex w-full items-start gap-4 p-4 pl-5 text-left sm:items-center"
                  aria-expanded={isOpen}
                >
                  <span
                    className="grid size-10 shrink-0 place-items-center rounded-xl"
                    style={{ background: sev.bg, color: sev.color }}
                  >
                    <Icon className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[14.5px] font-semibold text-[var(--admin-fg)]">{d.label}</h3>
                      <SeverityPill severity={d.severity} />
                      <span className="text-[11px] text-[var(--admin-faint)]">
                        {FRAUD_CATEGORY_LABEL[d.category] ?? d.category}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[13px] text-[var(--admin-muted)]">{d.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-semibold tabular-nums" style={{ color: sev.color }}>
                      {d.count}
                    </p>
                    <p className="text-[11px] text-[var(--admin-faint)]">cas</p>
                  </div>
                  <ChevronDown
                    className={`mt-1 size-4 shrink-0 text-[var(--admin-muted)] transition sm:mt-0 ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {isOpen ? (
                  <div className="border-t border-[var(--admin-border)] bg-black/20 px-4 py-3 pl-5">
                    <p className="mb-3 text-xs text-[var(--admin-gold)]">Que faire : {d.action}</p>
                    <ul className="divide-y divide-[var(--admin-border)]">
                      {d.items.map((it, idx) => (
                        <li key={`${d.id}-${String(idx)}`} className="flex flex-wrap items-center gap-3 py-2.5">
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-[var(--admin-fg)]">{it.title}</p>
                            <p className="truncate text-xs text-[var(--admin-muted)]">
                              {it.subtitle ?? '—'} · {timeAgo(it.at)}
                            </p>
                          </div>
                          {it.value ? (
                            <span className="rounded-md bg-white/[0.06] px-2 py-1 text-xs font-semibold tabular-nums text-[var(--admin-fg)]">
                              {it.value}
                            </span>
                          ) : null}
                          {it.refType === 'user' && it.refId ? (
                            <div className="flex gap-2">
                              <Link
                                to={`${ADMIN_ROUTES.users}?user=${encodeURIComponent(it.refId)}`}
                                className="admin-btn-ghost"
                              >
                                Voir le compte
                              </Link>
                              <button
                                type="button"
                                className="admin-btn-danger"
                                onClick={() => {
                                  setPending({ kind: 'user', item: it, detector: d });
                                }}
                              >
                                <UserX className="size-3.5" />
                                Suspendre
                              </button>
                            </div>
                          ) : null}
                          {it.refType === 'event' && it.refId ? (
                            <div className="flex gap-2">
                              <Link
                                to={`${ADMIN_ROUTES.events}?q=${encodeURIComponent(eventName(d, it))}`}
                                className="admin-btn-ghost"
                              >
                                Voir l’événement
                              </Link>
                              <button
                                type="button"
                                className="admin-btn-danger"
                                onClick={() => {
                                  setPending({ kind: 'event', item: it, detector: d });
                                }}
                              >
                                <CalendarX2 className="size-3.5" />
                                Suspendre
                              </button>
                            </div>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                    {d.count > d.items.length ? (
                      <p className="pt-2 text-xs text-[var(--admin-faint)]">
                        {d.items.length} cas affichés sur {d.count}, les plus importants d’abord.
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}

      {/* Contrôles sans anomalie */}
      {clean.length ? (
        <section className="admin-card p-4">
          <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--admin-fg)]">
            <CheckCircle2 className="size-4 text-emerald-300" />
            Contrôles sans anomalie ({clean.length})
          </p>
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {clean.map((d) => (
              <div
                key={d.id}
                className="flex items-center gap-2 rounded-lg border border-[var(--admin-border)] bg-black/20 px-3 py-2 text-xs text-[var(--admin-muted)]"
                title={d.description}
              >
                <span className="size-1.5 rounded-full bg-emerald-400" />
                {d.label}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <AdminConfirmDialog
        open={!!pending}
        title={pending?.kind === 'user' ? 'Suspendre ce compte ?' : 'Suspendre cet événement ?'}
        message={
          pending?.kind === 'user'
            ? `« ${pending.item.title} » ne pourra plus se connecter ni utiliser INVORA. Vous pourrez le réactiver depuis Comptes › Utilisateurs.`
            : `« ${pending ? eventName(pending.detector, pending.item) || 'Cet événement' : ''} » sera masqué du public et ses ventes seront bloquées. Vous pourrez le réactiver depuis Activité › Événements.`
        }
        confirmLabel="Suspendre"
        danger
        busy={busy}
        onConfirm={() => void confirmAction()}
        onCancel={() => {
          setPending(null);
        }}
      />
    </div>
  );
}
