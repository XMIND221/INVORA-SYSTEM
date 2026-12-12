import { useEffect, useState } from 'react';
import { statusFr } from '@/components/admin/adminAccessLabels';
import {
  AdminBadge,
  AdminPageHeader,
  AdminPanel,
  AdminTableWrap,
  formatAdminDate,
} from '@/components/admin/AdminUi';
import { professionalService } from '@/services/professional.service';
import { ESTABLISHMENT_TYPE_LABEL } from '@/types/professional';
import type { AdminVenueRow } from '@/types/professional';

type StatusFilter = 'published' | 'unpublished' | 'suspended' | 'pending' | 'all';

const STATUS_FILTERS: StatusFilter[] = ['published', 'unpublished', 'suspended', 'pending', 'all'];
const STATUS_LABEL: Record<StatusFilter, string> = {
  published: 'Publiés',
  unpublished: 'Non publiés',
  suspended: 'Suspendus',
  pending: 'En attente',
  all: 'Tous',
};

function isPublished(v: AdminVenueRow) {
  return v.visibility === 'public' && (v.status === 'published' || v.status === 'live');
}

export default function AdminVenuesPage() {
  const [filter, setFilter] = useState<StatusFilter>('published');
  const [rows, setRows] = useState<AdminVenueRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    setLoading(true);
    setError(null);
    try {
      const data = await professionalService.listVenuesAdmin(filter === 'all' ? undefined : filter);
      setRows(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inconnue');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  async function handleToggle(row: AdminVenueRow) {
    const action = isPublished(row) ? 'unpublish' : 'publish';
    if (action === 'unpublish' && !window.confirm(`Dépublier « ${row.title} » ? Il disparaîtra de la découverte visiteur.`)) {
      return;
    }
    setBusyId(row.id);
    try {
      await professionalService.adminSetVenueVisibility(row.id, action);
      await refresh();
    } catch (e) {
      window.alert(e instanceof Error ? e.message : 'Action impossible');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <AdminPageHeader
        eyebrow="Établissements"
        title="Lieux professionnels"
        subtitle="Publications professionnelles — modération de la vitrine publique, jamais des données financières."
      />

      <div className="mb-4 flex gap-2 flex-wrap">
        {STATUS_FILTERS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs border ${
              filter === s ? 'border-white/40 bg-white/10' : 'border-white/10 text-zinc-400'
            }`}
          >
            {STATUS_LABEL[s]}
          </button>
        ))}
      </div>

      <AdminPanel>
        {loading && <p className="text-sm text-zinc-400">Chargement…</p>}
        {error && <p className="text-sm text-rose-400">{error}</p>}
        {!loading && !error && rows.length === 0 && (
          <p className="text-sm text-zinc-400">Aucun lieu dans cette catégorie.</p>
        )}
        {!loading && !error && rows.length > 0 && (
          <AdminTableWrap>
            <thead>
              <tr className="text-zinc-400 text-xs uppercase tracking-wide">
                <th className="p-3">Lieu</th>
                <th className="p-3">Type</th>
                <th className="p-3">Dossier</th>
                <th className="p-3">Statut publication</th>
                <th className="p-3">Créé le</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((v) => (
                <tr key={v.id} className="border-t border-white/8">
                  <td className="p-3">
                    <p className="font-medium">{v.title}</p>
                    <p className="text-xs text-zinc-500">{v.establishmentName} · {v.city}</p>
                  </td>
                  <td className="p-3 text-sm">
                    {v.establishmentType ? ESTABLISHMENT_TYPE_LABEL[v.establishmentType] : '—'}
                  </td>
                  <td className="p-3">
                    <AdminBadge tone={v.applicationStatus === 'approved' ? 'success' : v.applicationStatus === 'suspended' ? 'danger' : 'warning'}>
                      {statusFr(v.applicationStatus)}
                    </AdminBadge>
                  </td>
                  <td className="p-3">
                    <AdminBadge tone={isPublished(v) ? 'success' : 'neutral'}>
                      {isPublished(v) ? 'Publié' : 'Non publié'}
                    </AdminBadge>
                  </td>
                  <td className="p-3 text-xs text-zinc-500">{formatAdminDate(v.createdAt)}</td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <a
                        href={`/billetterie/${v.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1 rounded-lg border border-white/15 text-zinc-300 text-xs"
                      >
                        Voir
                      </a>
                      <button
                        type="button"
                        disabled={busyId === v.id || v.applicationStatus !== 'approved'}
                        onClick={() => void handleToggle(v)}
                        className={`px-2.5 py-1 rounded-lg text-xs disabled:opacity-40 ${
                          isPublished(v) ? 'bg-red-500/15 text-red-300' : 'bg-emerald-500/15 text-emerald-300'
                        }`}
                        title={v.applicationStatus !== 'approved' ? 'Dossier non approuvé' : undefined}
                      >
                        {isPublished(v) ? 'Dépublier' : 'Publier'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </AdminTableWrap>
        )}
      </AdminPanel>
    </div>
  );
}
