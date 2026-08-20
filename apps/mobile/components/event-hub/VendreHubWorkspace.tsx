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
import { formatFcfa } from '@/lib/format-fcfa';
import type { MockEvent } from '@/lib/invora-mock';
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
        <InvoraIcon name={icon} size={20} color={colors.accentText} />
      </View>
      <Text style={styles.tileTitle}>{title}</Text>
      <Text style={styles.tileSub} numberOfLines={2}>
        {subtitle}
      </Text>
    </PressableClean>
  );
}

/**
 * Hub établissement VENDRE — ops directe.
 * Pas de flux INVITER (réglages mariage, invités, distribution Mother Card).
 */
export function VendreHubWorkspace({ event, hub }: Props) {
  useTheme();
  const router = useRouter();
  const eventRecord = hub.event;
  const vendre = hub.vendre;
  const ticketTypes = vendre?.ticketTypesCount ?? 0;
  const sold = vendre?.ticketsSold ?? eventRecord?.analytics.ticketsSold ?? 0;
  const net = vendre?.organizerNetFcfa ?? eventRecord?.analytics.organizerRevenueFcfa ?? 0;
  const scansToday = hub.scanner?.scansToday ?? event.scansToday ?? 0;
  const isPublished =
    eventRecord?.status === 'published' || eventRecord?.status === 'live';
  const isReadOnly = eventRecord ? isEventReadOnly(eventRecord) : true;

  const primary = useMemo(() => {
    if (ticketTypes === 0) {
      return {
        title: 'Créer une offre',
        hint: 'Billet ou pass — prix, stock, validité.',
        cta: 'Créer une offre',
        route: 'billets/create',
      };
    }
    if (!isPublished) {
      return {
        title: 'Publier l’établissement',
        hint: 'Visible dans Explorer pour que le public achète.',
        cta: 'Publier',
        route: 'parametres',
      };
    }
    if (sold === 0) {
      return {
        title: 'Partager la billetterie',
        hint: 'Lien / QR d’achat pour vos visiteurs.',
        cta: 'Ouvrir Communication',
        route: 'studio',
      };
    }
    return {
      title: 'Contrôler les entrées',
      hint: `${sold} billet${sold > 1 ? 's' : ''} vendu${sold > 1 ? 's' : ''} · scanner les accès.`,
      cta: 'Ouvrir le scanner',
      route: 'jour-j',
    };
  }, [ticketTypes, isPublished, sold]);

  if (!eventRecord) return null;

  const coverUri = resolveEventCoverUri(eventRecord.coverUrl, event.coverUrl);
  const coverSource = listCoverSourceSync(eventRecord);
  const packModule = listCoverPackModule(eventRecord);
  const place =
    eventRecord.locationAddress?.split(',')[0]?.trim() ||
    event.location.split(',')[0]?.trim() ||
    event.location ||
    '—';

  const actions: Action[] = [
    {
      id: 'offers',
      icon: 'ticket',
      title: 'Offres',
      subtitle:
        ticketTypes === 0
          ? 'Aucune offre'
          : `${ticketTypes} offre${ticketTypes > 1 ? 's' : ''}`,
      route: 'billets',
    },
    {
      id: 'sales',
      icon: 'stats',
      title: 'Ventes',
      subtitle: sold === 0 ? 'Pas encore de ventes' : `${sold} vendu${sold > 1 ? 's' : ''}`,
      route: 'statistiques',
    },
    {
      id: 'scanner',
      icon: 'scan',
      title: 'Scanner',
      subtitle: scansToday > 0 ? `${scansToday} aujourd’hui` : 'Contrôle d’accès',
      route: 'jour-j',
    },
    {
      id: 'revenue',
      icon: 'wallet',
      title: 'Revenus',
      subtitle: net > 0 ? formatFcfa(net) : 'Encaissements',
      route: 'wallet',
    },
  ];

  function open(route: string) {
    if (route === 'scanner') {
      router.push(`/(tabs)/evenements/${event.id}/scanner` as never);
      return;
    }
    router.push(`/(tabs)/evenements/${event.id}/${route}` as never);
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
              Établissement
            </SectionEyebrow>
            <Badge label={isPublished ? 'Publié' : 'Brouillon'} tone={isPublished ? 'pro' : 'warning'} />
          </View>
          <View style={styles.heroBottom}>
            <Text style={styles.heroPlace} numberOfLines={1}>
              {place}
            </Text>
            <Text style={styles.heroTitle} numberOfLines={2}>
              {event.title}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.kpiRow}>
        <Kpi label="Vendus" value={String(sold)} />
        <Kpi label="Net" value={formatFcfa(net)} featured />
        <Kpi label="Offres" value={String(ticketTypes)} />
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

      <PressableClean style={styles.secondaryRow} onPress={() => open('parametres')} pressedOpacity={0.9}>
        <InvoraIcon name="settings" size={18} color={colors.textSecondary} />
        <Text style={styles.secondaryTxt}>Infos & publication</Text>
        <InvoraIcon name="chevron-forward" size={14} color={colors.textMuted} />
      </PressableClean>

      {isPublished ? (
        <PressableClean
          style={styles.secondaryRow}
          onPress={() =>
            router.push({
              pathname: '/(tabs)/explorer/etablissement/[eventId]' as never,
              params: { eventId: event.id, title: event.title },
            } as never)
          }
          pressedOpacity={0.9}
        >
          <InvoraIcon name="compass" size={18} color={colors.textSecondary} />
          <Text style={styles.secondaryTxt}>Voir comme un visiteur</Text>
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
    color: colors.textPrimary,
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
    width: '48%',
    flexGrow: 1,
    minWidth: '46%',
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
