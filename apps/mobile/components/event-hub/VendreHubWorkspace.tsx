import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import { CachedCoverImage } from '@/components/media/CachedCoverImage';
import { PressableClean } from '@/components/PressableClean';
import { Badge } from '@/components/ux/Badge';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { Kpi } from '@/components/ux/Kpi';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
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
  shadows,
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

function ActionTile({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: InvoraIconName;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <PressableClean
      style={styles.tile}
      onPress={onPress}
      pressedOpacity={0.92}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle}`}
    >
      <View style={styles.tileIcon}>
        <InvoraIcon name={icon} size={20} color={colors.accentText} />
      </View>
      <Text style={styles.tileTitle}>{title}</Text>
      <Text style={styles.tileSub} numberOfLines={2}>
        {subtitle}
      </Text>
    </PressableClean>
  );
}

function SecondaryRow({
  icon,
  label,
  onPress,
}: {
  icon: InvoraIconName;
  label: string;
  onPress: () => void;
}) {
  return (
    <PressableClean
      style={styles.secondaryRow}
      onPress={onPress}
      pressedOpacity={0.9}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <InvoraIcon name={icon} size={18} color={colors.textSecondary} />
      <Text style={styles.secondaryTxt}>{label}</Text>
      <InvoraIcon name="chevron-forward" size={14} color={colors.textMuted} />
    </PressableClean>
  );
}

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

  const saleActions: Action[] = [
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
  ].filter((a) => {
    const mod = hubModuleFromRoute(a.route);
    return mod != null && access.canAccessModule(mod);
  });

  const opsActions: Action[] = [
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
      title: 'Terrain',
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
  ].filter((a) => {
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
        location: eventRecord.locationAddress || event.location,
        dateLabel: event.dateLabel,
        startsAt: eventRecord.startsAt,
      });
      if (result === 'shared') feedback.success('Lien partagé.');
      else if (result === 'blocked' || result === 'unavailable') {
        feedback.error('Partage impossible pour le moment.');
      }
    } finally {
      setSharing(false);
    }
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.heroShadow}>
        <View style={styles.heroCard}>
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
            colors={[...gradients.heroScrim]}
            locations={[0, 0.45, 1]}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
          <View style={styles.heroTop}>
            <SectionEyebrow mono style={styles.heroEyebrow}>
              Hub · Vente
            </SectionEyebrow>
            <Badge
              label={isLive ? 'En cours' : isPublished ? 'Publié' : 'Brouillon'}
              tone={isPublished || isLive ? 'pro' : 'warning'}
            />
          </View>
          <View style={styles.heroBottom}>
            <Text style={styles.heroPlace} numberOfLines={1}>
              {[when, place].filter(Boolean).join(' · ')}
            </Text>
            <Text style={styles.heroTitle} numberOfLines={2}>
              {event.title}
            </Text>
          </View>
        </View>
      </View>

      <CancellationInbox eventId={event.id} />

      <View style={styles.kpiRow}>
        <Kpi label="Vendus" value={String(sold)} featured={sold > 0} />
        <Kpi label="Brut" value={formatFcfa(gross)} />
        <Kpi label="Net" value={formatFcfa(net)} featured={net > 0} />
      </View>
      <View style={styles.kpiRow}>
        <Kpi label="Offres" value={String(ticketTypes)} />
        <Kpi label="Entrées" value={String(validated || used)} />
        <Kpi label="Refus" value={String(denied)} />
      </View>

      {!isReadOnly ? (
        <SurfaceCard elevated hairline style={styles.primaryCard}>
          <SectionEyebrow mono>À faire maintenant</SectionEyebrow>
          <Text style={styles.primaryTitle}>{primary.title}</Text>
          <Text style={styles.primaryHint}>{primary.hint}</Text>
          <CtaButton
            label={primary.cta}
            variant="braise"
            onPress={() => open(primary.route)}
            style={styles.primaryCta}
          />
        </SurfaceCard>
      ) : (
        <View style={styles.readOnlyBanner}>
          <Text style={styles.readOnlyTxt}>Événement en lecture seule</Text>
        </View>
      )}

      <SectionEyebrow mono style={styles.gridEyebrow}>
        Vente
      </SectionEyebrow>
      <View style={styles.grid}>
        {saleActions.map((a) => (
          <ActionTile
            key={a.id}
            icon={a.icon}
            title={a.title}
            subtitle={a.subtitle}
            onPress={() => open(a.route)}
          />
        ))}
      </View>

      {opsActions.length > 0 ? (
        <>
          <SectionEyebrow mono style={styles.gridEyebrow}>
            Terrain & ops
          </SectionEyebrow>
          <View style={styles.grid}>
            {opsActions.map((a) => (
              <ActionTile
                key={a.id}
                icon={a.icon}
                title={a.title}
                subtitle={a.subtitle}
                onPress={() => open(a.route)}
              />
            ))}
          </View>
        </>
      ) : null}

      {!isReadOnly && access.canAccessModule('billets') ? (
        <SecondaryRow
          icon="add"
          label="Créer un billet ou un pass"
          onPress={() => open('billets/create')}
        />
      ) : null}

      {isPublished ? (
        <SecondaryRow
          icon="share"
          label={sharing ? 'Partage…' : 'Partager la billetterie'}
          onPress={() => void onShare()}
        />
      ) : null}

      {isPublished ? (
        <SecondaryRow
          icon="compass"
          label="Voir comme un visiteur"
          onPress={() =>
            router.push({
              pathname: '/(tabs)/explorer/etablissement/[eventId]' as never,
              params: { eventId: event.id, title: event.title },
            } as never)
          }
        />
      ) : null}

      {access.canAccessModule('collaborateurs') ? (
        <SecondaryRow
          icon="briefcase"
          label="Collaborateurs"
          onPress={() => open('collaborateurs')}
        />
      ) : null}
    </View>
  );
}

const archRadius = {
  borderTopLeftRadius: radius.arch.topLeft,
  borderTopRightRadius: radius.arch.topRight,
  borderBottomLeftRadius: radius.arch.bottomLeft,
  borderBottomRightRadius: radius.arch.bottomRight,
} as const;

const styles = createThemedStyles(() => ({
  wrap: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  heroShadow: { ...archRadius, ...shadows.e2 },
  heroCard: {
    height: 180,
    ...archRadius,
    overflow: 'hidden',
    justifyContent: 'space-between',
    padding: spacing.md,
    backgroundColor: colors.surface,
  },
  heroCover: { ...StyleSheet.absoluteFillObject },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroEyebrow: { color: 'rgba(255,255,255,0.72)' },
  heroBottom: { gap: 2 },
  heroPlace: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: 'rgba(255,255,255,0.78)',
  },
  heroTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 26,
    lineHeight: 30,
    letterSpacing: -0.4,
    color: colors.warmForeground,
  },
  kpiRow: { flexDirection: 'row', gap: spacing.cardGap },
  primaryCard: { gap: spacing.xs },
  primaryTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: -0.2,
    color: colors.textPrimary,
  },
  primaryHint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  primaryCta: { marginTop: spacing.xs },
  readOnlyBanner: {
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  readOnlyTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textSecondary,
  },
  gridEyebrow: { marginBottom: -4 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tile: {
    width: '47.5%',
    flexGrow: 0,
    flexShrink: 0,
    gap: 4,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    minHeight: 108,
  },
  tileIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSubtle,
    marginBottom: 4,
  },
  tileTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  tileSub: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 16,
  },
  secondaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  secondaryTxt: {
    flex: 1,
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    color: colors.textPrimary,
  },
}));
