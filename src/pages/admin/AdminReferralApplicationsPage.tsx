import { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import {
  AdminBadge,
  AdminConfirmDialog,
  AdminKpiCard,
  AdminPageHeader,
  AdminPanel,
  AdminSearchInput,
  AdminTableWrap,
  formatAdminDate,
} from '@/components/admin/AdminUi';
import {
  REFERRAL_APP_STATUS_LABEL,
  REFERRAL_CATEGORY_LABEL,
  REFERRAL_COMM_STATUS_LABEL,
  REFERRAL_PAYOUT_LABEL,
  REFERRAL_TIER_LABEL,
  REFERRAL_WD_STATUS_LABEL,
  referralStatusTone,
} from '@/lib/referral-admin';
import { formatFcfa } from '@/services/credit-purchase.service';
import {
  referralAdminService,
  type ReferralAdminDossier,
  type ReferralAdminOverview,
  type ReferralApplication,
  type ReferralApplicationStatus,
  type ReferralCommissionRow,
  type ReferralPartnerRow,
  type ReferralWithdrawalRow,
  type ReferralWithdrawalStatus,
} from '@/services/referral.service';

type Tab = 'applications' | 'partners' | 'withdrawals' | 'commissions';

const APP_FILTERS: (ReferralApplicationStatus | 'all')[] = [
  'pending',
  'approved',
  'rejected',
  'suspended',
  'all',
];

const WD_FILTERS: (ReferralWithdrawalStatus | 'all')[] = [
  'requested',
  'reviewing',
  'paid',
  'rejected',
  'all',
];

function errMessage(e: unknown): string {
  if (e instanceof Error && e.message) return e.message;
  return 'Une erreur est survenue.';
}

function label(map: Record<string, string>, key: string | null | undefined): string {
  if (!key) return '—';
  return map[key] ?? key;
}

export default function AdminReferralApplicationsPage() {
  const [tab, setTab] = useState<Tab>('applications');
  const [overview, setOverview] = useState<ReferralAdminOverview | null>(null);
  const [search, setSearch] = useState('');
  const [appFilter, setAppFilter] = useState<ReferralApplicationStatus | 'all'>('pending');
  const [wdFilter, setWdFilter] = useState<ReferralWithdrawalStatus | 'all'>('requested');
  const [apps, setApps] = useState<ReferralApplication[]>([]);
  const [partners, setPartners] = useState<ReferralPartnerRow[]>([]);
  const [withdrawals, setWithdrawals] = useState<ReferralWithdrawalRow[]>([]);
  const [commissions, setCommissions] = useState<ReferralCommissionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dossier, setDossier] = useState<ReferralAdminDossier | null>(null);
  const [dossierLoading, setDossierLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [wdNote, setWdNote] = useState('');
  const [confirmSuspend, setConfirmSuspend] = useState(false);
  const [transferClientId, setTransferClientId] = useState('');
  const [transferPartnerId, setTransferPartnerId] = useState('');

  const selectedApp = dossier?.application ?? null;
  const selectedPartner = dossier?.partner ?? null;
  const selectedPartnerId = selectedPartner ? String(selectedPartner.id ?? '') : '';

  const refreshLists = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [ov, a, p, w, c] = await Promise.all([
        referralAdminService.overview(),
        referralAdminService.listApplications(appFilter === 'all' ? undefined : appFilter),
        referralAdminService.listPartners(),
        referralAdminService.listWithdrawals(wdFilter === 'all' ? undefined : wdFilter),
        referralAdminService.listCommissions(),
      ]);
      setOverview(ov);
      setApps(a);
      setPartners(p);
      setWithdrawals(w);
      setCommissions(c);
    } catch (e) {
      setLoadError(errMessage(e));
    } finally {
      setLoading(false);
    }
  }, [appFilter, wdFilter]);

  const q = search.trim().toLowerCase();
  const visibleApps = useMemo(() => {
    if (!q) return apps;
    return apps.filter((row) =>
      [
        row.activity_name,
        row.activity_city,
        row.first_name,
        row.last_name,
        row.email,
        row.phone,
        row.partner_code,
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
    );
  }, [apps, q]);
  const visiblePartners = useMemo(() => {
    if (!q) return partners;
    return partners.filter((p) =>
      [p.code, p.activity_name, p.email, p.first_name, p.last_name, p.phone]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
    );
  }, [partners, q]);

  useEffect(() => {
    void refreshLists();
  }, [refreshLists]);

  async function openApplication(id: string) {
    setDossierLoading(true);
    try {
      setDossier(await referralAdminService.dossier({ applicationId: id }));
    } catch (e) {
      toast.error(errMessage(e));
    } finally {
      setDossierLoading(false);
    }
  }

  async function openPartner(id: string) {
    setDossierLoading(true);
    try {
      setDossier(await referralAdminService.dossier({ partnerId: id }));
      setTab('applications');
    } catch (e) {
      toast.error(errMessage(e));
    } finally {
      setDossierLoading(false);
    }
  }

  async function reloadDossier() {
    if (selectedApp?.id) await openApplication(selectedApp.id);
    else if (selectedPartnerId) await openPartner(selectedPartnerId);
  }

  async function review(decision: ReferralApplicationStatus, reason?: string) {
    if (!selectedApp) return;
    setBusy(true);
    try {
      const res = await referralAdminService.review(selectedApp.id, decision, reason);
      toast.success(
        decision === 'approved'
          ? `Partenaire validé${res.code ? ` — code ${res.code}` : ''}.`
          : 'Décision enregistrée.',
      );
      setRejectOpen(false);
      setRejectReason('');
      setConfirmSuspend(false);
      await refreshLists();
      await reloadDossier();
    } catch (e) {
      toast.error(errMessage(e));
    } finally {
      setBusy(false);
    }
  }

  const partnerOptions = useMemo(
    () => partners.filter((p) => p.is_active),
    [partners],
  );

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Parrainage Gagnant"
        title="Partenaires"
        subtitle="Candidatures, codes, wallet, commissions et retraits — validation INVORA."
        actions={
          <button type="button" className="admin-btn-ghost" onClick={() => void refreshLists()}>
            Actualiser
          </button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AdminKpiCard
          label="Candidatures en attente"
          value={overview?.pendingApplications ?? '—'}
          accent="amber"
        />
        <AdminKpiCard
          label="Partenaires actifs"
          value={overview?.activePartners ?? '—'}
          accent="emerald"
        />
        <AdminKpiCard
          label="Retraits à traiter"
          value={overview?.withdrawalsOpen ?? '—'}
          accent="gold"
        />
        <AdminKpiCard
          label="Commissions disponibles"
          value={overview ? formatFcfa(overview.commissionsAvailableFcfa) : '—'}
          accent="violet"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ['applications', 'Candidatures'],
            ['partners', 'Partenaires'],
            ['withdrawals', 'Retraits'],
            ['commissions', 'Commissions'],
          ] as const
        ).map(([id, labelText]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-full border px-3 py-1.5 text-xs ${
              tab === id
                ? 'border-[var(--admin-border-strong)] bg-white/10 text-[var(--admin-fg)]'
                : 'border-[var(--admin-border)] text-[var(--admin-muted)]'
            }`}
          >
            {labelText}
          </button>
        ))}
      </div>

      {loadError ? (
        <p className="text-sm text-rose-300">{loadError}</p>
      ) : null}

      {tab === 'applications' ? (
        <div className="grid gap-4 lg:grid-cols-[1fr_minmax(320px,420px)]">
          <AdminPanel>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {APP_FILTERS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setAppFilter(s)}
                  className={`rounded-full border px-3 py-1.5 text-xs ${
                    appFilter === s
                      ? 'border-[var(--admin-border-strong)] bg-white/10 text-[var(--admin-fg)]'
                      : 'border-[var(--admin-border)] text-[var(--admin-muted)]'
                  }`}
                >
                  {s === 'all' ? 'Tous' : REFERRAL_APP_STATUS_LABEL[s]}
                </button>
              ))}
              <AdminSearchInput
                value={search}
                onChange={setSearch}
                placeholder="Nom, ville, email, code…"
              />
            </div>
            {loading ? (
              <div className="flex items-center gap-2 py-10 text-sm text-[var(--admin-muted)]">
                <Loader2 className="size-4 animate-spin" /> Chargement…
              </div>
            ) : visibleApps.length === 0 ? (
              <p className="py-10 text-center text-sm text-[var(--admin-muted)]">
                Aucune candidature pour ce filtre.
              </p>
            ) : (
              <AdminTableWrap>
                <thead>
                  <tr className="admin-eyebrow text-[var(--admin-muted)]">
                    <th className="p-3 font-medium">Activité</th>
                    <th className="p-3 font-medium">Contact</th>
                    <th className="p-3 font-medium">Catégorie</th>
                    <th className="p-3 font-medium">Code Parrainage</th>
                    <th className="p-3 font-medium">Statut</th>
                    <th className="p-3 font-medium"> </th>
                  </tr>
                </thead>
                <tbody>
                  {visibleApps.map((row) => (
                    <tr
                      key={row.id}
                      className={`border-t border-[var(--admin-border)] ${
                        selectedApp?.id === row.id ? 'bg-white/[0.04]' : ''
                      }`}
                    >
                      <td className="p-3">
                        <p className="font-medium">{row.activity_name}</p>
                        <p className="text-xs text-[var(--admin-muted)]">{row.activity_city}</p>
                      </td>
                      <td className="p-3 text-sm">
                        <p>
                          {row.first_name} {row.last_name}
                        </p>
                        <p className="text-xs text-[var(--admin-muted)]">{row.phone}</p>
                      </td>
                      <td className="p-3 text-sm text-[var(--admin-muted)]">
                        {label(REFERRAL_CATEGORY_LABEL, row.category)}
                      </td>
                      <td className="p-3 font-mono text-xs">{row.partner_code || '—'}</td>
                      <td className="p-3">
                        <AdminBadge tone={referralStatusTone(row.status)}>
                          {label(REFERRAL_APP_STATUS_LABEL, row.status)}
                        </AdminBadge>
                      </td>
                      <td className="p-3">
                        <button
                          type="button"
                          className="admin-btn-ghost"
                          onClick={() => void openApplication(row.id)}
                        >
                          Ouvrir
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </AdminTableWrap>
            )}
          </AdminPanel>

          <AdminPanel className="h-fit lg:sticky lg:top-6">
            {dossierLoading ? (
              <div className="flex items-center gap-2 py-10 text-sm text-[var(--admin-muted)]">
                <Loader2 className="size-4 animate-spin" /> Dossier…
              </div>
            ) : !selectedApp ? (
              <p className="py-8 text-center text-sm text-[var(--admin-muted)]">
                Sélectionnez une candidature pour voir toutes les informations et décider.
              </p>
            ) : (
              <DossierDetail
                dossier={dossier}
                busy={busy}
                partnerOptions={partnerOptions}
                transferClientId={transferClientId}
                transferPartnerId={transferPartnerId}
                onTransferClientId={setTransferClientId}
                onTransferPartnerId={setTransferPartnerId}
                onClose={() => setDossier(null)}
                onApprove={() => void review('approved')}
                onReject={() => {
                  setRejectReason('');
                  setRejectOpen(true);
                }}
                onSuspend={() => setConfirmSuspend(true)}
                onReactivate={() => void review('approved')}
                onToggleActive={(active) => {
                  if (!selectedPartnerId) return;
                  setBusy(true);
                  void referralAdminService
                    .setPartnerActive(selectedPartnerId, active)
                    .then(async () => {
                      toast.success(active ? 'Partenaire réactivé.' : 'Partenaire désactivé.');
                      await refreshLists();
                      await reloadDossier();
                    })
                    .catch((e: unknown) => toast.error(errMessage(e)))
                    .finally(() => setBusy(false));
                }}
                onVerifyPayout={(verified) => {
                  if (!selectedPartnerId) return;
                  setBusy(true);
                  void referralAdminService
                    .setPayoutVerified(selectedPartnerId, verified)
                    .then(async () => {
                      toast.success(verified ? 'Reversement vérifié.' : 'Vérification retirée.');
                      await reloadDossier();
                    })
                    .catch((e: unknown) => toast.error(errMessage(e)))
                    .finally(() => setBusy(false));
                }}
                onBlockCommission={(id, blocked) => {
                  setBusy(true);
                  void referralAdminService
                    .blockCommission(id, blocked)
                    .then(async () => {
                      toast.success(blocked ? 'Commission bloquée.' : 'Commission rétablie.');
                      await refreshLists();
                      await reloadDossier();
                    })
                    .catch((e: unknown) => toast.error(errMessage(e)))
                    .finally(() => setBusy(false));
                }}
                onTransfer={() => {
                  if (!transferClientId.trim() || !transferPartnerId.trim()) {
                    toast.error('Choisissez le client et le nouveau partenaire.');
                    return;
                  }
                  setBusy(true);
                  void referralAdminService
                    .changePartner(transferClientId.trim(), transferPartnerId.trim())
                    .then(async () => {
                      toast.success('Attribution transférée.');
                      setTransferClientId('');
                      await refreshLists();
                      await reloadDossier();
                    })
                    .catch((e: unknown) => toast.error(errMessage(e)))
                    .finally(() => setBusy(false));
                }}
              />
            )}
          </AdminPanel>
        </div>
      ) : null}

      {tab === 'partners' ? (
        <AdminPanel>
          <div className="mb-4">
            <AdminSearchInput value={search} onChange={setSearch} placeholder="Code, activité, email…" />
          </div>
          {loading ? (
            <p className="py-8 text-sm text-[var(--admin-muted)]">Chargement…</p>
          ) : visiblePartners.length === 0 ? (
            <p className="py-8 text-sm text-[var(--admin-muted)]">Aucun partenaire.</p>
          ) : (
            <AdminTableWrap>
              <thead>
                <tr className="admin-eyebrow text-[var(--admin-muted)]">
                  <th className="p-3 font-medium">Code Parrainage</th>
                  <th className="p-3 font-medium">Activité</th>
                  <th className="p-3 font-medium">Contact</th>
                  <th className="p-3 font-medium">Palier</th>
                  <th className="p-3 font-medium">Wallet</th>
                  <th className="p-3 font-medium">Clients</th>
                  <th className="p-3 font-medium"> </th>
                </tr>
              </thead>
              <tbody>
                {visiblePartners.map((p) => (
                  <tr key={p.id} className="border-t border-[var(--admin-border)]">
                    <td className="p-3 font-mono text-sm">{p.code}</td>
                    <td className="p-3">
                      <p className="font-medium">{p.activity_name}</p>
                      <p className="text-xs text-[var(--admin-muted)]">
                        {label(REFERRAL_CATEGORY_LABEL, p.category)}
                        {p.is_active ? '' : ' · inactif'}
                      </p>
                    </td>
                    <td className="p-3 text-sm">
                      <p>
                        {p.first_name} {p.last_name}
                      </p>
                      <p className="text-xs text-[var(--admin-muted)]">{p.email}</p>
                    </td>
                    <td className="p-3 text-sm">{label(REFERRAL_TIER_LABEL, p.status_tier)}</td>
                    <td className="p-3 text-xs text-[var(--admin-muted)]">
                      Dispo {formatFcfa(p.wallet?.availableFcfa ?? 0)}
                      <br />
                      En attente {formatFcfa(p.wallet?.pendingFcfa ?? 0)}
                    </td>
                    <td className="p-3 tabular-nums">{p.clients ?? 0}</td>
                    <td className="p-3">
                      <button
                        type="button"
                        className="admin-btn-ghost"
                        onClick={() => void openPartner(p.id)}
                      >
                        Dossier
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </AdminTableWrap>
          )}
        </AdminPanel>
      ) : null}

      {tab === 'withdrawals' ? (
        <AdminPanel>
          <div className="mb-4 flex flex-wrap gap-2">
            {WD_FILTERS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setWdFilter(s)}
                className={`rounded-full border px-3 py-1.5 text-xs ${
                  wdFilter === s
                    ? 'border-[var(--admin-border-strong)] bg-white/10 text-[var(--admin-fg)]'
                    : 'border-[var(--admin-border)] text-[var(--admin-muted)]'
                }`}
              >
                {s === 'all' ? 'Tous' : REFERRAL_WD_STATUS_LABEL[s]}
              </button>
            ))}
          </div>
          <input
            value={wdNote}
            onChange={(e) => setWdNote(e.target.value)}
            placeholder="Note interne (paiement Wave, refus…)"
            className="admin-input mb-4 max-w-md"
          />
          {loading ? (
            <p className="py-8 text-sm text-[var(--admin-muted)]">Chargement…</p>
          ) : withdrawals.length === 0 ? (
            <p className="py-8 text-sm text-[var(--admin-muted)]">Aucun retrait.</p>
          ) : (
            <AdminTableWrap>
              <thead>
                <tr className="admin-eyebrow text-[var(--admin-muted)]">
                  <th className="p-3 font-medium">Partenaire</th>
                  <th className="p-3 font-medium">Montant</th>
                  <th className="p-3 font-medium">Reversement</th>
                  <th className="p-3 font-medium">Statut</th>
                  <th className="p-3 font-medium">Demandé</th>
                  <th className="p-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {withdrawals.map((w) => (
                  <tr key={w.id} className="border-t border-[var(--admin-border)]">
                    <td className="p-3">
                      <p className="font-mono text-sm">{w.partner_code}</p>
                      <p className="text-xs text-[var(--admin-muted)]">{w.activity_name}</p>
                    </td>
                    <td className="p-3 font-medium">{formatFcfa(w.amount_fcfa)}</td>
                    <td className="p-3 text-sm">
                      {label(REFERRAL_PAYOUT_LABEL, w.payout_method ?? '')}
                      <br />
                      <span className="text-xs text-[var(--admin-muted)]">
                        {w.payout_contact || '—'}
                        {w.payout_verified ? ' · vérifié' : ''}
                      </span>
                    </td>
                    <td className="p-3">
                      <AdminBadge tone={referralStatusTone(w.status)}>
                        {label(REFERRAL_WD_STATUS_LABEL, w.status)}
                      </AdminBadge>
                    </td>
                    <td className="p-3 text-xs text-[var(--admin-muted)]">
                      {formatAdminDate(w.requested_at)}
                    </td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-1">
                        {w.status === 'requested' ? (
                          <button
                            type="button"
                            className="admin-btn-ghost"
                            disabled={busy}
                            onClick={() => {
                              setBusy(true);
                              void referralAdminService
                                .reviewWithdrawal(w.id, 'reviewing', wdNote)
                                .then(async () => {
                                  toast.success('Retrait en revue.');
                                  await refreshLists();
                                })
                                .catch((e: unknown) => toast.error(errMessage(e)))
                                .finally(() => setBusy(false));
                            }}
                          >
                            Revue
                          </button>
                        ) : null}
                        {w.status === 'requested' || w.status === 'reviewing' ? (
                          <>
                            <button
                              type="button"
                              className="admin-btn-success"
                              disabled={busy}
                              onClick={() => {
                                setBusy(true);
                                void referralAdminService
                                  .reviewWithdrawal(w.id, 'paid', wdNote)
                                  .then(async () => {
                                    toast.success('Retrait marqué payé.');
                                    await refreshLists();
                                  })
                                  .catch((e: unknown) => toast.error(errMessage(e)))
                                  .finally(() => setBusy(false));
                              }}
                            >
                              Payé
                            </button>
                            <button
                              type="button"
                              className="admin-btn-danger"
                              disabled={busy}
                              onClick={() => {
                                setBusy(true);
                                void referralAdminService
                                  .reviewWithdrawal(w.id, 'rejected', wdNote)
                                  .then(async () => {
                                    toast.success('Retrait refusé.');
                                    await refreshLists();
                                  })
                                  .catch((e: unknown) => toast.error(errMessage(e)))
                                  .finally(() => setBusy(false));
                              }}
                            >
                              Refuser
                            </button>
                          </>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </AdminTableWrap>
          )}
        </AdminPanel>
      ) : null}

      {tab === 'commissions' ? (
        <AdminPanel>
          {loading ? (
            <p className="py-8 text-sm text-[var(--admin-muted)]">Chargement…</p>
          ) : commissions.length === 0 ? (
            <p className="py-8 text-sm text-[var(--admin-muted)]">Aucune commission.</p>
          ) : (
            <AdminTableWrap>
              <thead>
                <tr className="admin-eyebrow text-[var(--admin-muted)]">
                  <th className="p-3 font-medium">Partenaire</th>
                  <th className="p-3 font-medium">Client</th>
                  <th className="p-3 font-medium">Crédits</th>
                  <th className="p-3 font-medium">Catalogue</th>
                  <th className="p-3 font-medium">Réduc.</th>
                  <th className="p-3 font-medium">Commission</th>
                  <th className="p-3 font-medium">Statut</th>
                  <th className="p-3 font-medium"> </th>
                </tr>
              </thead>
              <tbody>
                {commissions.map((c) => (
                  <tr key={c.id} className="border-t border-[var(--admin-border)]">
                    <td className="p-3">
                      <p className="font-mono text-sm">{c.partner_code}</p>
                      <p className="text-xs text-[var(--admin-muted)]">{c.activity_name}</p>
                    </td>
                    <td className="p-3 text-sm">
                      {c.client_name || c.client_email || c.client_user_id}
                    </td>
                    <td className="p-3 tabular-nums">{c.credits}</td>
                    <td className="p-3">{formatFcfa(c.catalog_fcfa)}</td>
                    <td className="p-3">{formatFcfa(c.discount_fcfa)}</td>
                    <td className="p-3 font-medium">{formatFcfa(c.commission_fcfa)}</td>
                    <td className="p-3">
                      <AdminBadge tone={referralStatusTone(c.status)}>
                        {label(REFERRAL_COMM_STATUS_LABEL, c.status)}
                      </AdminBadge>
                    </td>
                    <td className="p-3">
                      {c.status === 'blocked' ? (
                        <button
                          type="button"
                          className="admin-btn-ghost"
                          disabled={busy}
                          onClick={() => {
                            setBusy(true);
                            void referralAdminService
                              .blockCommission(c.id, false)
                              .then(async () => {
                                toast.success('Commission rétablie.');
                                await refreshLists();
                              })
                              .catch((e: unknown) => toast.error(errMessage(e)))
                              .finally(() => setBusy(false));
                          }}
                        >
                          Débloquer
                        </button>
                      ) : c.status === 'pending' || c.status === 'available' ? (
                        <button
                          type="button"
                          className="admin-btn-ghost"
                          disabled={busy}
                          onClick={() => {
                            setBusy(true);
                            void referralAdminService
                              .blockCommission(c.id, true)
                              .then(async () => {
                                toast.success('Commission bloquée.');
                                await refreshLists();
                              })
                              .catch((e: unknown) => toast.error(errMessage(e)))
                              .finally(() => setBusy(false));
                          }}
                        >
                          Bloquer
                        </button>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </AdminTableWrap>
          )}
        </AdminPanel>
      ) : null}

      {rejectOpen && selectedApp ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="admin-card w-full max-w-md p-6">
            <p className="admin-eyebrow mb-2">Refus</p>
            <h3 className="font-serif text-xl italic">Motif du refus</h3>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={4}
              className="admin-input mt-4 resize-none"
              placeholder="Justificatif insuffisant, activité non éligible…"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" className="admin-btn-ghost" onClick={() => setRejectOpen(false)}>
                Annuler
              </button>
              <button
                type="button"
                className="admin-btn-danger px-4 py-2"
                disabled={busy}
                onClick={() => void review('rejected', rejectReason.trim())}
              >
                Confirmer le refus
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <AdminConfirmDialog
        open={confirmSuspend}
        title="Suspendre ce partenaire ?"
        message="Son code ne pourra plus attribuer de nouveaux clients."
        confirmLabel="Suspendre"
        danger
        busy={busy}
        onCancel={() => setConfirmSuspend(false)}
        onConfirm={() => void review('suspended')}
      />
    </div>
  );
}

function DetailRow({
  label: rowLabel,
  value,
  mono,
}: {
  label: string;
  value: string | number | null | undefined;
  mono?: boolean;
}) {
  const shown = value == null || value === '' ? '—' : String(value);
  return (
    <div>
      <dt className="admin-eyebrow">{rowLabel}</dt>
      <dd className={`mt-0.5 text-[var(--admin-fg)] ${mono ? 'break-all font-mono text-xs' : ''}`}>
        {shown}
      </dd>
    </div>
  );
}

function DossierDetail({
  dossier,
  busy,
  partnerOptions,
  transferClientId,
  transferPartnerId,
  onTransferClientId,
  onTransferPartnerId,
  onClose,
  onApprove,
  onReject,
  onSuspend,
  onReactivate,
  onToggleActive,
  onVerifyPayout,
  onBlockCommission,
  onTransfer,
}: {
  dossier: ReferralAdminDossier | null;
  busy: boolean;
  partnerOptions: ReferralPartnerRow[];
  transferClientId: string;
  transferPartnerId: string;
  onTransferClientId: (v: string) => void;
  onTransferPartnerId: (v: string) => void;
  onClose: () => void;
  onApprove: () => void;
  onReject: () => void;
  onSuspend: () => void;
  onReactivate: () => void;
  onToggleActive: (active: boolean) => void;
  onVerifyPayout: (verified: boolean) => void;
  onBlockCommission: (id: string, blocked: boolean) => void;
  onTransfer: () => void;
}) {
  const app = dossier?.application;
  const partner = dossier?.partner;
  if (!app) return null;
  const code = partner ? String(partner.code ?? '') : '';
  const tier = partner ? String(partner.status_tier ?? '') : '';
  const active = partner ? partner.is_active === true : false;
  const payoutVerified = partner ? partner.payout_verified === true : false;

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="admin-eyebrow mb-1">Dossier complet</p>
          <h2 className="font-serif text-xl italic text-[var(--admin-fg)]">{app.activity_name}</h2>
        </div>
        <button
          type="button"
          className="rounded-lg p-1 text-[var(--admin-muted)] hover:bg-white/5"
          onClick={onClose}
          aria-label="Fermer"
        >
          <X className="size-4" />
        </button>
      </div>

      <AdminBadge tone={referralStatusTone(app.status)}>
        {label(REFERRAL_APP_STATUS_LABEL, app.status)}
      </AdminBadge>

      <dl className="grid gap-3 text-sm">
        <DetailRow label="Catégorie" value={label(REFERRAL_CATEGORY_LABEL, app.category)} />
        <DetailRow label="Ville" value={app.activity_city} />
        <DetailRow label="Responsable" value={`${app.first_name} ${app.last_name}`} />
        <DetailRow label="Téléphone perso" value={app.phone} />
        <DetailRow label="Email perso" value={app.email} />
        <DetailRow label="Téléphone activité" value={app.activity_phone} />
        <DetailRow label="Email activité" value={app.activity_email} />
        <DetailRow label="Justificatif" value={app.proof_note || 'Aucun texte fourni'} />
        <DetailRow
          label="Reversement"
          value={`${label(REFERRAL_PAYOUT_LABEL, app.payout_method)} · ${app.payout_contact || 'non renseigné'}`}
        />
        <DetailRow label="Soumise le" value={formatAdminDate(app.created_at)} />
        <DetailRow label="Revue le" value={formatAdminDate(app.reviewed_at)} />
        {app.rejection_reason ? <DetailRow label="Motif de refus" value={app.rejection_reason} /> : null}
        <DetailRow label="Compte utilisateur" value={app.user_id} mono />
      </dl>

      {partner ? (
        <div className="space-y-2 border-t border-[var(--admin-border)] pt-4">
          <p className="admin-eyebrow">Partenaire émis</p>
          <DetailRow label="Code Parrainage" value={code} mono />
          <DetailRow label="Palier" value={label(REFERRAL_TIER_LABEL, tier)} />
          <DetailRow label="Actif" value={active ? 'Oui' : 'Non'} />
          <DetailRow
            label="Wallet"
            value={
              dossier?.wallet
                ? `Dispo ${formatFcfa(dossier.wallet.availableFcfa)} · En attente ${formatFcfa(dossier.wallet.pendingFcfa)} · Gagné ${formatFcfa(dossier.wallet.earnedFcfa)} · Retiré ${formatFcfa(dossier.wallet.withdrawnFcfa)}`
                : '—'
            }
          />
          <DetailRow
            label="Stats"
            value={`${dossier?.stats.clients ?? 0} clients · ${dossier?.stats.clicks ?? 0} clics · ${dossier?.stats.purchases ?? 0} commandes`}
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="admin-btn-ghost"
              disabled={busy}
              onClick={() => onVerifyPayout(!payoutVerified)}
            >
              {payoutVerified ? 'Retirer vérif. reversement' : 'Vérifier le reversement'}
            </button>
            <button
              type="button"
              className="admin-btn-ghost"
              disabled={busy}
              onClick={() => onToggleActive(!active)}
            >
              {active ? 'Désactiver le code' : 'Réactiver le code'}
            </button>
          </div>
        </div>
      ) : null}

      {dossier && dossier.attributions.length > 0 ? (
        <div className="border-t border-[var(--admin-border)] pt-4">
          <p className="admin-eyebrow mb-2">Clients attribués (12 mois)</p>
          <ul className="space-y-2 text-sm">
            {dossier.attributions.map((t) => (
              <li key={t.id}>
                <p>{t.client_name || t.client_email || t.client_user_id}</p>
                <p className="text-xs text-[var(--admin-muted)]">
                  {t.status} · {formatAdminDate(t.starts_at)} → {formatAdminDate(t.ends_at)}
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-3 space-y-2">
            <p className="admin-eyebrow">Transférer un client</p>
            <select
              value={transferClientId}
              onChange={(e) => onTransferClientId(e.target.value)}
              className="admin-input w-full"
            >
              <option value="">Client…</option>
              {dossier.attributions
                .filter((t) => t.status === 'active')
                .map((t) => (
                  <option key={t.id} value={t.client_user_id}>
                    {t.client_name || t.client_email || t.client_user_id}
                  </option>
                ))}
            </select>
            <select
              value={transferPartnerId}
              onChange={(e) => onTransferPartnerId(e.target.value)}
              className="admin-input w-full"
            >
              <option value="">Nouveau partenaire…</option>
              {partnerOptions.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code} — {p.activity_name}
                </option>
              ))}
            </select>
            <button type="button" className="admin-btn-ghost" disabled={busy} onClick={onTransfer}>
              Transférer
            </button>
          </div>
        </div>
      ) : null}

      {dossier && dossier.commissions.length > 0 ? (
        <div className="border-t border-[var(--admin-border)] pt-4">
          <p className="admin-eyebrow mb-2">Commissions</p>
          <ul className="space-y-2 text-sm">
            {dossier.commissions.slice(0, 8).map((c) => (
              <li key={c.id} className="flex items-start justify-between gap-2">
                <div>
                  <p>{formatFcfa(c.commission_fcfa)}</p>
                  <p className="text-xs text-[var(--admin-muted)]">
                    {c.client_name || c.client_email} · {c.credits} crédits ·{' '}
                    {label(REFERRAL_COMM_STATUS_LABEL, c.status)}
                  </p>
                </div>
                {c.status === 'blocked' ? (
                  <button
                    type="button"
                    className="admin-btn-ghost"
                    disabled={busy}
                    onClick={() => onBlockCommission(c.id, false)}
                  >
                    Débloquer
                  </button>
                ) : c.status === 'pending' || c.status === 'available' ? (
                  <button
                    type="button"
                    className="admin-btn-ghost"
                    disabled={busy}
                    onClick={() => onBlockCommission(c.id, true)}
                  >
                    Bloquer
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2 border-t border-[var(--admin-border)] pt-4">
        {(app.status === 'pending' || app.status === 'rejected') && (
          <button type="button" disabled={busy} className="admin-btn-success" onClick={onApprove}>
            Approuver + code
          </button>
        )}
        {app.status === 'pending' && (
          <button type="button" disabled={busy} className="admin-btn-danger" onClick={onReject}>
            Refuser
          </button>
        )}
        {app.status === 'approved' && (
          <button type="button" disabled={busy} className="admin-btn-danger" onClick={onSuspend}>
            Suspendre
          </button>
        )}
        {app.status === 'suspended' && (
          <button type="button" disabled={busy} className="admin-btn-success" onClick={onReactivate}>
            Réactiver
          </button>
        )}
      </div>
    </div>
  );
}
