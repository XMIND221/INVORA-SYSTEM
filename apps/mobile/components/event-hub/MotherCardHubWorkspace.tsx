import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useEventHubAccess } from '@/hooks/useEventHubAccess';
import { MotherCardCommandMenu,
  type CommandDoor,
} from '@/components/event-hub/MotherCardCommandMenu';
import { MotherCardHubSetupSummary } from '@/components/event-hub/MotherCardHubSetupSummary';
import { CtaButton } from '@/components/ux/CtaButton';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { isEventReadOnly } from '@/lib/archive-system';
import { phaseLabel } from '@/lib/event-hub-os';
import type { MockEvent } from '@/lib/invora-mock';
import { computeSmartHubState } from '@/lib/smart-hub-engine';
import { UNIVERSE_ACCENT } from '@/lib/universe-journey-copy';
import { studioHubModuleLabel } from '@/lib/hub-module-copy';
import { canAccessDistributionRoute } from '@/lib/hub-distribution-access';
import { INVITER_DISTRIBUTION_ROUTE } from '@/lib/mes-acces-routes';
import type { useExperienceHub } from '@/hooks/useExperienceHub';
import type { OrganizerEventListItem } from '@/services/events.service';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type Hub = ReturnType<typeof useExperienceHub>;

type Props = {
  event: MockEvent;
  hub: Hub;
};

function nextStepRoute(smart: ReturnType<typeof computeSmartHubState>): string {
  if (smart.primaryAction.kind === 'tab_scanner') {
    return smart.primaryAction.route;
  }
  if (smart.primaryAction.kind === 'hub_module') {
    return smart.primaryAction.route;
  }
  return smart.currentStep.route;
}

function nextStepCopy(
  eventRecord: OrganizerEventListItem,
  hub: Hub,
  smart: ReturnType<typeof computeSmartHubState>,
): { title: string; hint: string; cta: string } {
  const isInviter = eventRecord.universe === 'inviter';
  const step = smart.currentStep;

  if (smart.primaryAction.kind === 'tab_scanner' || step.id === 'event_day') {
    return {
      title: 'Jour J',
      hint: 'Équipez le staff scanner et validez les entrées en direct.',
      cta: smart.primaryAction.label,
    };
  }

  if (isInviter) {
    if (
      step.id === 'guests' ||
      step.id === 'access_types' ||
      smart.primaryAction.route === 'invites' ||
      smart.primaryAction.route === 'mes-acces'
    ) {
      return {
        title: 'Hub Accès',
        hint: 'Types VIP · Presse · Staff — et enregistrement des personnes au même endroit.',
        cta: step.actionLabel,
      };
    }
    if (
      step.id === 'communicate' ||
      step.id === 'distribute' ||
      smart.primaryAction.route === 'studio' ||
      smart.primaryAction.route === INVITER_DISTRIBUTION_ROUTE
    ) {
      const label = studioHubModuleLabel('inviter');
      return {
        title: label,
        hint: 'Envoyez Mother Card, accès invités et badges équipe.',
        cta: label,
      };
    }
  }

  return {
    title: step.title,
    hint: step.subtitle,
    cta: smart.primaryAction.label,
  };
}

export function MotherCardHubWorkspace({ event, hub }: Props) {
  const router = useRouter();
  const access = useEventHubAccess(event.id);
  const eventRecord = hub.event;
  const isInviter = event.universe === 'inviter';
  const accent = isInviter ? UNIVERSE_ACCENT.inviter : UNIVERSE_ACCENT.vendre;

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

  if (!eventRecord || !smart) return null;

  const copy = nextStepCopy(eventRecord, hub, smart);
  const registered = hub.inviter?.created ?? 0;
  const total = hub.inviter?.totalAccess ?? eventRecord.metrics.accessesMax ?? 0;
  const claimed = hub.inviter?.claimed ?? 0;
  const scansToday = hub.scanner?.scansToday ?? event.scansToday ?? 0;
  const isLive = smart.phase === 'event_day';

  const distributionLabel = studioHubModuleLabel(isInviter ? 'inviter' : 'vendre');

  const doors: CommandDoor[] = isInviter
    ? [
        {
          id: 'preparer',
          label: 'Préparer',
          hint: 'Types, invités, équipe, supports, collaborateurs',
          icon: 'settings',
          route: 'preparer',
          stat: total > 0 ? `${registered}/${total}` : undefined,
        },
        {
          id: 'distribution',
          label: distributionLabel,
          hint: 'Invités, accès, badges équipe, Mother Card',
          icon: 'megaphone',
          route: INVITER_DISTRIBUTION_ROUTE,
          stat: claimed > 0 ? `${claimed} réclamés` : undefined,
        },
        {
          id: 'jour-j',
          label: 'Jour J',
          hint: 'Scanner, entrées, flux live',
          icon: 'qr-code',
          route: 'jour-j',
          stat: scansToday > 0 ? `${scansToday} scans` : undefined,
        },
      ]
    : [
        {
          id: 'preparer',
          label: 'Préparer',
          hint: 'Billets, équipe, configuration',
          icon: 'settings',
          route: 'preparer',
        },
        {
          id: 'distribution',
          label: distributionLabel,
          hint: 'Mother Card, QR achat, supports',
          icon: 'megaphone',
          route: 'studio',
        },
        {
          id: 'jour-j',
          label: 'Jour J',
          hint: 'Scanner, ventes, live',
          icon: 'qr-code',
          route: 'jour-j',
        },
      ];

  const routeModule: Record<string, import('@/lib/invora-role-taxonomy').HubModuleId> = {
    preparer: 'overview',
    studio: 'studio',
    'jour-j': 'scanner-share',
    invites: 'mes-acces',
    scanner: 'scanner-share',
    wallet: 'wallet',
    statistiques: 'statistiques',
    equipe: 'equipe',
    billets: 'mes-acces',
  };

  const isArchived = eventRecord ? eventRecord.status === 'archived' : false;
  const isReadOnly = eventRecord ? isEventReadOnly(eventRecord) : false;

  const visibleDoors = useMemo(
    () =>
      (isArchived ? [] : doors).filter((door) => {
        if (
          door.id === 'distribution' ||
          door.route === INVITER_DISTRIBUTION_ROUTE ||
          door.route === 'studio'
        ) {
          return canAccessDistributionRoute(
            access.canAccessModule,
            event.universe,
            door.route,
            INVITER_DISTRIBUTION_ROUTE,
          );
        }
        const mod = routeModule[door.route];
        return !mod || access.canAccessModule(mod);
      }),
    [doors, access, isArchived, event.universe],
  );

  function openRoute(route: string) {
    if (route === 'scanner') {
      router.push('/(tabs)/scanner' as never);
      return;
    }
    router.push(`/(tabs)/evenements/${event.id}/${route}` as never);
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.identity}>
        <View style={styles.identityTop}>
          <Text style={styles.universe}>{isInviter ? 'INVITER' : 'VENDRE'}</Text>
          <View style={[styles.phase, isLive && styles.phaseLive]}>
            {isLive ? <View style={styles.liveDot} /> : null}
            <Text style={[styles.phaseTxt, isLive && styles.phaseTxtLive]}>
              {phaseLabel(smart.phase)}
            </Text>
          </View>
        </View>
        <Text style={styles.identityMeta} numberOfLines={1}>
          {[event.dateLabel, event.location.split(',')[0]?.trim() || event.location]
            .filter(Boolean)
            .join(' · ')}
        </Text>
      </View>

      {isArchived ? (
        <View style={styles.archivedBanner}>
          <Text style={styles.archivedTxt}>Événement archivé — lecture seule</Text>
        </View>
      ) : null}

      <MotherCardHubSetupSummary eventId={event.id} universe={event.universe} />

      <View style={styles.next}>
        <Text style={styles.nextEyebrow}>Prochaine étape</Text>
        <Text style={styles.nextTitle}>{copy.title}</Text>
        <Text style={styles.nextHint}>{copy.hint}</Text>
        {!isReadOnly ? (
          <CtaButton
            label={copy.cta}
            variant="universe"
            universe={smart.universe}
            onPress={() => openRoute(nextStepRoute(smart))}
            style={styles.nextCta}
          />
        ) : null}
        {isInviter && total > 0 ? (
          <Text style={styles.nextMeta}>
            {registered} enregistrés · {claimed} réclamés · quota {total}
          </Text>
        ) : null}
      </View>

      <MotherCardCommandMenu eventId={event.id} doors={visibleDoors} accent={accent} />

      {isLive && nextStepRoute(smart) !== 'jour-j' && nextStepRoute(smart) !== 'scanner' ? (
        <PressableClean style={styles.liveRow} onPress={() => openRoute('jour-j')} pressedOpacity={0.92}>
          <InvoraIcon name="scan" size={16} color={colors.success} />
          <Text style={styles.liveTxt}>
            Jour J en cours · {scansToday} entrée{scansToday !== 1 ? 's' : ''} aujourd'hui
          </Text>
          <InvoraIcon name="chevron-forward" size={14} color={colors.mutedForeground} />
        </PressableClean>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  identity: {
    gap: spacing.xs,
    paddingBottom: spacing.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  identityTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  universe: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.6,
    color: colors.mutedForeground,
  },
  identityMeta: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.mutedForeground,
  },
  phase: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  phaseLive: {
    borderColor: 'rgba(34,197,94,0.35)',
    backgroundColor: 'rgba(34,197,94,0.08)',
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.success,
  },
  phaseTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 10,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  phaseTxtLive: { color: colors.success },
  next: {
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    gap: spacing.xs,
  },
  nextEyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  nextTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: -0.2,
    color: colors.textPrimary,
  },
  nextHint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textSecondary,
  },
  nextCta: { marginTop: spacing.xs },
  nextMeta: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 4,
  },
  liveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: 'rgba(34,197,94,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.2)',
  },
  liveTxt: {
    flex: 1,
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.foreground,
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
});
