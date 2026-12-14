import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { MotionEnter } from '@/components/ux/MotionEnter';
import { CachedCoverImage } from '@/components/media/CachedCoverImage';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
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

  // Pas d'entrée « Distribution » : l'envoi se fait depuis Invités.
  const dests: Dest[] = useMemo(() => {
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
        icon: 'id-card',
        title: 'Ma liste d’invités',
        subtitle: total > 0 ? `${registered} / ${total} enregistrés · ajouter, envoyer` : 'Types et liste',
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
        // Une seule entrée pour le jour J : agents + scan (ex « Terrain » et « Équipe terrain »).
        id: 'scanner',
        icon: 'scan',
        title: 'Agents scanner',
        subtitle: scansToday > 0 ? `${scansToday} scan${scansToday > 1 ? 's' : ''} aujourd’hui` : 'Agents et accès scanner',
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
      if (a.id === 'settings') return true;
      // Réservé à l'organisateur (le serveur le vérifie aussi).
      if (a.id === 'broadcast') return access.canAccessModule('parametres');
      const mod = hubModuleFromRoute(a.route);
      if (a.id === 'scanner') {
        return (
          (mod != null && access.canAccessModule(mod)) ||
          access.canAccessModule('equipe') ||
          access.canAccessModule('scanner-share')
        );
      }
      return mod != null && access.canAccessModule(mod);
    });
  }, [access, claimed, registered, scansToday, seatingOption, total]);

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

  const countdown = (() => {
    const iso = event.startsAt;
    if (!iso) return null;
    const start = new Date(iso);
    if (Number.isNaN(start.getTime())) return null;
    const today = new Date();
    const d0 = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    const d1 = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
    const days = Math.round((d1 - d0) / 86_400_000);
    if (days > 1) return { big: `J-${String(days)}`, small: 'avant le jour J' };
    if (days === 1) return { big: 'Demain', small: 'le jour J' };
    if (days === 0) return { big: 'Aujourd’hui', small: 'c’est le jour J' };
    return { big: 'Terminé', small: `il y a ${String(-days)} j` };
  })();

  const funnelBase = Math.max(registered, 1);
  const funnel = [
    { id: 'reg', label: 'Enregistrés', value: registered, ratio: total > 0 ? registered / total : 0, hint: total > 0 ? `sur ${String(total)} places` : '' },
    { id: 'sent', label: 'Invitations envoyées', value: sent, ratio: sent / funnelBase, hint: '' },
    { id: 'open', label: 'Cartes ouvertes', value: claimed, ratio: claimed / funnelBase, hint: '' },
    { id: 'scan', label: 'Entrées scannées aujourd’hui', value: scansToday, ratio: scansToday / funnelBase, hint: '' },
  ];

  const has = (id: string) => dests.some((d) => d.id === id);
  type Quick = { id: string; icon: InvoraIconName; label: string; route: string; wa?: boolean };
  const quickAll: Quick[] = [
    { id: 'guests', icon: 'person-add', label: 'Ajouter', route: 'mes-acces?intent=add' },
    { id: 'broadcast', icon: 'logo-whatsapp', label: 'Prévenir', route: 'prevenir', wa: true },
    { id: 'scanner', icon: 'scan', label: 'Scanner', route: 'jour-j' },
    { id: 'stats', icon: 'stats', label: 'Suivi', route: 'statistiques' },
  ];
  const quick = quickAll.filter((q) => has(q.id) && !(isReadOnly && q.id !== 'stats'));

  const pct = agenda.steps.length ? Math.round((agenda.doneCount / agenda.steps.length) * 100) : 0;
  const groups: { id: string; title: string; ids: string[] }[] = [
    { id: 'prep', title: 'Préparer', ids: ['vorax', 'guests', 'broadcast', 'seating'] },
    { id: 'day', title: 'Jour J & suivi', ids: ['scanner', 'stats', 'social'] },
    { id: 'settings', title: 'Réglages', ids: ['settings'] },
  ];

  return (
    <View style={styles.wrap}>
      {/* ── Couverture immersive ─────────────────────────────── */}
      <MotionEnter preset={FLOW_MOTION_HUB}>
      <View style={styles.hero}>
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
        <LinearGradient
          colors={['rgba(11,14,19,0.05)', 'rgba(11,14,19,0.55)', 'rgba(11,14,19,0.94)']}
          locations={[0, 0.45, 1]}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.heroTop}>
          <View style={[styles.statusPill, isLive && styles.statusPillLive]}>
            <View style={[styles.statusDot, (isLive || isPublished) && styles.statusDotOn]} />
            <Text style={styles.statusTxt}>{statusLabel.toUpperCase()}</Text>
          </View>
          {countdown ? (
            <View style={styles.countdown}>
              <Text style={styles.countdownBig}>{countdown.big}</Text>
              <Text style={styles.countdownSmall}>{countdown.small}</Text>
            </View>
          ) : null}
        </View>
        <View style={styles.heroBottom}>
          <Text style={styles.heroTitle} numberOfLines={2}>
            {event.title}
          </Text>
          <View style={styles.heroMetaRow}>
            <InvoraIcon name="calendar" size={13} color="rgba(255,255,255,0.75)" />
            <Text style={styles.heroMeta} numberOfLines={1}>
              {when}
            </Text>
            {place && place !== '—' ? (
              <>
                <InvoraIcon name="location" size={13} color="rgba(255,255,255,0.75)" />
                <Text style={[styles.heroMeta, styles.flexShrink]} numberOfLines={1}>
                  {place}
                </Text>
              </>
            ) : null}
          </View>
          <View style={styles.heroStats}>
            <HeroStat value={total > 0 ? `${registered}/${total}` : String(registered)} label="Invités" />
            <View style={styles.heroDivider} />
            <HeroStat value={String(sent)} label="Envoyées" />
            <View style={styles.heroDivider} />
            <HeroStat value={String(claimed)} label="Ouvertes" />
            <View style={styles.heroDivider} />
            <HeroStat value={String(scansToday)} label="Scans" />
          </View>
        </View>
      </View>
      </MotionEnter>

      {/* ── Raccourcis ───────────────────────────────────────── */}
      {quick.length > 0 ? (
        <MotionEnter delay={60}>
          <View style={styles.quickRow}>
            {quick.map((q) => (
              <PressableClean
                key={q.id}
                style={styles.quick}
                onPress={() => open(q.route)}
                pressedOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel={q.label}
              >
                <View style={[styles.quickIcon, q.wa && styles.quickIconWa]}>
                  <InvoraIcon name={q.icon} size={20} color={q.wa ? '#FFFFFF' : colors.accentText} />
                </View>
                <Text style={styles.quickLbl}>{q.label}</Text>
              </PressableClean>
            ))}
          </View>
        </MotionEnter>
      ) : null}

      {/* ── Prochaine étape ──────────────────────────────────── */}
      {isReadOnly ? (
        <View style={styles.archivedBanner}>
          <InvoraIcon name="lock-closed" size={14} color={colors.textMuted} />
          <Text style={styles.archivedTxt}>
            {isArchived ? 'Événement archivé — lecture seule' : 'Événement clôturé — lecture seule'}
          </Text>
        </View>
      ) : (
        <MotionEnter delay={120}>
        <View style={styles.mission}>
          <View style={styles.missionTop}>
            <Ring pct={pct} />
            <View style={styles.missionCopy}>
              <Text style={styles.missionKicker}>
                {agenda.remaining === 0
                  ? 'TOUT EST PRÊT'
                  : `PROCHAINE ÉTAPE · ${String(agenda.doneCount)}/${String(agenda.steps.length)}`}
              </Text>
              <Text style={styles.missionTitle}>{agenda.title}</Text>
            </View>
          </View>
          <Text style={styles.missionBrief}>{agenda.brief}</Text>

          <View style={styles.stepper}>
            {agenda.steps.map((step, i) => {
              const current = step.id === agenda.next.id && !step.done;
              return (
                <PressableClean
                  key={step.id}
                  style={styles.stepCell}
                  onPress={() => open(step.route)}
                  pressedOpacity={0.85}
                  accessibilityRole="button"
                  accessibilityLabel={`${step.label}${step.done ? ', terminé' : ''}`}
                >
                  <View style={styles.stepLineRow}>
                    <View style={[styles.stepLine, step.done && agenda.steps[i - 1]?.done && styles.stepLineDone, i === 0 && styles.stepLineHidden]} />
                    <View style={[styles.stepDot, step.done && styles.stepDotDone, current && styles.stepDotNow]}>
                      {step.done ? (
                        <InvoraIcon name="checkmark" size={11} color={colors.textOnInverse} />
                      ) : (
                        <Text style={[styles.stepNum, current && styles.stepNumNow]}>{i + 1}</Text>
                      )}
                    </View>
                    <View
                      style={[
                        styles.stepLine,
                        step.done && agenda.steps[i + 1]?.done && styles.stepLineDone,
                        i === agenda.steps.length - 1 && styles.stepLineHidden,
                      ]}
                    />
                  </View>
                  <Text style={[styles.stepLbl, current && styles.stepLblNow]} numberOfLines={1}>
                    {step.label}
                  </Text>
                </PressableClean>
              );
            })}
          </View>

          <CtaButton
            label={agenda.cta}
            variant="braise"
            icon={<InvoraIcon name="arrow-forward" size={15} color={colors.textOnAccent} />}
            onPress={() => open(agenda.next.route)}
          />
        </View>
        </MotionEnter>
      )}

      {/* ── Parcours des invitations ─────────────────────────── */}
      {registered > 0 || total > 0 ? (
        <MotionEnter delay={180}>
          <View style={styles.funnel}>
            <View style={styles.funnelHead}>
              <Text style={styles.groupTitleInline}>PARCOURS DES INVITATIONS</Text>
              <PressableClean onPress={() => open('statistiques')} pressedOpacity={0.8} accessibilityRole="button">
                <Text style={styles.funnelLink}>Détails ›</Text>
              </PressableClean>
            </View>
            {funnel.map((f, i) => (
              <View key={f.id} style={styles.funnelRow}>
                <View style={styles.funnelLabels}>
                  <Text style={styles.funnelLabel}>{f.label}</Text>
                  <Text style={styles.funnelValue}>
                    {f.value}
                    {i > 0 && registered > 0 ? (
                      <Text style={styles.funnelPct}>  {Math.round(Math.min(1, f.ratio) * 100)} %</Text>
                    ) : f.hint ? (
                      <Text style={styles.funnelPct}>  {f.hint}</Text>
                    ) : null}
                  </Text>
                </View>
                <View style={styles.funnelTrack}>
                  <View
                    style={[
                      styles.funnelBar,
                      { width: `${String(Math.max(f.value > 0 ? 3 : 0, Math.round(Math.min(1, f.ratio) * 100)))}%` },
                      i === 3 && styles.funnelBarScan,
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>
        </MotionEnter>
      ) : null}

      {/* ── Espaces de l'événement ───────────────────────────── */}
      {groups.map((g) => {
        const rows = g.ids.map((id) => dests.find((d) => d.id === id)).filter((d): d is Dest => !!d);
        if (rows.length === 0) return null;
        return (
          <MotionEnter key={g.id} delay={240}>
          <View style={styles.group}>
            <Text style={styles.groupTitle}>{g.title.toUpperCase()}</Text>
            <View style={styles.destList}>
              {rows.map((d, i) => (
                <PressableClean
                  key={d.id}
                  style={[styles.destRow, i === rows.length - 1 && styles.destRowLast]}
                  onPress={() => open(d.route)}
                  pressedOpacity={0.92}
                  accessibilityRole="button"
                >
                  <View style={[styles.destIcon, d.id === 'broadcast' && styles.destIconWa]}>
                    <InvoraIcon
                      name={d.id === 'broadcast' ? 'logo-whatsapp' : d.icon}
                      size={18}
                      color={d.id === 'broadcast' ? '#FFFFFF' : colors.accentText}
                    />
                  </View>
                  <View style={styles.destCopy}>
                    <Text style={styles.destTitle}>{d.title}</Text>
                    <Text style={styles.destSub} numberOfLines={1}>
                      {d.subtitle}
                    </Text>
                  </View>
                  <View style={styles.chev}>
                    <InvoraIcon name="chevron-forward" size={13} color={colors.textSecondary} />
                  </View>
                </PressableClean>
              ))}
            </View>
          </View>
          </MotionEnter>
        );
      })}
    </View>
  );
}

function Ring({ pct }: { pct: number }) {
  const size = 58;
  const stroke = 5;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={styles.ringSvg}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.border} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={colors.accent}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${String(c)} ${String(c)}`}
          strokeDashoffset={c * (1 - pct / 100)}
          strokeLinecap="round"
        />
      </Svg>
      <View style={styles.ringCenter}>
        <Text style={styles.ringTxt}>{pct}%</Text>
      </View>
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

const ON_DARK = '#FFFFFF';
const FLOW_MOTION_HUB = 'hub-enter' as const;

const styles = createThemedStyles(() => ({
  wrap: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xl, gap: spacing.lg },
  flexShrink: { flexShrink: 1 },

  hero: {
    height: 300,
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: '#0B0E13',
    justifyContent: 'space-between',
  },
  coverImg: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: spacing.md },
  countdown: {
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: 'rgba(11,14,19,0.55)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  countdownBig: { fontFamily: fonts.displaySemiBold, fontSize: 18, color: ON_DARK },
  countdownSmall: { fontFamily: fonts.sans, fontSize: 10, color: 'rgba(255,255,255,0.65)' },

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
  quickIconWa: { backgroundColor: colors.whatsapp, borderColor: colors.whatsapp },
  quickLbl: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.textSecondary },

  missionTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  missionCopy: { flex: 1, minWidth: 0, gap: 4 },
  ringSvg: { transform: [{ rotate: '-90deg' }] },
  ringCenter: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  ringTxt: { fontFamily: fonts.monoSemiBold, fontSize: 12, color: colors.textPrimary },

  funnel: {
    gap: 12,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  funnelHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  groupTitleInline: { fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 1.6, color: colors.textMuted },
  funnelLink: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.accentText },
  funnelRow: { gap: 6 },
  funnelLabels: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 },
  funnelLabel: { flex: 1, fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary },
  funnelValue: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary },
  funnelPct: { fontFamily: fonts.mono, fontSize: 11, color: colors.textMuted },
  funnelTrack: { height: 6, borderRadius: 3, backgroundColor: colors.surfaceInteractive, overflow: 'hidden' },
  funnelBar: { height: 6, borderRadius: 3, backgroundColor: colors.accent },
  funnelBarScan: { backgroundColor: colors.whatsapp },
  statusPill: {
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
  statusPillLive: { borderColor: colors.accent },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.5)' },
  statusDotOn: { backgroundColor: colors.whatsapp },
  statusTxt: { fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 1.4, color: ON_DARK },
  heroBottom: { padding: spacing.lg, gap: 8 },
  heroTitle: { fontFamily: fonts.displaySemiBold, fontSize: 30, lineHeight: 34, letterSpacing: -0.6, color: ON_DARK },
  heroMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  heroMeta: { fontFamily: fonts.sans, fontSize: 13, color: 'rgba(255,255,255,0.8)', marginRight: 6 },
  heroStats: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'stretch',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.16)',
  },
  heroStat: { flex: 1, minWidth: 0, gap: 1 },
  heroStatValue: { fontFamily: fonts.displaySemiBold, fontSize: 18, color: ON_DARK },
  heroStatLabel: { fontFamily: fonts.sans, fontSize: 10, color: 'rgba(255,255,255,0.6)' },
  heroDivider: { width: 1, marginHorizontal: 8, backgroundColor: 'rgba(255,255,255,0.16)' },

  mission: {
    gap: 10,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  missionKicker: { fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 1.6, color: colors.accentText },
  missionTitle: { fontFamily: fonts.displaySemiBold, fontSize: 20, lineHeight: 25, letterSpacing: -0.3, color: colors.textPrimary },
  missionBrief: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.textSecondary },

  stepper: { flexDirection: 'row', marginTop: 6, marginBottom: 6 },
  stepCell: { flex: 1, minWidth: 0, alignItems: 'center', gap: 6 },
  stepLineRow: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch' },
  stepLine: { flex: 1, height: 2, backgroundColor: colors.border },
  stepLineDone: { backgroundColor: colors.accent },
  stepLineHidden: { backgroundColor: 'transparent' },
  stepDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceInteractive,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stepDotDone: { backgroundColor: colors.surfaceInverse, borderColor: colors.surfaceInverse },
  stepDotNow: { backgroundColor: colors.accentSubtle, borderColor: colors.accent, borderWidth: 2 },
  stepNum: { fontFamily: fonts.monoSemiBold, fontSize: 10, color: colors.textMuted },
  stepNumNow: { color: colors.accentText },
  stepLbl: { fontFamily: fonts.sans, fontSize: 10, color: colors.textMuted },
  stepLblNow: { fontFamily: fonts.sansSemiBold, color: colors.textPrimary },

  group: { gap: 8 },
  groupTitle: { marginLeft: 4, fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 1.6, color: colors.textMuted },
  destList: {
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
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  destRowLast: { borderBottomWidth: 0 },
  destIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSubtle,
  },
  destIconWa: { backgroundColor: colors.whatsapp },
  destCopy: { flex: 1, minWidth: 0 },
  destTitle: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
  destSub: { marginTop: 1, fontFamily: fonts.sans, fontSize: 12, color: colors.textMuted },
  chev: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceInteractive,
  },

  archivedBanner: {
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
  archivedTxt: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textMuted, textAlign: 'center' },
}));
