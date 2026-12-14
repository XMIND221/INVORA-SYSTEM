import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import { CachedCoverImage } from '@/components/media/CachedCoverImage';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { isEventReadOnly } from '@/lib/archive-system';
import { hubModuleFromRoute } from '@/lib/event-hub-modules';
import { feedback } from '@/lib/feedback';
import { formatFcfa } from '@/lib/format-fcfa';
import { shareEventPublic } from '@/lib/visitor-share';
import { CancellationInbox } from '@/components/event-hub/CancellationInbox';
import { useEventHubAccess } from '@/hooks/useEventHubAccess';
import type { MockEvent } from '@/lib/invora-mock';
import { listCoverPackModule, listCoverSourceSync } from '@/lib/perf/list-cover-source';
import { resolveEventCoverUri } from '@/lib/resolve-event-cover';
import type { useExperienceHub } from '@/hooks/useExperienceHub';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import {
  colors,
  fonts,
  gradients,
  radius,
  spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Hub = ReturnType<typeof useExperienceHub>;

type Props = {
  event: MockEvent;
  hub: Hub;
};

type Action = {
  id: string;
  icon: InvoraIconName;
  title: string;
  subtitle: string;
  route: string;
};

/**
 * Hub VENDRE — cockpit vente complet :
 * héros · KPI vente · action · grille vente · terrain · liens.
 */
export function VendreHubWorkspace({ event, hub }: Props) {
  useTheme();
  const router = useRouter();
  const access = useEventHubAccess(event.id);
  const eventRecord = hub.event;
  const vendre = hub.vendre;
  const scanner = hub.scanner;

  const ticketTypes = vendre?.ticketTypesCount ?? 0;
  const sold = vendre?.ticketsSold ?? eventRecord?.analytics.ticketsSold ?? 0;
  const used = vendre?.ticketsUsed ?? 0;
  const gross = vendre?.grossRevenueFcfa ?? eventRecord?.analytics.revenueFcfa ?? 0;
  const net = vendre?.organizerNetFcfa ?? 0;
  const scansToday = scanner?.scansToday ?? event.scansToday ?? 0;
  const validated = scanner?.validated ?? 0;
  const denied = scanner?.denied ?? 0;
  const isPublished = eventRecord?.status === 'published' || eventRecord?.status === 'live';
  const isLive = eventRecord?.status === 'live';
  const isReadOnly = eventRecord ? isEventReadOnly(eventRecord) : true;
  const [sharing, setSharing] = useState(false);

  const primary = useMemo(() => {
    if (ticketTypes === 0) {
      return {
        title: 'Créer une offre',
        hint: 'Billet ou pass — prix, stock, fenêtre de vente.',
        cta: 'Créer une offre',
        route: 'billets/create',
      };
    }
    if (!isPublished) {
      return {
        title: 'Publier pour vendre',
        hint: 'Rendez l’événement visible et ouvrez la billetterie.',
        cta: 'Publier',
        route: 'parametres',
      };
    }
    if (sold === 0) {
      return {
        title: 'Lancer les ventes',
        hint: 'Partagez le lien / QR Achat pour que le public achète.',
        cta: 'Communication & QR Achat',
        route: 'studio',
      };
    }
    if (isLive || scansToday > 0 || used > 0) {
      return {
        title: 'Contrôler le terrain',
        hint: `${sold} vendu${sold > 1 ? 's' : ''} · ${validated} entrée${validated > 1 ? 's' : ''} · agents Sécurité.`,
        cta: 'Ouvrir Terrain',
        route: 'jour-j',
      };
    }
    return {
      title: 'Suivre les ventes',
      hint: `${sold} billet${sold > 1 ? 's' : ''} · net ${formatFcfa(net)}.`,
      cta: 'Voir les ventes',
      route: 'statistiques',
    };
  }, [ticketTypes, isPublished, sold, isLive, scansToday, used, validated, net]);

  if (!eventRecord) return null;

  const coverUri = resolveEventCoverUri(eventRecord.coverUrl, event.coverUrl);
  const coverSource = listCoverSourceSync(eventRecord);
  const packModule = listCoverPackModule(eventRecord);
  const place =
    eventRecord.locationAddress?.split(',')[0]?.trim() ||
    event.location.split(',')[0]?.trim() ||
    event.location ||
    '—';
  const when = event.dateLabel && event.dateLabel !== '—' ? event.dateLabel : null;

  const saleActions: Action[] = ([
    {
      id: 'offers',
      icon: 'ticket',
      title: 'Offres',
      subtitle:
        ticketTypes === 0
          ? 'Créer billets & pass'
          : `${ticketTypes} offre${ticketTypes > 1 ? 's' : ''} · stock`,
      route: 'billets',
    },
    {
      id: 'communication',
      icon: 'megaphone',
      title: 'Communication',
      subtitle: 'QR Achat · lien · Mother Card',
      route: 'studio',
    },
    {
      id: 'social',
      icon: 'image',
      title: 'Cartes sociales',
      subtitle: 'Story 9:16 · sans QR',
      route: 'cartes-sociales',
    },
    {
      id: 'sales',
      icon: 'stats',
      title: 'Ventes',
      subtitle: sold === 0 ? 'Aucune vente' : `${sold} vendu${sold > 1 ? 's' : ''} · suivi`,
      route: 'statistiques',
    },
    {
      id: 'revenue',
      icon: 'wallet',
      title: 'Revenus',
      subtitle: net > 0 ? `Net ${formatFcfa(net)}` : 'Encaissements & retraits',
      route: 'wallet',
    },
  ] as Action[]).filter((a) => {
    const mod = hubModuleFromRoute(a.route);
    return mod != null && access.canAccessModule(mod);
  });

  const opsActions: Action[] = ([
    {
      id: 'broadcast',
      icon: 'megaphone',
      title: 'Prévenir les acheteurs',
      subtitle: 'WhatsApp · horaire, lieu, info',
      route: 'prevenir',
    },
    {
      id: 'seating',
      icon: 'grid',
      title: 'Plan de salle',
      subtitle: 'Pilotez tables et places',
      route: 'plan-de-salle',
    },
    {
      id: 'terrain',
      icon: 'scan',
      title: 'Agents scanner',
      subtitle:
        scansToday > 0
          ? `${scansToday} scan${scansToday > 1 ? 's' : ''} · agents`
          : 'Live · agents · scanner',
      route: 'jour-j',
    },
    {
      id: 'supports',
      icon: 'layers',
      title: 'Supports',
      subtitle: 'Billets · cartes · visuels',
      route: 'supports',
    },
    {
      id: 'activity',
      icon: 'pulse',
      title: 'Activité',
      subtitle: 'Journal des ventes & scans',
      route: 'activite',
    },
    {
      id: 'settings',
      icon: 'settings',
      title: 'Paramètres',
      subtitle: 'Photo · titre · date · lieu',
      route: 'parametres',
    },
  ] as Action[]).filter((a) => {
    if (a.id === 'broadcast') return access.canAccessModule('parametres');
    const mod = hubModuleFromRoute(a.route);
    return mod != null && access.canAccessModule(mod);
  });

  function open(route: string) {
    router.push(`/(tabs)/evenements/${event.id}/${route}` as never);
  }

  async function onShare() {
    if (sharing) return;
    setSharing(true);
    try {
      const result = await shareEventPublic({
        eventId: event.id,
        title: event.title,
        location: eventRecord?.locationAddress || event.location,
        dateLabel: event.dateLabel,
        startsAt: eventRecord?.startsAt ?? null,
      });
      if (result === 'shared') feedback.success('Lien partagé.');
      else if (result === 'blocked' || result === 'unavailable') {
        feedback.error('Partage impossible pour le moment.');
      }
    } finally {
      setSharing(false);
    }
  }

  const countdown = (() => {
    const iso = eventRecord.startsAt;
    if (!iso) return null;
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    const now = new Date();
    const days = Math.round(
      (Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) /
        86_400_000,
    );
    if (days > 1) return `J-${String(days)}`;
    if (days === 1) return 'Demain';
    if (days === 0) return 'Aujourd’hui';
    return null;
  })();
  const entries = validated || used;
  const entryRate = sold > 0 ? Math.round((Math.min(entries, sold) / sold) * 100) : 0;
  const statusText = isLive ? 'En cours' : isPublished ? 'Publié' : 'Brouillon';

  type Quick = { id: string; icon: InvoraIconName; label: string; onPress: () => void };
  const quick: Quick[] = [];
  if (!isReadOnly && access.canAccessModule('billets')) {
    quick.push({ id: 'new', icon: 'add', label: 'Offre', onPress: () => open('billets/create') });
  }
  if (isPublished) {
    quick.push({ id: 'share', icon: 'share-social', label: sharing ? '…' : 'Partager', onPress: () => void onShare() });
  }
  if (opsActions.some((a) => a.id === 'terrain')) {
    quick.push({ id: 'scan', icon: 'scan', label: 'Scanner', onPress: () => open('jour-j') });
  }
  if (saleActions.some((a) => a.id === 'sales')) {
    quick.push({ id: 'sales', icon: 'stats', label: 'Ventes', onPress: () => open('statistiques') });
  }

  const extra: { id: string; icon: InvoraIconName; title: string; subtitle: string; onPress: () => void }[] = [];
  if (isPublished) {
    extra.push({
      id: 'visitor',
      icon: 'compass',
      title: 'Voir comme un visiteur',
      subtitle: 'La page publique de vente',
      onPress: () =>
        router.push({
          pathname: '/(tabs)/explorer/etablissement/[eventId]' as never,
          params: { eventId: event.id, title: event.title },
        } as never),
    });
  }
  if (access.canAccessModule('collaborateurs')) {
    extra.push({
      id: 'collab',
      icon: 'briefcase',
      title: 'Collaborateurs',
      subtitle: 'Équipe et droits',
      onPress: () => open('collaborateurs'),
    });
  }

  const groups = [
    { id: 'sale', title: 'VENTE', rows: saleActions.map((a) => ({ ...a, onPress: () => open(a.route) })) },
    { id: 'ops', title: 'TERRAIN & OPÉRATIONS', rows: opsActions.map((a) => ({ ...a, onPress: () => open(a.route) })) },
    { id: 'more', title: 'PLUS', rows: extra.map((a) => ({ ...a, route: '' })) },
  ];

  return (
    <View style={styles.wrap}>
      {/* ── Couverture immersive ─────────────────────────────── */}
      <View style={styles.hero}>
        <CachedCoverImage
          uri={coverUri}
          source={coverSource}
          packModule={packModule}
          style={styles.heroCover}
          placeholderColors={gradients.vendre}
          recyclingKey={eventRecord.id}
          priority="high"
        />
        <LinearGradient
          colors={['rgba(11,14,19,0.15)', 'rgba(11,14,19,0.4)', 'rgba(11,14,19,0.96)']}
          locations={[0, 0.4, 1]}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <View style={styles.heroTop}>
          <View style={styles.pill}>
            <View style={[styles.dot, !isPublished && !isLive && styles.dotDraft]} />
            <Text style={styles.pillTxt}>{statusText.toUpperCase()}</Text>
          </View>
          {countdown ? (
            <View style={styles.pill}>
              <Text style={styles.countTxt}>{countdown}</Text>
            </View>
          ) : null}
        </View>
        <View style={styles.heroBottom}>
          <Text style={styles.heroKicker}>BILLETTERIE</Text>
          <Text style={styles.heroTitle} numberOfLines={2}>
            {event.title}
          </Text>
          <Text style={styles.heroMeta} numberOfLines={1}>
            {[when, place !== '—' ? place : null].filter(Boolean).join(' · ')}
          </Text>
          <View style={styles.revenueRow}>
            <Text style={styles.revenueLabel}>Revenu net</Text>
            <Text style={styles.revenueValue}>{formatFcfa(net)}</Text>
          </View>
          <View style={styles.heroStats}>
            <HeroStat value={String(sold)} label="Vendus" />
            <View style={styles.heroDiv} />
            <HeroStat value={String(entries)} label="Entrées" />
            <View style={styles.heroDiv} />
            <HeroStat value={String(denied)} label="Refus" />
            <View style={styles.heroDiv} />
            <HeroStat value={String(ticketTypes)} label="Offres" />
          </View>
        </View>
      </View>

      <CancellationInbox eventId={event.id} />

      {/* ── Raccourcis ───────────────────────────────────────── */}
      {quick.length > 0 ? (
        <View style={styles.quickRow}>
          {quick.map((q) => (
            <PressableClean
              key={q.id}
              style={styles.quick}
              onPress={q.onPress}
              pressedOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel={q.label}
            >
              <View style={[styles.quickIcon, q.id === 'new' && styles.quickIconMain]}>
                <InvoraIcon name={q.icon} size={20} color={q.id === 'new' ? colors.textOnAccent : colors.accentText} />
              </View>
              <Text style={styles.quickLbl}>{q.label}</Text>
            </PressableClean>
          ))}
        </View>
      ) : null}

      {/* ── À faire maintenant ───────────────────────────────── */}
      {!isReadOnly ? (
        <View style={styles.mission}>
          <Text style={styles.missionKicker}>À FAIRE MAINTENANT</Text>
          <Text style={styles.missionTitle}>{primary.title}</Text>
          <Text style={styles.missionHint}>{primary.hint}</Text>
          <CtaButton
            label={primary.cta}
            variant="braise"
            icon={<InvoraIcon name="arrow-forward" size={15} color={colors.textOnAccent} />}
            onPress={() => open(primary.route)}
          />
        </View>
      ) : (
        <View style={styles.readOnlyBanner}>
          <InvoraIcon name="lock-closed" size={14} color={colors.textMuted} />
          <Text style={styles.readOnlyTxt}>Événement en lecture seule</Text>
        </View>
      )}

      {/* ── Performance ──────────────────────────────────────── */}
      <View style={styles.perf}>
        <Text style={styles.groupTitle}>PERFORMANCE</Text>
        <View style={styles.perfGrid}>
          <PerfCell label="Chiffre d’affaires brut" value={formatFcfa(gross)} />
          <PerfCell label="Revenu net" value={formatFcfa(net)} strong />
        </View>
        <View style={styles.perfBarHead}>
          <Text style={styles.perfBarLabel}>Billets scannés à l’entrée</Text>
          <Text style={styles.perfBarValue}>
            {entries}/{sold} <Text style={styles.perfPct}> {entryRate} %</Text>
          </Text>
        </View>
        <View style={styles.track}>
          <View style={[styles.bar, { width: `${String(entryRate)}%` }]} />
        </View>
      </View>

      {/* ── Espaces ──────────────────────────────────────────── */}
      {groups.map((g) =>
        g.rows.length === 0 ? null : (
          <View key={g.id} style={styles.group}>
            <Text style={styles.groupTitle}>{g.title}</Text>
            <View style={styles.list}>
              {g.rows.map((r, i) => (
                <PressableClean
                  key={r.id}
                  style={[styles.row, i === g.rows.length - 1 && styles.rowLast]}
                  onPress={r.onPress}
                  pressedOpacity={0.92}
                  accessibilityRole="button"
                  accessibilityLabel={r.title}
                >
                  <View style={[styles.rowIcon, r.id === 'broadcast' && styles.rowIconWa]}>
                    <InvoraIcon
                      name={r.id === 'broadcast' ? 'logo-whatsapp' : r.icon}
                      size={18}
                      color={r.id === 'broadcast' ? '#FFFFFF' : colors.accentText}
                    />
                  </View>
                  <View style={styles.rowCopy}>
                    <Text style={styles.rowTitle}>{r.title}</Text>
                    <Text style={styles.rowSub} numberOfLines={1}>
                      {r.subtitle}
                    </Text>
                  </View>
                  <View style={styles.chev}>
                    <InvoraIcon name="chevron-forward" size={13} color={colors.textSecondary} />
                  </View>
                </PressableClean>
              ))}
            </View>
          </View>
        ),
      )}
    </View>
  );
}

function HeroStat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.heroStat}>
      <Text style={styles.heroStatValue} numberOfLines={1}>
        {value}
      </Text>
      <Text style={styles.heroStatLabel} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

function PerfCell({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={styles.perfCell}>
      <Text style={styles.perfLabel} numberOfLines={1}>
        {label}
      </Text>
      <Text style={[styles.perfValue, strong && styles.perfValueStrong]} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

const ON_DARK = '#FFFFFF';

const styles = createThemedStyles(() => ({
  wrap: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.xl, gap: spacing.lg },

  hero: { height: 380, borderRadius: radius.xl, overflow: 'hidden', backgroundColor: '#0B0E13', justifyContent: 'space-between' },
  heroCover: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: spacing.md },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(11,14,19,0.55)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.whatsapp },
  dotDraft: { backgroundColor: colors.warning },
  pillTxt: { fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 1.4, color: ON_DARK },
  countTxt: { fontFamily: fonts.displaySemiBold, fontSize: 14, color: ON_DARK },
  heroBottom: { padding: spacing.lg, gap: 6 },
  heroKicker: { fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 2, color: colors.vendreSoft },
  heroTitle: { fontFamily: fonts.displaySemiBold, fontSize: 30, lineHeight: 34, letterSpacing: -0.6, color: ON_DARK },
  heroMeta: { fontFamily: fonts.sans, fontSize: 13, color: 'rgba(255,255,255,0.78)' },
  revenueRow: { marginTop: 8, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  revenueLabel: { fontFamily: fonts.sans, fontSize: 12, color: 'rgba(255,255,255,0.65)' },
  revenueValue: { fontFamily: fonts.displaySemiBold, fontSize: 24, color: ON_DARK },
  heroStats: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.16)',
    flexDirection: 'row',
  },
  heroStat: { flex: 1, minWidth: 0, gap: 1 },
  heroStatValue: { fontFamily: fonts.displaySemiBold, fontSize: 18, color: ON_DARK },
  heroStatLabel: { fontFamily: fonts.sans, fontSize: 10, color: 'rgba(255,255,255,0.6)' },
  heroDiv: { width: 1, marginHorizontal: 8, backgroundColor: 'rgba(255,255,255,0.16)' },

  quickRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  quick: { flex: 1, alignItems: 'center', gap: 6 },
  quickIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickIconMain: { backgroundColor: colors.accent, borderColor: colors.accent },
  quickLbl: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.textSecondary },

  mission: {
    gap: 8,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  missionKicker: { fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 1.6, color: colors.accentText },
  missionTitle: { fontFamily: fonts.displaySemiBold, fontSize: 21, lineHeight: 26, letterSpacing: -0.3, color: colors.textPrimary },
  missionHint: { marginBottom: 6, fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.textSecondary },
  readOnlyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  readOnlyTxt: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textMuted },

  perf: {
    gap: 12,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  perfGrid: { flexDirection: 'row', gap: 10 },
  perfCell: { flex: 1, padding: 12, borderRadius: radius.md, backgroundColor: colors.surfaceInteractive, gap: 4 },
  perfLabel: { fontFamily: fonts.sans, fontSize: 11, color: colors.textMuted },
  perfValue: { fontFamily: fonts.displaySemiBold, fontSize: 17, color: colors.textPrimary },
  perfValueStrong: { color: colors.accentText },
  perfBarHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  perfBarLabel: { fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary },
  perfBarValue: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary },
  perfPct: { fontFamily: fonts.mono, fontSize: 11, color: colors.textMuted },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.surfaceInteractive, overflow: 'hidden' },
  bar: { height: 6, borderRadius: 3, backgroundColor: colors.whatsapp },

  group: { gap: 8 },
  groupTitle: { marginLeft: 4, fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 1.6, color: colors.textMuted },
  list: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowLast: { borderBottomWidth: 0 },
  rowIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSubtle,
  },
  rowIconWa: { backgroundColor: colors.whatsapp },
  rowCopy: { flex: 1, minWidth: 0 },
  rowTitle: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
  rowSub: { marginTop: 1, fontFamily: fonts.sans, fontSize: 12, color: colors.textMuted },
  chev: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceInteractive,
  },
}));
