import { useRouter, type Href } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { phaseLabel } from '@/lib/event-hub-os';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import type { MockEvent } from '@/lib/invora-mock';
import { computeSmartHubState, type OperatingStepState } from '@/lib/smart-hub-engine';
import { isEventReadOnly } from '@/lib/archive-system';
import { hubModuleFromRoute } from '@/lib/event-hub-modules';
import { INVITER_DISTRIBUTION_ROUTE } from '@/lib/mes-acces-routes';
import { UNIVERSE_ACCENT } from '@/lib/universe-journey-copy';
import { useEventHubAccess } from '@/hooks/useEventHubAccess';
import type { useExperienceHub } from '@/hooks/useExperienceHub';
import type { OrganizerEventListItem } from '@/services/events.service';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Hub = ReturnType<typeof useExperienceHub>;

type PreparerModule = {
  id: string;
  icon: InvoraIconName;
  title: string;
  hint: string;
  route: string;
  stat?: string;
  done?: boolean;
  featured?: boolean;
};

type Props = {
  event: MockEvent;
  eventRecord: OrganizerEventListItem | null | undefined;
  hub: Hub;
  ev: (suffix: string) => Href;
  isCollaborative?: boolean;
  collaboratorCount?: number;
};

const PREPARER_STEP_IDS: Record<'inviter' | 'vendre', Set<string>> = {
  inviter: new Set(['access_types', 'guests']),
  vendre: new Set(['ticket_types', 'prices']),
};

function preparerCta(
  steps: OperatingStepState[],
  universe: 'inviter' | 'vendre',
): { label: string; route: string } | null {
  const allowed = PREPARER_STEP_IDS[universe];
  const current = steps.find((s) => s.current && allowed.has(s.id));
  if (current) return { label: current.actionLabel, route: current.route };

  const pending = steps.find((s) => allowed.has(s.id) && !s.done);
  if (pending) return { label: pending.actionLabel, route: pending.route };

  return null;
}

function setupProgress(steps: OperatingStepState[], universe: 'inviter' | 'vendre'): number {
  const allowed = PREPARER_STEP_IDS[universe];
  const subset = steps.filter((s) => allowed.has(s.id));
  if (subset.length === 0) return 0;
  const done = subset.filter((s) => s.done).length;
  return Math.round((done / subset.length) * 100);
}

function ModuleTile({
  module,
  accent,
  onPress,
}: {
  module: PreparerModule;
  accent: string;
  onPress: () => void;
}) {
  return (
    <PressableClean
      style={[
        styles.tile,
        module.featured && styles.tileFeatured,
        module.featured && { borderColor: `${accent}55`, backgroundColor: `${accent}10` },
      ]}
      onPress={() => {
        hapticLight();
        onPress();
      }}
      pressedOpacity={0.9}
    >
      <View style={styles.tileTop}>
        <View style={[styles.tileIcon, { borderColor: `${accent}40`, backgroundColor: `${accent}14` }]}>
          <InvoraIcon name={module.icon} size={18} color={accent} />
        </View>
        {module.done ? (
          <View style={styles.doneDot}>
            <InvoraIcon name="checkmark" size={10} color={colors.background} variant="filled" />
          </View>
        ) : module.stat ? (
          <Text style={[styles.tileStat, { color: accent }]} numberOfLines={1}>
            {module.stat}
          </Text>
        ) : null}
      </View>
      <Text style={styles.tileTitle} numberOfLines={2}>
        {module.title}
      </Text>
      <Text style={styles.tileHint} numberOfLines={2}>
        {module.hint}
      </Text>
    </PressableClean>
  );
}

export function PreparerWorkspace({
  event,
  eventRecord,
  hub,
  ev,
  isCollaborative = false,
  collaboratorCount = 0,
}: Props) {
  useTheme();
  const router = useRouter();
  const access = useEventHubAccess(event.id);
  const isInviter = event.universe === 'inviter';
  const isReadOnly = eventRecord ? isEventReadOnly(eventRecord) : false;
  const universe = isInviter ? 'inviter' : 'vendre';
  const accent = UNIVERSE_ACCENT[universe];

  const smart = useMemo(() => {
    if (!eventRecord) return null;
    return computeSmartHubState({
      event: eventRecord,
      startsAt: eventRecord.startsAt,
      inviter: hub.inviter,
      vendre: hub.vendre,
      scanner: hub.scanner,
      teamStaff: hub.team?.totalStaff ?? 0,
    });
  }, [eventRecord, hub.inviter, hub.vendre, hub.scanner, hub.team?.totalStaff]);

  const registered = hub.inviter?.created ?? eventRecord?.metrics.accesses ?? 0;
  const total = hub.inviter?.totalAccess ?? eventRecord?.metrics.accessesMax ?? 0;
  const claimed = hub.inviter?.claimed ?? 0;
  const sold = hub.vendre?.ticketsSold ?? eventRecord?.analytics.ticketsSold ?? 0;
  const stock = eventRecord?.metrics.ticketsMax ?? 0;
  const ticketTypes = hub.vendre?.ticketTypesCount ?? event.ticketTypes ?? 0;

  const setupPct = smart ? setupProgress(smart.steps, universe) : 0;
  const cta = smart ? preparerCta(smart.steps, universe) : null;
  const setupSteps = smart?.steps.filter((s) => PREPARER_STEP_IDS[universe].has(s.id)) ?? [];

  const coreModules: PreparerModule[] = isInviter
    ? [
        {
          id: 'mes-acces',
          icon: 'mes-acces',
          title: 'Accès',
          hint: 'Types · invités · quotas',
          route: 'mes-acces',
          stat: total > 0 ? `${registered}/${total}` : registered > 0 ? String(registered) : '—',
          done: total > 0 ? registered > 0 : registered > 0,
          featured: true,
        },
      ]
    : [
        {
          id: 'billets',
          icon: 'billets',
          title: 'Billets',
          hint: 'Types · prix · stock',
          route: 'billets',
          stat: ticketTypes > 0 ? String(ticketTypes) : '—',
          done: ticketTypes > 0,
          featured: true,
        },
        {
          id: 'participants',
          icon: 'people',
          title: 'Participants',
          hint: 'Acheteurs & check-in',
          route: 'participants',
          stat: stock > 0 ? `${sold}/${stock}` : String(sold),
          done: sold > 0,
          featured: true,
        },
      ];

  const orgModules: PreparerModule[] = [
    {
      id: 'collaborateurs',
      icon: 'briefcase',
      title: 'Collaborateurs',
      hint: isCollaborative ? 'Mode collaboratif' : 'Mode solo',
      route: 'collaborateurs',
      stat: collaboratorCount > 0 ? String(collaboratorCount) : undefined,
      done: isCollaborative && collaboratorCount > 0,
    },
    {
      id: 'supports',
      icon: 'layers',
      title: 'Supports',
      hint: 'Cartes · badges',
      route: 'supports',
    },
    {
      id: 'statistiques',
      icon: 'stats',
      title: 'Stats',
      hint: isInviter ? 'Envois · entrées' : 'Ventes · scans',
      route: 'statistiques',
    },
    {
      id: 'parametres',
      icon: 'settings',
      title: 'Paramètres',
      hint: 'Infos · visibilité',
      route: 'parametres',
      done: Boolean(event.title && event.dateLabel),
    },
  ];

  const visibleCore = coreModules.filter((mod) => {
    const hubMod = hubModuleFromRoute(mod.route);
    return hubMod != null && access.canAccessModule(hubMod);
  });
  const visibleOrg = orgModules.filter((mod) => {
    const hubMod = hubModuleFromRoute(mod.route);
    return hubMod != null && access.canAccessModule(hubMod);
  });

  function openRoute(route: string) {
    router.push(ev(`/${route}`) as never);
  }

  const phase = smart?.phase ?? 'preparation';
  const locationLine = event.location?.trim() || 'Lieu à définir';
  const nextRoute = isInviter ? INVITER_DISTRIBUTION_ROUTE : 'studio';
  const canOpenNext = access.canAccessModule(
    hubModuleFromRoute(nextRoute) ?? (isInviter ? 'invitations' : 'studio'),
  );

  return (
    <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
      {/* Hero immersif — cover + identité */}
      <View style={styles.hero}>
        {event.coverUrl ? (
          <Image source={{ uri: event.coverUrl }} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
        ) : (
          <View style={[StyleSheet.absoluteFillObject, styles.heroFallback]} />
        )}
        <LinearGradient
          colors={['rgba(0,0,0,0.15)', 'rgba(0,0,0,0.82)']}
          style={StyleSheet.absoluteFillObject}
          pointerEvents="none"
        />
        <View style={styles.heroContent}>
          <View style={styles.heroTags}>
            <Text style={[styles.universeTag, { color: accent }]}>
              {isInviter ? 'INVITER' : 'VENDRE'}
            </Text>
            <View style={styles.phasePill}>
              <Text style={styles.phaseTxt}>{phaseLabel(phase)}</Text>
            </View>
          </View>
          <Text style={styles.heroTitle} numberOfLines={2}>
            {event.title}
          </Text>
          <Text style={styles.heroMeta} numberOfLines={1}>
            {event.dateLabel} · {locationLine}
          </Text>

          <View style={styles.progressInline}>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${setupPct}%`, backgroundColor: accent }]} />
            </View>
            <Text style={[styles.progressPct, { color: accent }]}>{setupPct}%</Text>
          </View>

          {setupSteps.length > 0 ? (
            <View style={styles.stepDots}>
              {setupSteps.map((step) => (
                <PressableClean
                  key={step.id}
                  style={[
                    styles.stepChip,
                    step.done && styles.stepChipDone,
                    step.current && { borderColor: accent, backgroundColor: `${accent}22` },
                  ]}
                  onPress={() => openRoute(step.route)}
                  pressedOpacity={0.88}
                >
                  {step.done ? (
                    <InvoraIcon name="checkmark" size={10} color={colors.success} />
                  ) : null}
                  <Text
                    style={[
                      styles.stepChipTxt,
                      step.current && { color: accent },
                      step.done && { color: colors.success },
                    ]}
                    numberOfLines={1}
                  >
                    {step.title}
                  </Text>
                </PressableClean>
              ))}
            </View>
          ) : null}
        </View>
      </View>

      {/* KPIs + CTA */}
      <View style={styles.kpiRow}>
        {(isInviter
          ? [
              { value: String(registered), label: 'Enregistrés' },
              { value: String(claimed), label: 'Ouverts' },
              { value: total > 0 ? String(total) : '—', label: 'Quota' },
            ]
          : [
              { value: String(ticketTypes), label: 'Types' },
              { value: String(sold), label: 'Vendus' },
              { value: stock > 0 ? String(stock) : '—', label: 'Stock' },
            ]
        ).map((cell) => (
          <View key={cell.label} style={styles.kpiCell}>
            <Text style={[styles.kpiValue, { color: accent }]}>{cell.value}</Text>
            <Text style={styles.kpiLabel}>{cell.label}</Text>
          </View>
        ))}
      </View>

      {cta && !isReadOnly ? (
        <CtaButton
          label={cta.label}
          variant="universe"
          universe={universe}
          onPress={() => openRoute(cta.route)}
        />
      ) : !isReadOnly && !cta ? (
        <View style={[styles.readyBanner, { borderColor: `${colors.success}44` }]}>
          <InvoraIcon name="checkmark-circle" size={18} color={colors.success} />
          <Text style={styles.readyTxt}>Configuration prête</Text>
        </View>
      ) : null}

      {/* Blocs cœur — accès / billetterie */}
      <View style={styles.block}>
        <SectionHeader eyebrow="Préparer" title={isInviter ? 'Accès' : 'Billetterie'} />
        <View style={styles.grid}>
          {visibleCore.map((mod) => (
            <ModuleTile key={mod.id} module={mod} accent={accent} onPress={() => openRoute(mod.route)} />
          ))}
        </View>
      </View>

      {/* Organisation — grille immersive */}
      <View style={styles.block}>
        <SectionHeader eyebrow="Préparer" title="Organisation" />
        <View style={styles.grid}>
          {visibleOrg.map((mod) => (
            <ModuleTile key={mod.id} module={mod} accent={accent} onPress={() => openRoute(mod.route)} />
          ))}
        </View>
      </View>

      {/* Passage Distribution / Communication */}
      {canOpenNext && !isReadOnly ? (
      <PressableClean
        style={[styles.nextDoor, { borderColor: `${accent}40` }]}
        onPress={() => {
          hapticLight();
          openRoute(nextRoute);
        }}
        pressedOpacity={0.92}
      >
        <LinearGradient
          colors={[`${accent}18`, 'rgba(255,255,255,0.03)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.nextDoorInner}
        >
          <View style={[styles.nextIcon, { backgroundColor: `${accent}22` }]}>
            <InvoraIcon name={isInviter ? 'megaphone' : 'sparkles'} size={18} color={accent} />
          </View>
          <View style={styles.nextBody}>
            <Text style={styles.nextTitle}>
              {isInviter ? 'Distribution' : 'Communication'}
            </Text>
            <Text style={styles.nextHint} numberOfLines={1}>
              {isInviter
                ? 'Distribuer accès & badges équipe'
                : 'Événement & QR achat'}
            </Text>
          </View>
          <InvoraIcon name="chevron-forward" size={16} color={accent} />
        </LinearGradient>
      </PressableClean>
      ) : null}
    </ScrollView>
  );
}

const styles = createThemedStyles(() => ({
  body: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: 40,
    gap: spacing.md,
  },
  hero: {
    borderRadius: radius.xl,
    overflow: 'hidden',
    minHeight: 168,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  heroFallback: {
    backgroundColor: '#141414',
  },
  heroContent: {
    padding: spacing.md,
    paddingTop: spacing.lg,
    gap: 6,
    justifyContent: 'flex-end',
    minHeight: 168,
  },
  heroTags: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: 2,
  },
  universeTag: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.6,
  },
  phasePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  phaseTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    color: 'rgba(255,255,255,0.75)',
  },
  heroTitle: {
    fontFamily: fonts.serif,
    fontSize: 22,
    lineHeight: 26,
    color: '#FFFFFF',
  },
  heroMeta: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: 'rgba(255,255,255,0.65)',
  },
  progressInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  progressTrack: {
    flex: 1,
    height: 5,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.15)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  progressPct: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    minWidth: 36,
    textAlign: 'right',
  },
  stepDots: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  stepChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    backgroundColor: 'rgba(0,0,0,0.28)',
    maxWidth: '48%',
  },
  stepChipDone: {
    borderColor: 'rgba(52,211,153,0.35)',
  },
  stepChipTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    color: 'rgba(255,255,255,0.7)',
  },
  kpiRow: {
    flexDirection: 'row',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    paddingVertical: spacing.sm + 2,
  },
  kpiCell: {
    flex: 1,
    alignItems: 'center',
    gap: 1,
  },
  kpiValue: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 18,
    lineHeight: 22,
  },
  kpiLabel: {
    fontFamily: fonts.sans,
    fontSize: 10,
    color: colors.mutedForeground,
  },
  readyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 10,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    backgroundColor: colors.card,
  },
  readyTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.foreground,
  },
  block: {
    gap: spacing.sm,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tile: {
    width: '47%',
    flexGrow: 1,
    minWidth: '45%',
    maxWidth: '49%',
    minHeight: 108,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    gap: 6,
  },
  tileFeatured: {
    minHeight: 118,
  },
  tileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  tileIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileStat: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    flexShrink: 1,
  },
  doneDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    lineHeight: 18,
    color: colors.foreground,
  },
  tileHint: {
    fontFamily: fonts.sans,
    fontSize: 11,
    lineHeight: 15,
    color: colors.mutedForeground,
  },
  nextDoor: {
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
    marginTop: 2,
  },
  nextDoorInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
  },
  nextIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextBody: { flex: 1, minWidth: 0, gap: 2 },
  nextTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.foreground,
  },
  nextHint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
  },
}));
