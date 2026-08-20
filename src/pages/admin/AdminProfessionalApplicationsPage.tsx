import { Fragment, useCallback, useEffect, useState } from 'react';
import { FileText, Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import {
  AdminBadge,
  AdminConfirmDialog,
  AdminPageHeader,
  AdminPanel,
  AdminTableWrap,
  formatAdminDate,
} from '@/components/admin/AdminUi';
import { professionalService } from '@/services/professional.service';

function errMessage(e: unknown): string {
  if (e instanceof Error && e.message) return e.message;
  if (typeof e === 'object' && e && 'message' in e) {
    const m = (e as { message?: unknown }).message;
    if (typeof m === 'string' && m.trim()) return m;
  }
  return 'Une erreur est survenue.';
}
import { ESTABLISHMENT_TYPE_LABEL } from '@/types/professional';
import type {
  ProfessionalApplication,
  ProfessionalApplicationDocument,
  ProfessionalApplicationStatus,
} from '@/types/professional';

const STATUS_TONE: Record<ProfessionalApplicationStatus, 'neutral' | 'success' | 'warning' | 'danger'> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'danger',
  suspended: 'neutral',
};

const STATUS_LABEL: Record<ProfessionalApplicationStatus | 'all', string> = {
  all: 'Tous',
  pending: 'En attente',
  approved: 'Approuvés',
  rejected: 'Refusés',
  suspended: 'Suspendus',
};

const STATUS_FILTERS: (ProfessionalApplicationStatus | 'all')[] = [
  'pending',
  'approved',
  'rejected',
  'suspended',
  'all',
];

export default function AdminProfessionalApplicationsPage() {
  const [filter, setFilter] = useState<ProfessionalApplicationStatus | 'all'>('pending');
  const [rows, setRows] = useState<ProfessionalApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [selected, setSelected] = useState<ProfessionalApplication | null>(null);
  const [documents, setDocuments] = useState<ProfessionalApplicationDocument[]>([]);
  const [docsLoading, setDocsLoading] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [confirmSuspend, setConfirmSuspend] = useState<string | null>(null);
  const [confirmReactivate, setConfirmReactivate] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await professionalService.listApplicationsAdmin(
        filter === 'all' ? undefined : filter,
      );
      setRows(data);
      setSelected((prev) => {
        if (!prev) return prev;
        return data.find((r) => r.id === prev.id) ?? null;
      });
    } catch (e) {
      setLoadError(errMessage(e) || 'Impossible de charger les candidatures.');
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function loadDocuments(applicationId: string) {
    setDocsLoading(true);
    try {
      setDocuments(await professionalService.listDocuments(applicationId));
    } catch {
      setDocuments([]);
      toast.error('Impossible de charger les justificatifs.');
    } finally {
      setDocsLoading(false);
    }
  }

  function openDetail(app: ProfessionalApplication) {
    setSelected(app);
    void loadDocuments(app.id);
  }

  async function runReview(
    id: string,
    decision: ProfessionalApplicationStatus,
    reason?: string,
  ) {
    setBusyId(id);
    try {
      await professionalService.review(id, decision, reason);
      toast.success(
        decision === 'approved'
          ? 'Candidature approuvée.'
          : decision === 'rejected'
            ? 'Candidature refusée.'
            : decision === 'suspended'
              ? 'Compte suspendu.'
              : 'Statut mis à jour.',
      );
      setRejectOpen(false);
      setRejectReason('');
      await refresh();
    } catch (e) {
      toast.error(errMessage(e) || "L'action n'a pas pu être effectuée.");
    } finally {
      setBusyId(null);
      setConfirmSuspend(null);
      setConfirmReactivate(null);
    }
  }

  async function openDocument(storagePath: string) {
    try {
      const url = await professionalService.documentUrl(storagePath);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (e) {
      toast.error(errMessage(e) || 'Document inaccessible.');
    }
  }

  return (
    <div>
      <AdminPageHeader
        eyebrow="Professionnels"
        title="Candidatures"
        subtitle="Examen des dossiers réels — approbation via review_professional_application (admin.global)."
        actions={
          <button type="button" className="admin-btn-ghost" onClick={() => void refresh()}>
            Actualiser
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {STATUS_FILTERS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={`rounded-full border px-3 py-1.5 text-xs ${
              filter === s
                ? 'border-[var(--admin-border-strong)] bg-white/10 text-[var(--admin-fg)]'
                : 'border-[var(--admin-border)] text-[var(--admin-muted)]'
            }`}
          >
            {STATUS_LABEL[s]}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_minmax(280px,360px)]">
        <AdminPanel>
          {loading ? (
            <div className="flex items-center gap-2 py-10 text-sm text-[var(--admin-muted)]">
              <Loader2 className="size-4 animate-spin" /> Chargement des candidatures…
            </div>
          ) : null}

          {!loading && loadError ? (
            <div className="py-8 text-center">
              <p className="text-sm text-rose-300">{loadError}</p>
              <button type="button" className="admin-btn-primary mt-4" onClick={() => void refresh()}>
                Réessayer
              </button>
            </div>
          ) : null}

          {!loading && !loadError && rows.length === 0 ? (
            <p className="py-10 text-center text-sm text-[var(--admin-muted)]">
              Aucune candidature pour ce filtre.
            </p>
          ) : null}

          {!loading && !loadError && rows.length > 0 ? (
            <AdminTableWrap>
              <thead>
                <tr className="admin-eyebrow text-[var(--admin-muted)]">
                  <th className="p-3 font-medium">Établissement</th>
                  <th className="p-3 font-medium">Type</th>
                  <th className="p-3 font-medium">Statut</th>
                  <th className="p-3 font-medium">Reçue</th>
                  <th className="p-3 font-medium"> </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((app) => (
                  <Fragment key={app.id}>
                    <tr
                      className={`border-t border-[var(--admin-border)] ${
                        selected?.id === app.id ? 'bg-white/[0.04]' : ''
                      }`}
                    >
                      <td className="p-3">
                        <p className="font-medium text-[var(--admin-fg)]">
                          {app.establishmentPublicName || app.establishmentName}
                        </p>
                        <p className="text-xs text-[var(--admin-muted)]">
                          {app.city}, {app.country}
                        </p>
                      </td>
                      <td className="p-3 text-sm text-[var(--admin-muted)]">
                        {ESTABLISHMENT_TYPE_LABEL[app.establishmentType]}
                      </td>
                      <td className="p-3">
                        <AdminBadge tone={STATUS_TONE[app.status]}>
                          {STATUS_LABEL[app.status]}
                        </AdminBadge>
                      </td>
                      <td className="p-3 text-xs text-[var(--admin-muted)]">
                        {formatAdminDate(app.createdAt)}
                      </td>
                      <td className="p-3">
                        <button
                          type="button"
                          className="admin-btn-ghost"
                          onClick={() => openDetail(app)}
                        >
                          Ouvrir
                        </button>
                      </td>
                    </tr>
                  </Fragment>
                ))}
              </tbody>
            </AdminTableWrap>
          ) : null}
        </AdminPanel>

        <AdminPanel className="h-fit lg:sticky lg:top-6">
          {!selected ? (
            <p className="py-8 text-center text-sm text-[var(--admin-muted)]">
              Sélectionnez une candidature pour voir le détail et décider.
            </p>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="admin-eyebrow mb-1">Dossier</p>
                  <h2 className="font-serif text-xl italic text-[var(--admin-fg)]">
                    {selected.establishmentPublicName || selected.establishmentName}
                  </h2>
                </div>
                <button
                  type="button"
                  className="rounded-lg p-1 text-[var(--admin-muted)] hover:bg-white/5"
                  onClick={() => setSelected(null)}
                  aria-label="Fermer"
                >
                  <X className="size-4" />
                </button>
              </div>

              <AdminBadge tone={STATUS_TONE[selected.status]}>
                {STATUS_LABEL[selected.status]}
              </AdminBadge>

              <dl className="space-y-2 text-sm">
                <DetailRow label="Raison sociale" value={selected.establishmentName} />
                <DetailRow
                  label="Type"
                  value={ESTABLISHMENT_TYPE_LABEL[selected.establishmentType]}
                />
                <DetailRow
                  label="Responsable"
                  value={`${selected.respFirstName} ${selected.respLastName}`}
                />
                <DetailRow label="Téléphone" value={selected.respPhone} />
                <DetailRow label="Email resp." value={selected.respEmail} />
                <DetailRow label="Contact" value={selected.phone} />
                <DetailRow label="Email" value={selected.email} />
                <DetailRow
                  label="Adresse"
                  value={[selected.address, selected.city, selected.country]
                    .filter(Boolean)
                    .join(', ')}
                />
                {selected.description ? (
                  <DetailRow label="Description" value={selected.description} />
                ) : null}
                {selected.venueEventId ? (
                  <DetailRow label="Établissement lié" value={selected.venueEventId} mono />
                ) : (
                  <DetailRow label="Établissement lié" value="Pas encore créé" />
                )}
                {selected.status === 'rejected' && selected.rejectionReason ? (
                  <DetailRow label="Motif de refus" value={selected.rejectionReason} />
                ) : null}
                <DetailRow label="Soumise le" value={formatAdminDate(selected.createdAt)} />
                <DetailRow label="Revue le" value={formatAdminDate(selected.reviewedAt)} />
              </dl>

              <div>
                <p className="admin-eyebrow mb-2">Justificatifs</p>
                {docsLoading ? (
                  <p className="text-xs text-[var(--admin-muted)]">Chargement…</p>
                ) : documents.length === 0 ? (
                  <p className="text-xs text-[var(--admin-muted)]">Aucun justificatif fourni.</p>
                ) : (
                  <ul className="flex flex-wrap gap-2">
                    {documents.map((doc) => (
                      <li key={doc.id}>
                        <button
                          type="button"
                          onClick={() => void openDocument(doc.storagePath)}
                          className="admin-btn-ghost"
                        >
                          <FileText className="size-3.5" />
                          {doc.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex flex-wrap gap-2 border-t border-[var(--admin-border)] pt-4">
                {(selected.status === 'pending' || selected.status === 'rejected') && (
                  <button
                    type="button"
                    disabled={busyId === selected.id}
                    className="admin-btn-success"
                    onClick={() => void runReview(selected.id, 'approved')}
                  >
                    Approuver
                  </button>
                )}
                {selected.status === 'pending' && (
                  <button
                    type="button"
                    disabled={busyId === selected.id}
                    className="admin-btn-danger"
                    onClick={() => {
                      setRejectReason('');
                      setRejectOpen(true);
                    }}
                  >
                    Refuser
                  </button>
                )}
                {selected.status === 'approved' && (
                  <button
                    type="button"
                    disabled={busyId === selected.id}
                    className="admin-btn-danger"
                    onClick={() => setConfirmSuspend(selected.id)}
                  >
                    Suspendre
                  </button>
                )}
                {selected.status === 'suspended' && (
                  <button
                    type="button"
                    disabled={busyId === selected.id}
                    className="admin-btn-success"
                    onClick={() => setConfirmReactivate(selected.id)}
                  >
                    Réactiver
                  </button>
                )}
              </div>
            </div>
          )}
        </AdminPanel>
      </div>

      {rejectOpen && selected ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="admin-card w-full max-w-md p-6">
            <p className="admin-eyebrow mb-2">Refus</p>
            <h3 className="font-serif text-xl italic">Motif du refus</h3>
            <p className="mt-2 text-sm text-[var(--admin-muted)]">
              Visible par le professionnel. Minimum 3 caractères (exigence serveur).
            </p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={4}
              className="admin-input mt-4 resize-none"
              placeholder="Ex. justificatifs incomplets…"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" className="admin-btn-ghost" onClick={() => setRejectOpen(false)}>
                Annuler
              </button>
              <button
                type="button"
                className="admin-btn-danger px-4 py-2"
                disabled={rejectReason.trim().length < 3 || busyId === selected.id}
                onClick={() => void runReview(selected.id, 'rejected', rejectReason.trim())}
              >
                Confirmer le refus
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <AdminConfirmDialog
        open={!!confirmSuspend}
        title="Suspendre ce professionnel ?"
        message="Son établissement publié sera dépublié automatiquement."
        confirmLabel="Suspendre"
        danger
        busy={busyId === confirmSuspend}
        onCancel={() => setConfirmSuspend(null)}
        onConfirm={() => {
          if (confirmSuspend) void runReview(confirmSuspend, 'suspended');
        }}
      />

      <AdminConfirmDialog
        open={!!confirmReactivate}
        title="Réactiver ce professionnel ?"
        message="Le statut repassera à approuvé."
        confirmLabel="Réactiver"
        busy={busyId === confirmReactivate}
        onCancel={() => setConfirmReactivate(null)}
        onConfirm={() => {
          if (confirmReactivate) void runReview(confirmReactivate, 'approved');
        }}
      />
    </div>
  );
}

function DetailRow({
  label,
  value,
  mono,
}: {
  label: string;
  value: string | null | undefined;
  mono?: boolean;
}) {
  return (
    <div>
      <dt className="admin-eyebrow">{label}</dt>
      <dd
        className={`mt-0.5 text-[var(--admin-fg)] ${mono ? 'break-all font-mono text-xs' : ''}`}
      >
        {value?.trim() || '—'}
      </dd>
    </div>
  );
}
