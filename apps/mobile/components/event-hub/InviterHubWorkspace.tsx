import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CachedCoverImage } from '@/components/media/CachedCoverImage';
import { PressableClean } from '@/components/PressableClean';
import { Badge } from '@/components/ux/Badge';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { isEventReadOnly } from '@/lib/archive-system';
import { accueilStatusLabel } from '@/lib/accueil-home';
import type { MockEvent } from '@/lib/invora-mock';
import { INVITER_DISTRIBUTION_ROUTE } from '@/lib/mes-acces-routes';
import { hubModuleFromRoute } from '@/lib/event-hub-modules';
import { useEventHubAccess } from '@/hooks/useEventHubAccess';
import { useEventSeatingConfig } from '@/hooks/useEventSeatingConfig';
import { seatingBlocksDistribution, seatingOptionSubtitle, seatingVisibleToGuest } from '@/lib/seating-plan-option';
import {
  listCoverPackModule,
  listCoverSourceSync,
} from '@/lib/perf/list-cover-source';
import { resolveEventCoverUri } from '@/lib/resolve-event-cover';
import type { useExperienceHub } from '@/hooks/useExperienceHub';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { colors, fonts, gradients, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Hub = ReturnType<typeof useExperienceHub>;

type Props = {
  event: MockEvent;
  hub: Hub;
};

type Dest = {
  id: string;
  icon: InvoraIconName;
  title: string;
  subtitle: string;
  route: string;
};

/**
 * Cockpit INVITER — identité compacte, une mission, destinations en liste.
 * Pas de bannière qui allonge, pas de tuiles qui doublonnent le parcours.
 */
export function InviterHubWorkspace({ event, hub }: Props) {
  useTheme();
  const router = useRouter();
  const access = useEventHubAccess(event.id);
  const seating = useEventSeatingConfig(event.id);
  const seatingOption = seating.option;
  const eventRecord = hub.event;
  const inviter = hub.inviter;
  const registered = inviter?.created ?? 0;
  const total = inviter?.totalAccess ?? eventRecord?.metrics.accessesMax ?? 0;
  const sent = inviter?.sent ?? 0;
  const claimed = inviter?.claimed ?? 0;
  const scansToday = hub.scanner?.scansToday ?? event.scansToday ?? 0;
  const isPublished = eventRecord?.status === 'published' || eventRecord?.status === 'live';
  const isLive = eventRecord?.status === 'live';
  const isReadOnly = eventRecord ? isEventReadOnly(eventRecord) : true;
  const isArchived = eventRecord?.status === 'archived';

  const agenda = useMemo(() => {
    const leftToRegister = Math.max(0, total - registered);
    const leftToSend = Math.max(0, registered - sent);
    const steps = [
      { id: 'types', label: 'Types', done: total > 0, route: 'mes-acces' },
      {
        id: 'register',
        label: 'Invités',
        done: total > 0 && registered > 0 && leftToRegister === 0,
        route: 'mes-acces?intent=add',
      },
      {
        id: 'send',
        label: 'Envoi',
        done: registered > 0 && leftToSend === 0,
        route: INVITER_DISTRIBUTION_ROUTE,
      },
      { id: 'claim', label: 'Ouverts', done: claimed > 0, route: 'statistiques' },
      { id: 'door', label: 'Jour J', done: scansToday > 0, route: 'jour-j' },
    ];
    const seatingDone =
      seatingOption.choice === 'declined' || seatingVisibleToGuest(seatingOption);
    const seatingStep = {
      id: 'seating',
      label: 'Plan',
      done: seatingDone,
      route: 'plan-de-salle',
    };
    const withPlan = [
      steps[0]!,
      steps[1]!,
      seatingStep,
      ...steps.slice(2),
    ];
    const blockedPlan = seatingBlocksDistribution(seatingOption);
    const next =
      (blockedPlan ? withPlan.find((s) => s.id === 'seating') : null) ??
      withPlan.find((s) => !s.done) ??
      withPlan[withPlan.length - 1]!;
    const remaining = withPlan.filter((s) => !s.done).length;
    const brief =
      next.id === 'types'
        ? 'Définissez VIP, Famille, Invité… et le nombre de places.'
        : next.id === 'register'
          ? registered === 0
            ? 'Ajoutez nom et WhatsApp. Rien n’est envoyé à cette étape.'
            : `${registered}/${total} sur la liste · ${leftToRegister} encore à enregistrer.`
          : next.id === 'seating'
            ? blockedPlan ??
              'Option 10 000 FCFA. Retenez-la pour les invités, ou passez sans elle.'
            : next.id === 'send'
              ? `${leftToSend} invitation${leftToSend > 1 ? 's' : ''} enregistrée${leftToSend > 1 ? 's' : ''} pas encore partie${leftToSend > 1 ? 's' : ''}.`
              : next.id === 'claim'
                ? 'Les cartes sont parties. Suivez qui les a ouvertes.'
                : isLive
                  ? 'Contrôlez les entrées au scanner.'
                  : 'Le scanner s’active le jour de l’événement.';
    const title =
      next.id === 'types'
        ? 'Configurer les types d’accès'
        : next.id === 'register'
          ? registered === 0
            ? 'Enregistrer les invités'
            : `Encore ${leftToRegister} invité${leftToRegister > 1 ? 's' : ''} à enregistrer`
          : next.id === 'seating'
            ? blockedPlan
              ? 'Confirmer le plan de salle'
              : 'Choisir le plan de salle'
            : next.id === 'send'
              ? `Distribuer ${leftToSend} invitation${leftToSend > 1 ? 's' : ''}`
              : next.id === 'claim'
                ? 'Suivre les ouvertures'
                : 'Contrôler le Jour J';
    const cta =
      next.id === 'types'
        ? 'Configurer'
        : next.id === 'register'
          ? 'Enregistrer'
          : next.id === 'seating'
            ? 'Ouvrir le plan'
            : next.id === 'send'
              ? 'Distribuer'
              : next.id === 'claim'
                ? 'Voir le suivi'
                : 'Ouvrir le scanner';
    return { steps: withPlan, next, remaining, brief, title, cta, doneCount: withPlan.length - remaining };
  }, [claimed, isLive, registered, scansToday, seatingOption, sent, total]);

  const dests: Dest[] = useMemo(() => {
    const leftToSend = Math.max(0, registered - sent);
    const rows: Dest[] = [];
    rows.push(
      {
        id: 'vorax',
        icon: 'sparkles',
        title: 'VORAX IQ',
        subtitle: 'Copilote · plan, risques, rappels',
        route: 'vorax',
      },
      {
        id: 'guests',
        icon: 'people',
        title: 'Invités',
        subtitle: total > 0 ? `${registered} / ${total} enregistrés` : 'Types et liste',
        route: 'mes-acces',
      },
      {
        // Message WhatsApp à tous les invités (portefeuille de messages).
        id: 'broadcast',
        icon: 'megaphone',
        title: 'Prévenir les invités',
        subtitle: 'WhatsApp · horaire, lieu, info',
        route: 'prevenir',
      },
      {
        id: 'seating',
        icon: 'grid',
        title: 'Plan de salle',
        subtitle: seatingOptionSubtitle(seatingOption),
        route: 'plan-de-salle',
      },
      {
        id: 'distribute',
        icon: 'megaphone',
        title: 'Distribution',
        subtitle:
          leftToSend > 0
            ? `${leftToSend} à envoyer`
            : sent > 0
              ? `${sent} envoyée${sent > 1 ? 's' : ''}`
              : 'WhatsApp ou email',
        route: INVITER_DISTRIBUTION_ROUTE,
      },
      {
        id: 'scanner',
        icon: 'scan',
        title: 'Terrain',
        subtitle: scansToday > 0 ? `${scansToday} scan${scansToday > 1 ? 's' : ''} aujourd’hui` : 'Scanner · équipe',
        route: 'jour-j',
      },
      {
        id: 'stats',
        icon: 'stats',
        title: 'Suivi',
        subtitle: claimed > 0 ? `${claimed} carte${claimed > 1 ? 's' : ''} ouverte${claimed > 1 ? 's' : ''}` : 'Ouvertures et scans',
        route: 'statistiques',
      },
      {
        id: 'social',
        icon: 'image',
        title: 'Cartes sociales',
        subtitle: 'Story 9:16 · sans QR',
        route: 'cartes-sociales',
      },
    );
    if (access.canAccessModule('equipe') || access.canAccessModule('scanner-share')) {
      rows.push({
        id: 'team',
        icon: 'equipe',
        title: 'Équipe terrain',
        subtitle: 'Agents et accès scanner',
        route: 'jour-j',
      });
    }
    if (access.canAccessModule('parametres')) {
      rows.push({
        id: 'settings',
        icon: 'pencil',
        title: 'Modifier l’événement',
        subtitle: 'Infos, visuel, date',
        route: 'parametres',
      });
    }
    return rows.filter((a) => {
      if (a.id === 'team' || a.id === 'settings') return true;
      // Réservé à l'organisateur (le serveur le vérifie aussi).
      if (a.id === 'broadcast') return access.canAccessModule('parametres');
      const mod = hubModuleFromRoute(a.route);
      return mod != null && access.canAccessModule(mod);
    });
  }, [access, claimed, registered, scansToday, seatingOption, sent, total]);

  function open(route: string) {
    const [path, query] = route.split('?');
    if (query) {
      const params = Object.fromEntries(new URLSearchParams(query).entries());
      router.push({
        pathname: `/(tabs)/evenements/${event.id}/${path}` as never,
        params,
      });
      return;
    }
    router.push(`/(tabs)/evenements/${event.id}/${path}` as never);
  }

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
  const statusLabel = isArchived
    ? 'Archivé'
    : isLive
      ? 'Jour J'
      : accueilStatusLabel(eventRecord.status);

  return (
    <View style={styles.wrap}>
      <View style={styles.identity}>
        <View style={styles.cover}>
          <CachedCoverImage
            uri={coverUri}
            source={coverSource}
            packModule={packModule}
            style={styles.coverImg}
            contentFit="cover"
            placeholderColors={gradients.inviter}
            recyclingKey={eventRecord.id}
            priority="high"
          />
        </View>
        <View style={styles.identityCopy}>
          <View style={styles.identityTop}>
            <Text style={styles.title} numberOfLines={2}>
              {event.title}
            </Text>
            <Badge label={statusLabel} tone={isLive ? 'pro' : isPublished ? 'pro' : 'warning'} />
          </View>
          <Text style={styles.meta} numberOfLines={1}>
            {when} · {place}
          </Text>
        </View>
      </View>

      {isReadOnly ? (
        <View style={styles.archivedBanner}>
          <Text style={styles.archivedTxt}>
            {isArchived ? 'Événement archivé — lecture seule' : 'Événement clôturé — lecture seule'}
          </Text>
        </View>
      ) : (
        <SurfaceCard elevated hairline style={styles.mission}>
          <Text style={styles.missionKicker}>
            {agenda.remaining === 0 ? 'Prêt' : `À faire · ${agenda.doneCount}/${agenda.steps.length}`}
          </Text>
          <Text style={styles.missionTitle}>{agenda.title}</Text>
          <Text style={styles.missionBrief}>{agenda.brief}</Text>
          <View style={styles.track}>
            {agenda.steps.map((step) => {
              const current = step.id === agenda.next.id && !step.done;
              return (
                <PressableClean
                  key={step.id}
                  style={styles.trackStep}
                  onPress={() => open(step.route)}
                  pressedOpacity={0.85}
                >
                  <View
                    style={[
                      styles.trackBar,
                      step.done && styles.trackBarDone,
                      current && styles.trackBarNow,
                    ]}
                  />
                  <Text style={[styles.trackLbl, current && styles.trackLblNow]} numberOfLines={1}>
                    {step.label}
                  </Text>
                </PressableClean>
              );
            })}
          </View>
          <CtaButton label={agenda.cta} variant="braise" onPress={() => open(agenda.next.route)} />
        </SurfaceCard>
      )}

      <View style={styles.destList}>
        {dests.map((d) => (
          <PressableClean
            key={d.id}
            style={styles.destRow}
            onPress={() => open(d.route)}
            pressedOpacity={0.92}
          >
            <View style={styles.destIcon}>
              <InvoraIcon name={d.icon} size={18} color={colors.goldSoft} />
            </View>
            <View style={styles.destCopy}>
              <Text style={styles.destTitle}>{d.title}</Text>
              <Text style={styles.destSub} numberOfLines={1}>
                {d.subtitle}
              </Text>
            </View>
            <InvoraIcon name="chevron-forward" size={14} color={colors.textMuted} />
          </PressableClean>
        ))}
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  cover: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: '#0B0E13',
    flexGrow: 0,
    flexShrink: 0,
  },
  coverImg: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  identityCopy: { flex: 1, minWidth: 0, gap: 6 },
  identityTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  title: {
    flex: 1,
    fontFamily: fonts.displaySemiBold,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: -0.3,
    color: colors.textPrimary,
  },
  meta: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textSecondary,
  },
  mission: { gap: 8 },
  missionKicker: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.goldSoft,
  },
  missionTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 22,
    lineHeight: 26,
    letterSpacing: -0.3,
    color: colors.textPrimary,
  },
  missionBrief: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  track: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 4,
    marginBottom: 4,
  },
  trackStep: { flex: 1, gap: 6, minWidth: 0 },
  trackBar: {
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.border,
  },
  trackBarDone: { backgroundColor: colors.gold },
  trackBarNow: { backgroundColor: colors.goldSoft },
  trackLbl: {
    fontFamily: fonts.sans,
    fontSize: 9,
    letterSpacing: 0.2,
    color: colors.textMuted,
    textAlign: 'center',
  },
  trackLblNow: {
    color: colors.textPrimary,
    fontFamily: fonts.sansSemiBold,
  },
  destList: {
    gap: 0,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  destRow: {
    flexGrow: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  destIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: `${colors.gold}18`,
  },
  destCopy: { flex: 1, minWidth: 0 },
  destTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  destSub: {
    marginTop: 1,
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
  },
  archivedBanner: {
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  archivedTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
  },
}));
