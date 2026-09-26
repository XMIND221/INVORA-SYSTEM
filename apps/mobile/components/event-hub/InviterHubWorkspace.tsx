import { useRouter } from 'expo-router';
import { useMemo } from 'react';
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
import { accueilStatusLabel } from '@/lib/accueil-home';
import type { MockEvent } from '@/lib/invora-mock';
import { INVITER_DISTRIBUTION_ROUTE } from '@/lib/mes-acces-routes';
import { hubModuleFromRoute } from '@/lib/event-hub-modules';
import { useEventHubAccess } from '@/hooks/useEventHubAccess';
import {
  listCoverPackModule,
  listCoverSourceSync,
} from '@/lib/perf/list-cover-source';
import { resolveEventCoverUri } from '@/lib/resolve-event-cover';
import type { useExperienceHub } from '@/hooks/useExperienceHub';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { colors, fonts, gradients, radius, shadows, spacing,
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
    <PressableClean style={styles.tile} onPress={onPress} pressedOpacity={0.92}>
      <View style={styles.tileIcon}>
        <InvoraIcon name={icon} size={20} color={colors.goldSoft} />
      </View>
      <Text style={styles.tileTitle}>{title}</Text>
      <Text style={styles.tileSub} numberOfLines={2}>
        {subtitle}
      </Text>
    </PressableClean>
  );
}

/**
 * Hub Mother Card INVITER — même rythme que VENDRE :
 * héros · KPI · 1 action · grille 4 · liens secondaires.
 * Sans portes Préparer / Communication abstraites.
 */
export function InviterHubWorkspace({ event, hub }: Props) {
  useTheme();
  const router = useRouter();
  const access = useEventHubAccess(event.id);
  const eventRecord = hub.event;
  const inviter = hub.inviter;
  const registered = inviter?.created ?? 0;
  const total = inviter?.totalAccess ?? eventRecord?.metrics.accessesMax ?? 0;
  const claimed = inviter?.claimed ?? 0;
  const scansToday = hub.scanner?.scansToday ?? event.scansToday ?? 0;
  const isPublished =
    eventRecord?.status === 'published' || eventRecord?.status === 'live';
  const isLive = eventRecord?.status === 'live';
  const isReadOnly = eventRecord ? isEventReadOnly(eventRecord) : true;
  const isArchived = eventRecord?.status === 'archived';

  const primary = useMemo(() => {
    if (total === 0) {
      return {
        title: 'Configurer les accès',
        hint: 'Invité · VIP · Presse · Staff — capacités et quotas.',
        cta: 'Configurer les accès',
        route: 'mes-acces',
      };
    }
    if (registered === 0) {
      return {
        title: 'Enregistrer les invités',
        hint: 'Nom, WhatsApp ou email — puis envoi de l’invitation.',
        cta: 'Enregistrer les invités',
        route: 'mes-acces',
      };
    }
    if (claimed === 0) {
      return {
        title: 'Distribuer les accès',
        hint: `${registered} enregistré${registered > 1 ? 's' : ''} · envoyer l’invitation (WhatsApp ou email).`,
        cta: 'Ouvrir Distribution',
        route: INVITER_DISTRIBUTION_ROUTE,
      };
    }
    if (isLive || isPublished) {
      return {
        title: 'Contrôler le terrain',
        hint: `${claimed} ont ouvert leur carte · agents Sécurité & scanner.`,
        cta: 'Ouvrir Terrain',
        route: 'jour-j',
      };
    }
    return {
      title: 'Suivre les ouvertures',
      hint: `${claimed} ont récupéré leur accès · ${registered} enregistrés.`,
      cta: 'Voir le suivi',
      route: 'statistiques',
    };
  }, [total, registered, claimed, isLive, isPublished]);

  if (!eventRecord) return null;

  const coverUri = resolveEventCoverUri(eventRecord.coverUrl, event.coverUrl);
  const coverSource = listCoverSourceSync(eventRecord);
  const packModule = listCoverPackModule(eventRecord);
  const when = event.dateLabel || '—';
  const place =
    eventRecord.locationAddress?.split(',')[0]?.trim() ||
    event.location.split(',')[0]?.trim() ||
    event.location ||
    '—';

  const actions: Action[] = [
    {
      id: 'guests',
      icon: 'people',
      title: 'Invités',
      subtitle: total > 0 ? `${registered}/${total}` : 'Types & liste',
      route: 'mes-acces',
    },
    {
      id: 'distribute',
      icon: 'megaphone',
      title: 'Distribution',
      subtitle: claimed > 0 ? `${claimed} ont ouvert leur carte` : 'Invitation & badges',
      route: INVITER_DISTRIBUTION_ROUTE,
    },
    {
      id: 'scanner',
      icon: 'scan',
      title: 'Terrain',
      subtitle: scansToday > 0 ? `${scansToday} aujourd’hui` : 'Live · agents · scanner',
      route: 'jour-j',
    },
    {
      id: 'stats',
      icon: 'stats',
      title: 'Suivi',
      subtitle: 'Réclamations · scans',
      route: 'statistiques',
    },
    {
      id: 'social',
      icon: 'image',
      title: 'Cartes sociales',
      subtitle: 'Story 9:16 · sans QR',
      route: 'cartes-sociales',
    },
  ].filter((a) => {
    const mod = hubModuleFromRoute(a.route);
    return mod != null && access.canAccessModule(mod);
  });

  function open(route: string) {
    router.push(`/(tabs)/evenements/${event.id}/${route}` as never);
  }

  const statusLabel = isArchived
    ? 'Archivé'
    : isLive
      ? 'Jour J'
      : accueilStatusLabel(eventRecord.status);

  return (
    <View style={styles.wrap}>
      <View style={styles.heroShadow}>
        <View style={styles.heroCard}>
          <CachedCoverImage
            uri={coverUri}
            source={coverSource}
            packModule={packModule}
            style={styles.heroCover}
            placeholderColors={gradients.inviter}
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
              Invitation
            </SectionEyebrow>
            <Badge
              label={statusLabel}
              tone={isLive ? 'pro' : isPublished ? 'pro' : 'warning'}
            />
          </View>
          <View style={styles.heroBottom}>
            <Text style={styles.heroMeta} numberOfLines={1}>
              {when} · {place}
            </Text>
            <Text style={styles.heroTitle} numberOfLines={2}>
              {event.title}
            </Text>
          </View>
        </View>
      </View>

      {isReadOnly ? (
        <View style={styles.archivedBanner}>
          <Text style={styles.archivedTxt}>
            {isArchived ? 'Événement archivé — lecture seule' : 'Événement clôturé — lecture seule'}
          </Text>
        </View>
      ) : null}

      <View style={styles.kpiRow}>
        <Kpi label="Invités" value={String(registered)} />
        <Kpi label="Ouverts" value={String(claimed)} featured />
        <Kpi label="Quota" value={String(total)} />
      </View>

      {!isReadOnly && !isArchived ? (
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
      ) : null}

      <SectionEyebrow mono style={styles.gridEyebrow}>
        Pilotage
      </SectionEyebrow>
      <View style={styles.grid}>
        {actions.map((a) => (
          <ActionTile
            key={a.id}
            icon={a.icon}
            title={a.title}
            subtitle={a.subtitle}
            onPress={() => open(a.route)}
          />
        ))}
      </View>

      {access.canAccessModule('equipe') || access.canAccessModule('scanner-share') ? (
      <PressableClean style={styles.secondaryRow} onPress={() => open('jour-j')} pressedOpacity={0.9}>
        <InvoraIcon name="equipe" size={18} color={colors.textSecondary} />
        <Text style={styles.secondaryTxt}>Équipe terrain</Text>
        <InvoraIcon name="chevron-forward" size={14} color={colors.textMuted} />
      </PressableClean>
      ) : null}

      {access.canAccessModule('parametres') ? (
      <PressableClean style={styles.secondaryRow} onPress={() => open('parametres')} pressedOpacity={0.9}>
        <InvoraIcon name="pencil" size={18} color={colors.textSecondary} />
        <Text style={styles.secondaryTxt}>Modifier l’événement</Text>
        <InvoraIcon name="chevron-forward" size={14} color={colors.textMuted} />
      </PressableClean>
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
  heroMeta: {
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
    backgroundColor: `${colors.gold}22`,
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
  archivedBanner: {
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.muted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  archivedTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
}));
