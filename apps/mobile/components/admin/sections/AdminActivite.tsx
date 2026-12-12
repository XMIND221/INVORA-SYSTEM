import { useState } from 'react';
import { View } from 'react-native';
import {
  AdminAsync,
  AdminButton,
  AdminCard,
  AdminCountRows,
  AdminEmpty,
  AdminItem,
  AdminKpis,
  AdminSearch,
  AdminSectionTitle,
  AdminSegments,
  AdminStatus,
  fmtDate,
  fmtInt,
  str,
  useAdmin,
  useAdminLoad,
  useDebounced,
  type Tone,
} from '@/components/admin/AdminKit';
import { createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import {
  listEvents,
  loadAccessOverview,
  setEventAction,
  type ConsoleCounters,
} from '@/services/platform-admin.service';

type EventFilter = 'all' | 'published' | 'live' | 'scheduled' | 'draft' | 'ended' | 'archived';

const UNIVERSE: Record<string, string> = { inviter: 'INVITER', vendre: 'VENDRE' };

export function AdminEventsSection({ counters }: { counters: ConsoleCounters | null }) {
  useTheme();
  const { act } = useAdmin();
  const [filter, setFilter] = useState<EventFilter>('all');
  const [query, setQuery] = useState('');
  const search = useDebounced(query);
  const load = useAdminLoad(() => listEvents(filter === 'all' ? null : filter, search), [filter, search]);
  const current = load.data?.total ?? null;

  const segment = (id: EventFilter, label: string) => ({
    id,
    label,
    count: id === 'all' ? counters?.events.total ?? null : filter === id ? current : null,
  });

  return (
    <View style={styles.wrap}>
      {counters ? (
        <AdminKpis
          columns={3}
          items={[
            { label: 'Actifs', value: fmtInt(counters.events.active), tone: 'success' },
            { label: 'Suspendus', value: fmtInt(counters.events.suspended), tone: counters.events.suspended ? 'danger' : undefined },
            { label: 'Terminés', value: fmtInt(counters.events.ended) },
          ]}
        />
      ) : null}
      <AdminSegments
        value={filter}
        onChange={setFilter}
        items={[
          segment('all', 'Tous'),
          segment('published', 'Publiés'),
          segment('live', 'En direct'),
          segment('scheduled', 'Programmés'),
          segment('draft', 'Brouillons'),
          segment('ended', 'Terminés'),
          segment('archived', 'Archivés'),
        ]}
      />
      <AdminSearch value={query} onChange={setQuery} placeholder="Titre de l’événement" />
      <AdminAsync
        load={load}
        isEmpty={(page) => page.rows.length === 0}
        empty={{ title: 'Aucun événement', hint: 'Rien dans cette catégorie pour le moment.', icon: 'calendar-outline' }}
      >
        {(page) => (
          <View style={styles.list}>
            {page.rows.map((row) => {
              const id = String(row.id);
              const title = str(row, 'title') || 'Événement sans titre';
              const suspended = Boolean(row.adminSuspended);
              return (
                <AdminItem
                  key={id}
                  title={title}
                  subtitle={[str(row, 'organizerName'), str(row, 'organizerEmail')].filter(Boolean).join(' · ')}
                  status={
                    <View style={styles.pills}>
                      <AdminStatus value={row.status} />
                      {suspended ? <AdminStatus label="Suspendu" tone="danger" /> : null}
                    </View>
                  }
                  lines={[
                    [UNIVERSE[String(row.universe)] ?? str(row, 'universe'), str(row, 'famille'), str(row, 'subCategory')]
                      .filter(Boolean)
                      .join(' · ') || null,
                    `Début : ${fmtDate(row.startsAt, true)} · ${fmtInt(row.guestsCount)} invitation(s) envoyée(s)`,
                    `Créé le ${fmtDate(row.createdAt)}`,
                  ]}
                >
                  {suspended ? (
                    <AdminButton
                      label="Rétablir"
                      tone="success"
                      icon="refresh"
                      onPress={() =>
                        void act({
                          title: `Rétablir « ${title} » ?`,
                          message: 'L’événement redevient visible et utilisable.',
                          confirmLabel: 'Rétablir',
                          success: 'Événement rétabli.',
                          run: () => setEventAction(id, 'unsuspend'),
                        }).then((ok) => ok && void load.reload())
                      }
                    />
                  ) : (
                    <AdminButton
                      label="Suspendre"
                      tone="danger"
                      icon="pause"
                      onPress={() =>
                        void act({
                          title: `Suspendre « ${title} » ?`,
                          message: 'L’événement est bloqué par l’administration jusqu’à son rétablissement.',
                          confirmLabel: 'Suspendre',
                          tone: 'danger',
                          success: 'Événement suspendu.',
                          run: () => setEventAction(id, 'suspend'),
                        }).then((ok) => ok && void load.reload())
                      }
                    />
                  )}
                  {String(row.status) !== 'archived' ? (
                    <AdminButton
                      label="Archiver"
                      tone="ghost"
                      icon="archive-outline"
                      onPress={() =>
                        void act({
                          title: `Archiver « ${title} » ?`,
                          message: 'L’événement passe en archive. Il ne sera plus proposé aux visiteurs.',
                          confirmLabel: 'Archiver',
                          tone: 'danger',
                          success: 'Événement archivé.',
                          run: () => setEventAction(id, 'archive'),
                        }).then((ok) => ok && void load.reload())
                      }
                    />
                  ) : null}
                </AdminItem>
              );
            })}
          </View>
        )}
      </AdminAsync>
    </View>
  );
}

const PASS_STATUS: Record<string, { label: string; tone: Tone }> = {
  ISSUED: { label: 'Émis', tone: 'info' },
  ACTIVE: { label: 'Actifs', tone: 'gold' },
  CHECKED_IN: { label: 'Entrés', tone: 'success' },
  CHECKED_OUT: { label: 'Sortis', tone: 'neutral' },
  EXPIRED: { label: 'Expirés', tone: 'neutral' },
  CANCELLED: { label: 'Annulés', tone: 'warning' },
  BLOCKED: { label: 'Bloqués', tone: 'danger' },
  REFUNDED: { label: 'Remboursés', tone: 'info' },
};

const PASS_TYPE: Record<string, string> = {
  INVITATION: 'Invitations',
  BILLET: 'Billets',
  VIP: 'VIP',
  STAFF: 'Équipe',
  MEDIA: 'Presse',
  PARTENAIRE: 'Partenaires',
  ORGANISATEUR: 'Organisateurs',
  BACKSTAGE: 'Backstage',
};

const GENERIC: Record<string, { label: string; tone: Tone }> = {
  pending: { label: 'En attente', tone: 'warning' },
  created: { label: 'Créées', tone: 'neutral' },
  distributed: { label: 'Distribuées', tone: 'info' },
  sent: { label: 'Envoyées', tone: 'info' },
  accepted: { label: 'Acceptées', tone: 'success' },
  claimed: { label: 'Récupérées', tone: 'success' },
  scanned: { label: 'Scannées', tone: 'success' },
  used: { label: 'Utilisés', tone: 'success' },
  valid: { label: 'Valides', tone: 'gold' },
  active: { label: 'Actifs', tone: 'gold' },
  cancelled: { label: 'Annulés', tone: 'warning' },
  expired: { label: 'Expirés', tone: 'neutral' },
  refunded: { label: 'Remboursés', tone: 'info' },
  declined: { label: 'Refusées', tone: 'danger' },
};

function toRows(
  map: Record<string, number>,
  labels: Record<string, { label: string; tone: Tone } | string>,
): { label: string; value: number; tone?: Tone }[] {
  return Object.entries(map)
    .sort((a, b) => b[1] - a[1])
    .map(([key, value]) => {
      const entry = labels[key];
      if (typeof entry === 'string') return { label: entry, value };
      return { label: entry?.label ?? key.replace(/_/g, ' '), value, tone: entry?.tone };
    });
}

function sum(map: Record<string, number>, keys?: string[]): number {
  return Object.entries(map)
    .filter(([key]) => !keys || keys.includes(key))
    .reduce((total, [, value]) => total + value, 0);
}

export function AdminTicketsSection() {
  useTheme();
  const load = useAdminLoad(loadAccessOverview, []);
  return (
    <AdminAsync load={load}>
      {(d) => (
        <View style={styles.wrap}>
          <AdminKpis
            items={[
              { label: 'Invitations créées', value: fmtInt(sum(d.invitationsByStatus)), tone: 'gold' },
              {
                label: 'Billets réglés',
                value: fmtInt(
                  sum(d.ticketsByStatus) -
                    (d.ticketsByStatus.pending ?? 0) -
                    (d.ticketsByStatus.refunded ?? 0) -
                    (d.ticketsByStatus.cancelled ?? 0),
                ),
                tone: 'gold',
              },
              { label: 'Accès émis', value: fmtInt(sum(d.passesByStatus)) },
              { label: 'Accès utilisés', value: fmtInt(d.passesByStatus.CHECKED_IN ?? 0), tone: 'success' },
            ]}
          />
          <AdminCard title="Accès par type" hint="Pass INVORA émis, toutes catégories.">
            <AdminCountRows rows={toRows(d.passesByType, PASS_TYPE)} />
          </AdminCard>
          <AdminCard title="Accès par état">
            <AdminCountRows rows={toRows(d.passesByStatus, PASS_STATUS)} />
          </AdminCard>
          <AdminCard title="Invitations par état">
            <AdminCountRows rows={toRows(d.invitationsByStatus, GENERIC)} />
          </AdminCard>
          <AdminCard title="Billets par état">
            <AdminCountRows rows={toRows(d.ticketsByStatus, GENERIC)} />
          </AdminCard>
        </View>
      )}
    </AdminAsync>
  );
}

const SCAN_RESULT: Record<string, { label: string; tone: Tone }> = {
  valid: { label: 'Acceptés', tone: 'success' },
  invalid: { label: 'Invalides', tone: 'danger' },
  duplicate: { label: 'Déjà utilisés', tone: 'warning' },
  expired: { label: 'Expirés', tone: 'neutral' },
};

const SEVERITY: Record<string, { label: string; tone: Tone }> = {
  critical: { label: 'Critiques', tone: 'danger' },
  warning: { label: 'Alertes', tone: 'warning' },
  info: { label: 'Informations', tone: 'info' },
};

export function AdminAccessControlSection() {
  useTheme();
  const load = useAdminLoad(loadAccessOverview, []);
  return (
    <AdminAsync load={load}>
      {(d) => {
        const refused = sum(d.scansByResult, ['invalid', 'duplicate', 'expired']);
        const alerts = sum(d.alertsBySeverity30d);
        return (
          <View style={styles.wrap}>
            <AdminKpis
              items={[
                { label: 'Scans enregistrés', value: fmtInt(sum(d.scansByResult)), hint: `${fmtInt(d.scansLast24h)} sur 24 h` },
                { label: 'Entrées acceptées', value: fmtInt(d.scansByResult.valid ?? 0), tone: 'success' },
                { label: 'Entrées refusées', value: fmtInt(refused), tone: refused ? 'warning' : undefined },
                { label: 'Alertes sécurité (30 j)', value: fmtInt(alerts), tone: (d.alertsBySeverity30d.critical ?? 0) > 0 ? 'danger' : undefined },
                { label: 'Postes scanner actifs', value: fmtInt(d.activeScannerSeats) },
              ]}
            />
            <AdminCard title="Résultats des scans">
              <AdminCountRows rows={toRows(d.scansByResult, SCAN_RESULT)} />
            </AdminCard>
            <AdminCard title="Alertes par gravité" hint="30 derniers jours.">
              <AdminCountRows rows={toRows(d.alertsBySeverity30d, SEVERITY)} />
            </AdminCard>
            <AdminSectionTitle title="Dernières alertes des scanners" />
            {d.recentAlerts.length === 0 ? (
              <AdminEmpty title="Aucune alerte" hint="Les scanners n’ont signalé aucun incident." icon="shield-checkmark-outline" />
            ) : (
              <View style={styles.list}>
                {d.recentAlerts.map((row) => (
                  <AdminItem
                    key={String(row.id)}
                    title={str(row, 'message') || str(row, 'alertKind') || 'Alerte'}
                    subtitle={str(row, 'eventTitle') || 'Événement inconnu'}
                    status={<AdminStatus value={row.severity} />}
                    lines={[`${str(row, 'alertKind').replace(/_/g, ' ')} · ${fmtDate(row.createdAt, true)}`]}
                  />
                ))}
              </View>
            )}
          </View>
        );
      }}
    </AdminAsync>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: 12 },
  list: { gap: 8 },
  pills: { alignItems: 'flex-end', gap: 4 },
}));
