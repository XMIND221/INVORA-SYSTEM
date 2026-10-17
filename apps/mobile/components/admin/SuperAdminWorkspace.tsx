import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  Text,
  TextInput,
  View,
} from 'react-native';
import { AdminConsoleTabs } from '@/components/admin/AdminConsoleTabs';
import { AdminLivePanel } from '@/components/admin/AdminLivePanel';
import { AdminTrendChart } from '@/components/admin/AdminTrendChart';
import { AdminWebSheet } from '@/components/admin/AdminWebSheet';
import { PressableClean } from '@/components/PressableClean';
import { InvoraFineScrollView } from '@/components/ux/InvoraFineScrollView';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { env } from '@/lib/env';
import {
  HOSTED_WEB_ADMIN_URL,
  SUPER_ADMIN_SECTIONS,
  fetchIsSuperAdmin,
  loadSuperAdminSection,
  logPlatformAdminLogin,
  platformAdminAdjustCredits,
  platformAdminReplySupportTicket,
  platformAdminSetEventAction,
  platformAdminSetUserStatus,
  reviewPayout,
  reviewProfessionalApplication,
  reviewReferralApplication,
  type SuperAdminPayload,
  type SuperAdminSectionId,
} from '@/services/platform-admin.service';

const TITLE_KEYS = [
  'fullName',
  'full_name',
  'title',
  'establishment_name',
  'establishmentName',
  'subject',
  'event_title',
  'eventTitle',
  'userName',
  'organizerName',
  'displayName',
  'action',
  'reference',
  'email',
  'name',
];

const META_KEYS = [
  'email',
  'accountStatus',
  'status',
  'paymentStatus',
  'payment_status',
  'txType',
  'primaryRole',
  'organizerEmail',
  'city',
  'credits',
  'amountFcfa',
  'gross_fcfa',
  'createdAt',
  'created_at',
];

function textOf(row: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const value = row[key];
    if (value != null && String(value).trim()) return String(value);
  }
  return '';
}

function rowId(row: Record<string, unknown>): string {
  return String(row.id ?? row.userId ?? row.user_id ?? '');
}

type DeskId = 'vue' | 'comptes' | 'activite' | 'finance' | 'reglages';
type PaneId = 'live' | SuperAdminSectionId;

const DESKS: { id: DeskId; label: string; panes: { id: PaneId; label: string }[] }[] = [
  {
    id: 'vue',
    label: 'Vue',
    panes: [
      { id: 'live', label: 'Synthèse' },
      { id: 'tableau', label: 'Tableau' },
      { id: 'logs', label: 'Journaux' },
    ],
  },
  {
    id: 'comptes',
    label: 'Comptes',
    panes: [
      { id: 'utilisateurs', label: 'Utilisateurs' },
      { id: 'professionnels', label: 'Établissements' },
      { id: 'support', label: 'Support' },
    ],
  },
  {
    id: 'activite',
    label: 'Activité',
    panes: [
      { id: 'evenements', label: 'Événements' },
      { id: 'lieux', label: 'Lieux' },
      { id: 'sms', label: 'SMS' },
    ],
  },
  {
    id: 'finance',
    label: 'Finance',
    panes: [
      { id: 'finances', label: '30 jours' },
      { id: 'paiements', label: 'Paiements' },
      { id: 'credits', label: 'Crédits' },
      { id: 'transactions', label: 'Transactions' },
      { id: 'retraits', label: 'Retraits' },
      { id: 'parrainage', label: 'Parrainage' },
    ],
  },
  {
    id: 'reglages',
    label: 'Réglages',
    panes: [{ id: 'parametres', label: 'Plateforme' }],
  },
];

export function SuperAdminWorkspace() {
  useTheme();
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [desk, setDesk] = useState<DeskId>('vue');
  const [section, setSection] = useState<PaneId>('live');
  const [payload, setPayload] = useState<SuperAdminPayload | null>(null);
  const [loadedSection, setLoadedSection] = useState<SuperAdminSectionId | null>(null);
  const [loading, setLoading] = useState(false);
  const loadGen = useRef(0);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [creditUserId, setCreditUserId] = useState('');
  const [creditDelta, setCreditDelta] = useState('');
  const [creditReason, setCreditReason] = useState('');
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [reply, setReply] = useState('');
  const [webOpen, setWebOpen] = useState(false);
  const [query, setQuery] = useState('');

  const hostedWebAdmin = 'https://invora-admin.vercel.app';
  const webAdminUrl = env.appUrl.startsWith('https://')
    ? env.appUrl.replace(/\/$/, '')
    : hostedWebAdmin;

  useEffect(() => {
    let cancelled = false;
    void fetchIsSuperAdmin()
      .then((ok) => {
        if (cancelled) return;
        setAllowed(ok);
        if (ok) void logPlatformAdminLogin().catch(() => undefined);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setAllowed(false);
        setError(err instanceof Error ? err.message : 'Accès impossible.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const refresh = useCallback(async (id: SuperAdminSectionId) => {
    const gen = ++loadGen.current;
    setLoading(true);
    setError(null);
    try {
      const next = await loadSuperAdminSection(id);
      if (gen !== loadGen.current) return;
      setPayload(next);
      setLoadedSection(id);
    } catch (err) {
      if (gen !== loadGen.current) return;
      setPayload(null);
      setLoadedSection(null);
      setError(err instanceof Error ? err.message : 'Chargement impossible.');
    } finally {
      if (gen === loadGen.current) setLoading(false);
    }
  }, []);

  function openPane(id: PaneId) {
    loadGen.current += 1;
    setSection(id);
    setTicketId(null);
    setReply('');
    setQuery('');
    setPayload(null);
    setLoadedSection(null);
    setError(null);
    setLoading(id !== 'live');
    if (id !== 'live') void refresh(id);
  }

  function openDesk(id: DeskId) {
    const next = DESKS.find((item) => item.id === id);
    setDesk(id);
    openPane(next?.panes[0]?.id ?? 'live');
  }

  async function run(id: string, task: () => Promise<void>) {
    setBusyId(id);
    try {
      await task();
      if (section && section !== 'live') await refresh(section);
    } catch (err) {
      Alert.alert('Action impossible', err instanceof Error ? err.message : 'Erreur.');
    } finally {
      setBusyId(null);
    }
  }

  if (allowed == null) {
    return <ActivityIndicator color={colors.accent} style={styles.loader} />;
  }

  if (!allowed) {
    return (
      <View style={styles.block}>
        <Text style={styles.title}>Super admin</Text>
        <Text style={styles.copy}>
          Cet espace est réservé au compte super admin INVORA. L’administration web reste le
          back-office hébergé.
        </Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <PressableClean style={styles.action} pressedOpacity={0.85} onPress={() => setWebOpen(true)}>
          <Text style={styles.actionText}>Ouvrir l’administration web</Text>
        </PressableClean>
        <AdminWebSheet url={webOpen ? HOSTED_WEB_ADMIN_URL : null} onClose={() => setWebOpen(false)} />
      </View>
    );
  }

  const currentDesk = DESKS.find((item) => item.id === desk) ?? DESKS[0];
  const isLive = section === 'live';
  const listSection = isLive ? null : section;
  const current = listSection
    ? SUPER_ADMIN_SECTIONS.find((item) => item.id === listSection)
    : undefined;
  const ready = Boolean(listSection && loadedSection === listSection && payload);

  return (
    <View style={styles.console}>
      <View style={styles.chrome}>
        <Text style={styles.kicker}>Console</Text>
        <AdminConsoleTabs
          tabs={DESKS.map((item) => ({ id: item.id, label: item.label }))}
          value={desk}
          onChange={openDesk}
        />
        <AdminConsoleTabs
          tone="secondary"
          tabs={currentDesk.panes}
          value={section}
          onChange={openPane}
        />
        {!isLive && current ? (
          <Text style={styles.copy}>{current.hint}</Text>
        ) : null}
      </View>
      <InvoraFineScrollView
        contentContainerStyle={styles.list}
        refreshControl={
          listSection ? (
            <RefreshControl
              refreshing={loading}
              onRefresh={() => void refresh(listSection)}
            />
          ) : undefined
        }
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled
      >
      {!isLive && section !== 'parametres' ? (
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Filtrer cette liste"
        placeholderTextColor={colors.textMuted}
        style={styles.input}
        autoCapitalize="none"
      />
      ) : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading && !ready ? <ActivityIndicator color={colors.accent} style={styles.loader} /> : null}

      {isLive ? <AdminLivePanel onOpenWeb={() => setWebOpen(true)} /> : null}

      {section === 'parametres' ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Deux administrations</Text>
          <Text style={styles.copy}>
            Celle-ci vit dans le compte INVORA super admin. L’autre est le back-office web
            hébergé, avec les mêmes droits plateforme.
          </Text>
          <Text style={styles.url} selectable>
            {webAdminUrl ? `${webAdminUrl}/admin` : 'Le back-office web se publie sur son hôte HTTPS.'}
          </Text>
        </View>
      ) : null}

      {section === 'credits' ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Ajuster un solde</Text>
          <TextInput
            value={creditUserId}
            onChangeText={setCreditUserId}
            placeholder="Identifiant utilisateur"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            style={styles.input}
          />
          <TextInput
            value={creditDelta}
            onChangeText={(value) => setCreditDelta(value.replace(/[^\d-]/g, '').slice(0, 8))}
            placeholder="Delta, ex. 10 ou -5"
            placeholderTextColor={colors.textMuted}
            keyboardType="numbers-and-punctuation"
            style={styles.input}
          />
          <TextInput
            value={creditReason}
            onChangeText={setCreditReason}
            placeholder="Motif"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
          />
          <PressableClean
            style={styles.action}
            pressedOpacity={0.85}
            onPress={() => {
              const delta = Number(creditDelta);
              if (!creditUserId.trim() || !Number.isFinite(delta) || delta === 0 || !creditReason.trim()) {
                Alert.alert('Ajustement', 'Indiquez l’utilisateur, un delta non nul et un motif.');
                return;
              }
              void run('adjust', async () => {
                await platformAdminAdjustCredits(creditUserId.trim(), delta, creditReason.trim());
                setCreditDelta('');
                setCreditReason('');
              });
            }}
          >
            <Text style={styles.actionText}>{busyId === 'adjust' ? 'En cours…' : 'Appliquer'}</Text>
          </PressableClean>
        </View>
      ) : null}

      {ready && payload.metrics.length ? (
        <View style={styles.metrics}>
          {payload.metrics.map((metric) => (
            <SurfaceCard key={metric.label} flat style={styles.metric}>
              <Text style={styles.metricValue}>{metric.value}</Text>
              <Text style={styles.metricLabel}>{metric.label}</Text>
            </SurfaceCard>
          ))}
        </View>
      ) : null}

      {ready && payload.charts?.length ? (
        <View style={styles.charts}>
          {payload.charts.map((chart) => (
            <AdminTrendChart
              key={chart.title}
              title={chart.title}
              points={chart.points}
              color={chart.color}
            />
          ))}
        </View>
      ) : null}

      {ready && payload.rows.length === 0 && section !== 'parametres' && section !== 'tableau' && section !== 'finances' && !loading ? (
        <Text style={styles.copy}>Aucune ligne.</Text>
      ) : null}

      {ready ? payload.rows
        .filter((row) => {
          const needle = query.trim().toLowerCase();
          if (!needle) return true;
          const hay = `${textOf(row, TITLE_KEYS)} ${textOf(row, META_KEYS)}`.toLowerCase();
          return hay.includes(needle);
        })
        .map((row, index) => {
        const id = rowId(row) || String(index);
        const title = textOf(row, TITLE_KEYS) || 'Entrée';
        const meta = textOf(row, META_KEYS);
        const status = textOf(row, ['accountStatus', 'status', 'paymentStatus', 'payment_status']);
        return (
          <SurfaceCard key={`${section}-${id}-${index}`} flat style={styles.card}>
            <View style={styles.cardHead}>
              <Text style={styles.cardTitle}>{title}</Text>
              {status ? (
                <View style={styles.statusPill}>
                  <Text style={styles.statusText}>{status}</Text>
                </View>
              ) : null}
            </View>
            {meta ? <Text style={styles.copy}>{meta}</Text> : null}
            {section === 'utilisateurs' && id ? (
              <PressableClean
                style={styles.action}
                pressedOpacity={0.85}
                onPress={() => {
                  const next = String(row.accountStatus) === 'suspended' ? 'active' : 'suspended';
                  void run(id, () => platformAdminSetUserStatus(id, next));
                }}
              >
                <Text style={styles.actionText}>
                  {busyId === id
                    ? 'En cours…'
                    : String(row.accountStatus) === 'suspended'
                      ? 'Réactiver'
                      : 'Suspendre'}
                </Text>
              </PressableClean>
            ) : null}
            {section === 'evenements' && id ? (
              <View style={styles.actions}>
                <PressableClean
                  style={styles.action}
                  pressedOpacity={0.85}
                  onPress={() =>
                    void run(id, () =>
                      platformAdminSetEventAction(id, row.adminSuspended ? 'unsuspend' : 'suspend'),
                    )
                  }
                >
                  <Text style={styles.actionText}>
                    {row.adminSuspended ? 'Rétablir' : 'Suspendre'}
                  </Text>
                </PressableClean>
                <PressableClean
                  style={styles.actionGhost}
                  pressedOpacity={0.85}
                  onPress={() => void run(`${id}-archive`, () => platformAdminSetEventAction(id, 'archive'))}
                >
                  <Text style={styles.actionGhostText}>Archiver</Text>
                </PressableClean>
              </View>
            ) : null}
            {section === 'credits' && (row.userId || row.user_id) ? (
              <PressableClean
                pressedOpacity={0.85}
                onPress={() => setCreditUserId(String(row.userId ?? row.user_id))}
              >
                <Text style={styles.link}>Utiliser cet utilisateur</Text>
              </PressableClean>
            ) : null}
            {section === 'support' && id ? (
              <PressableClean pressedOpacity={0.85} onPress={() => setTicketId(id)}>
                <Text style={styles.link}>{ticketId === id ? 'Ticket sélectionné' : 'Répondre'}</Text>
              </PressableClean>
            ) : null}
            {section === 'professionnels' && id && String(row.status) === 'pending' ? (
              <View style={styles.actions}>
                <PressableClean
                  style={styles.action}
                  pressedOpacity={0.85}
                  onPress={() => void run(id, () => reviewProfessionalApplication(id, 'approved'))}
                >
                  <Text style={styles.actionText}>Approuver</Text>
                </PressableClean>
                <PressableClean
                  style={styles.actionGhost}
                  pressedOpacity={0.85}
                  onPress={() => void run(`${id}-no`, () => reviewProfessionalApplication(id, 'rejected'))}
                >
                  <Text style={styles.actionGhostText}>Refuser</Text>
                </PressableClean>
              </View>
            ) : null}
            {section === 'parrainage' && id && String(row.status) === 'pending' ? (
              <View style={styles.actions}>
                <PressableClean
                  style={styles.action}
                  pressedOpacity={0.85}
                  onPress={() => void run(id, () => reviewReferralApplication(id, 'approved'))}
                >
                  <Text style={styles.actionText}>Approuver</Text>
                </PressableClean>
                <PressableClean
                  style={styles.actionGhost}
                  pressedOpacity={0.85}
                  onPress={() => void run(`${id}-no`, () => reviewReferralApplication(id, 'rejected'))}
                >
                  <Text style={styles.actionGhostText}>Refuser</Text>
                </PressableClean>
              </View>
            ) : null}
            {section === 'retraits' && id ? (
              <View style={styles.actions}>
                <PressableClean
                  style={styles.action}
                  pressedOpacity={0.85}
                  onPress={() => void run(id, () => reviewPayout(row, 'approve'))}
                >
                  <Text style={styles.actionText}>Approuver</Text>
                </PressableClean>
                <PressableClean
                  style={styles.actionGhost}
                  pressedOpacity={0.85}
                  onPress={() => void run(`${id}-no`, () => reviewPayout(row, 'reject'))}
                >
                  <Text style={styles.actionGhostText}>Refuser</Text>
                </PressableClean>
              </View>
            ) : null}
          </SurfaceCard>
        );
      }) : null}

      {section === 'support' && ticketId ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Réponse</Text>
          <TextInput
            value={reply}
            onChangeText={setReply}
            placeholder="Message au ticket"
            placeholderTextColor={colors.textMuted}
            multiline
            style={[styles.input, styles.inputMulti]}
          />
          <PressableClean
            style={styles.action}
            pressedOpacity={0.85}
            onPress={() => {
              if (!reply.trim()) return;
              void run('reply', async () => {
                await platformAdminReplySupportTicket(ticketId, reply.trim());
                setReply('');
                setTicketId(null);
              });
            }}
          >
            <Text style={styles.actionText}>{busyId === 'reply' ? 'Envoi…' : 'Envoyer'}</Text>
          </PressableClean>
        </View>
      ) : null}
        <AdminWebSheet url={webOpen ? HOSTED_WEB_ADMIN_URL : null} onClose={() => setWebOpen(false)} />
      </InvoraFineScrollView>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  console: { flex: 1, minHeight: 0 },
  chrome: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(212,175,55,0.22)',
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.sm,
  },
  block: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.sm,
  },
  kicker: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 28,
    color: colors.textPrimary,
  },
  copy: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  error: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.error,
  },
  loader: {
    marginTop: spacing.lg,
  },
  backChip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  back: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.textPrimary,
  },
  module: { marginTop: spacing.md, gap: 8 },
  moduleTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  moduleGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  moduleTile: {
    width: '47%',
    minHeight: 84,
    padding: 12,
    gap: 4,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  sectionTitle: {
    fontFamily: fonts.sansMedium,
    fontSize: 16,
    color: colors.textPrimary,
  },
  sectionHint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textSecondary,
  },
  card: { gap: 8 },
  cardHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  cardTitle: {
    flex: 1,
    fontFamily: fonts.sansMedium,
    fontSize: 15,
    color: colors.textPrimary,
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  statusText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 10,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  metrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  charts: { gap: 10 },
  metric: {
    width: '47%',
    gap: 2,
  },
  metricValue: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 20,
    color: colors.textPrimary,
  },
  metricLabel: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textSecondary,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.textPrimary,
  },
  inputMulti: {
    minHeight: 88,
    textAlignVertical: 'top',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  action: {
    alignSelf: 'flex-start',
    marginTop: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.textPrimary,
  },
  actionText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.background,
  },
  actionGhost: {
    alignSelf: 'flex-start',
    marginTop: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  actionGhostText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.textPrimary,
  },
  link: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.accentText,
  },
  url: {
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    color: colors.textPrimary,
  },
}));
