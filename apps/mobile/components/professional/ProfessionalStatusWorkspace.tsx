import { useCallback, useState } from 'react';
import { useRouter, useFocusEffect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Image, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '@/components/states/EmptyState';
import { LoadingState } from '@/components/states/LoadingState';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIon } from '@/components/invora/IconSymbol';
import { useAuth } from '@/contexts/AuthContext';
import { professionalApplicationService } from '@/services/professional-application.service';
import { getMyVenue } from '@/services/professional-venue.service';
import { resolveEventCoverUri } from '@/lib/resolve-event-cover';
import { ESTABLISHMENT_TYPE_LABEL } from '@/types/professional-application';
import type { ProfessionalApplication } from '@/types/professional-application';
import type { OrganizerEventListItem } from '@/services/events.service';
import { colors, fonts, createThemedStyles } from '@/constants/theme';
import { LUX } from '@/components/professional/onboarding/OnboardingKit';
import { useTheme } from '@/hooks/useTheme';


/** Couleurs lues au moment du rendu, pour suivre le thème actif. */
const STATUS_META: Record<
  ProfessionalApplication['status'],
  { label: string; color: string; bg: string; hint: string }
> = {
  pending: {
    label: 'En vérification',
    get color() { return colors.accentText; },
    get bg() { return colors.accentSubtle; },
    hint: 'L’équipe INVORA examine votre dossier. Aucune action de votre côté pour l’instant.',
  },
  approved: {
    label: 'Validé',
    get color() { return colors.success; },
    get bg() { return colors.successSubtle; },
    hint: '',
  },
  rejected: {
    label: 'À corriger',
    get color() { return colors.error; },
    get bg() { return colors.errorSubtle; },
    hint: 'Modifiez votre demande puis renvoyez-la.',
  },
  suspended: {
    label: 'Suspendu',
    get color() { return colors.error; },
    get bg() { return colors.errorSubtle; },
    hint: 'Contactez le support INVORA pour la suite.',
  },
};

const BENEFITS: Array<{
  icon: React.ComponentProps<typeof InvoraIon>['name'];
  title: string;
  sub: string;
}> = [
  {
    icon: 'ticket-outline',
    title: 'Vendez vos billets en ligne',
    sub: 'Événements, accès, offres et réservations',
  },
  {
    icon: 'stats-chart-outline',
    title: 'Gérez votre établissement',
    sub: 'Offres, ventes, équipe et analytics',
  },
  {
    icon: 'people-outline',
    title: 'Touchez plus de visiteurs',
    sub: 'Une audience qualifiée et engagée',
  },
];

/**
 * Porte d’entrée pro — présentation immersive & suivi de dossier.
 */
export function ProfessionalStatusWorkspace() {
  useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const [app, setApp] = useState<ProfessionalApplication | null | undefined>(undefined);
  const [venue, setVenue] = useState<OrganizerEventListItem | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const result = await professionalApplicationService.myApplication();
      setApp(result);

      if (result?.status === 'approved' && result.venueEventId && user?.id) {
        const v = await getMyVenue(user.id, result.venueEventId);
        setVenue(v);
      } else {
        setVenue(null);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Impossible de charger votre dossier professionnel.');
    }
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  if (app === undefined && !error) {
    return <LoadingState message="Chargement de votre dossier professionnel…" />;
  }

  if (error) {
    return (
      <EmptyState
        icon="alert-circle"
        title="Impossible de charger votre dossier"
        description={error}
        actionLabel="Réinitialiser"
        onAction={() => void load()}
      />
    );
  }

  const approvedHint =
    app?.status === 'approved'
      ? app.venueEventId
        ? venue?.status === 'published'
          ? 'Publié — visible des visiteurs. Pilotez offres, ventes et scanner.'
          : 'Brouillon — complétez puis publiez pour apparaître dans Explorer.'
        : 'Dossier approuvé — créez votre établissement pour continuer.'
      : null;

  const venueCover = resolveEventCoverUri(venue?.coverUrl);
  const isPublished = venue?.status === 'published' || venue?.status === 'live';
  type StepState = 'done' | 'now' | 'todo' | 'blocked';
  const reviewState: StepState =
    app?.status === 'approved' ? 'done' : app?.status === 'pending' ? 'now' : app ? 'blocked' : 'todo';
  const steps: { id: string; title: string; sub: string; state: StepState }[] = app
    ? [
        { id: 'sent', title: 'Demande envoyée', sub: 'Dossier reçu par INVORA', state: 'done' },
        {
          id: 'review',
          title: app.status === 'rejected' ? 'Dossier à corriger' : app.status === 'suspended' ? 'Dossier suspendu' : 'Dossier vérifié',
          sub: app.status === 'pending' ? 'En cours d’examen' : app.status === 'approved' ? 'Validé par l’équipe' : STATUS_META[app.status].hint,
          state: reviewState,
        },
        {
          id: 'venue',
          title: 'Lieu créé',
          sub: app.venueEventId ? 'Votre vitrine existe' : 'Nom, photo, adresse',
          state: app.venueEventId ? 'done' : app.status === 'approved' ? 'now' : 'todo',
        },
        {
          id: 'publish',
          title: 'Publié dans Explorer',
          sub: isPublished ? 'Visible des visiteurs' : 'Offres puis publication',
          state: isPublished ? 'done' : app.venueEventId ? 'now' : 'todo',
        },
      ]
    : [];
  const doneCount = steps.filter((st) => st.state === 'done').length;
  const meta = app ? STATUS_META[app.status] : null;

  const goPrimary = () => {
    if (!app || app.status === 'rejected') {
      router.push('/(tabs)/compte/professionnel/demande' as never);
      return;
    }
    router.push(
      (app.venueEventId
        ? '/(tabs)/compte/professionnel/etablissement'
        : '/(tabs)/compte/professionnel/etablissement/creer') as never,
    );
  };
  const primaryLabel = !app
    ? 'Faire une demande'
    : app.status === 'rejected'
      ? 'Modifier et renvoyer'
      : app.status === 'approved'
        ? app.venueEventId
          ? 'Gérer mon établissement'
          : 'Créer mon établissement'
        : null;

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} tintColor={LUX.goldBright} />
      }
    >
      {/* ── Couverture immersive ───────────────────────────── */}
      <View style={styles.hero}>
        {venueCover ? (
          <Image source={{ uri: venueCover }} style={StyleSheet.absoluteFill} />
        ) : (
          <LinearGradient
            colors={[colors.surfaceElevated, colors.surface, LUX.bg]}
            start={{ x: 0.2, y: 0 }}
            end={{ x: 0.8, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        )}
        <LinearGradient
          colors={[colors.scrim, colors.scrim, colors.surface]}
          locations={[0, 0.45, 1]}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <View style={styles.heroTop}>
          <View style={styles.proPill}>
            <Text style={styles.proPillTxt}>INVORA PRO</Text>
          </View>
          {meta ? (
            <View style={[styles.statusPill, { backgroundColor: meta.bg }]}>
              <View style={[styles.statusDot, { backgroundColor: meta.color }]} />
              <Text style={[styles.statusPillTxt, { color: meta.color }]}>{meta.label}</Text>
            </View>
          ) : null}
        </View>
        {!venueCover ? (
          <View style={styles.heroIcon} pointerEvents="none">
            <InvoraIon name="storefront-outline" size={30} color={LUX.gold} />
          </View>
        ) : null}
        <View style={styles.heroBottom}>
          <Text style={styles.heroKicker}>ESPACE ÉTABLISSEMENT</Text>
          <Text style={styles.heroTitle} numberOfLines={2}>
            {app ? app.establishmentPublicName || app.establishmentName : 'Vendez, accueillez, pilotez.'}
          </Text>
          <Text style={styles.heroSub} numberOfLines={2}>
            {app
              ? `${ESTABLISHMENT_TYPE_LABEL[app.establishmentType]} · ${app.city}`
              : 'Rejoignez INVORA en tant qu’établissement et développez votre activité.'}
          </Text>
        </View>
      </View>

      {/* ── Avancement du dossier ──────────────────────────── */}
      {app ? (
        <View style={styles.card}>
          <View style={styles.cardHead}>
            <Text style={styles.cardKicker}>VOTRE PARCOURS</Text>
            <Text style={styles.cardCount}>
              {doneCount}/{steps.length}
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressBar, { width: `${String(Math.round((doneCount / steps.length) * 100))}%` }]} />
          </View>
          {steps.map((st, i) => (
            <View key={st.id} style={styles.stepRow}>
              <View style={styles.rail}>
                <View
                  style={[
                    styles.stepDot,
                    st.state === 'done' && styles.stepDotDone,
                    st.state === 'now' && styles.stepDotNow,
                    st.state === 'blocked' && styles.stepDotBlocked,
                  ]}
                >
                  {st.state === 'done' ? (
                    <InvoraIon name="checkmark" size={13} color={LUX.onGold} />
                  ) : st.state === 'blocked' ? (
                    <InvoraIon name="close" size={13} color={colors.error} />
                  ) : (
                    <Text style={[styles.stepNum, st.state === 'now' && styles.stepNumNow]}>{i + 1}</Text>
                  )}
                </View>
                {i < steps.length - 1 ? (
                  <View style={[styles.railLine, st.state === 'done' && styles.railLineDone]} />
                ) : null}
              </View>
              <View style={styles.stepCopy}>
                <Text
                  style={[
                    styles.stepTitle,
                    st.state === 'todo' && styles.stepTitleTodo,
                    st.state === 'now' && styles.stepTitleNow,
                  ]}
                >
                  {st.title}
                </Text>
                <Text style={styles.stepSub}>{st.sub}</Text>
              </View>
            </View>
          ))}

          {app.status === 'rejected' && app.rejectionReason ? (
            <View style={styles.reasonBox}>
              <Text style={styles.reasonLabel}>Motif</Text>
              <Text style={styles.reasonText}>{app.rejectionReason}</Text>
            </View>
          ) : null}

          <Text style={styles.statusHint}>{approvedHint || meta?.hint}</Text>
        </View>
      ) : null}

      {primaryLabel ? (
        <PressableClean
          style={styles.goldBtnWrap}
          onPress={goPrimary}
          pressedOpacity={0.9}
          accessibilityRole="button"
          accessibilityLabel={primaryLabel}
        >
          <LinearGradient
            colors={[LUX.goldBright, LUX.goldBright]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.goldBtn}
          >
            <Text style={styles.goldBtnTxt}>{primaryLabel}</Text>
            <InvoraIon name="arrow-forward" size={18} color={colors.buttonText} />
          </LinearGradient>
        </PressableClean>
      ) : null}
      {!app ? (
        <Text style={styles.zeroFeeNote}>
          Inscription 0 F · Création du profil gratuite · Commission uniquement sur les ventes
        </Text>
      ) : null}

      {/* ── Ce que vous débloquez ──────────────────────────── */}
      {!isPublished ? (
        <View>
          <Text style={styles.sectionKicker}>{app ? 'CE QUE VOUS DÉBLOQUEZ' : 'POURQUOI INVORA PRO'}</Text>
          <View style={styles.benefits}>
            {BENEFITS.map((b) => (
              <View key={b.title} style={styles.benefit}>
                <View style={styles.benefitIconBox}>
                  <InvoraIon name={b.icon} size={20} color={LUX.gold} />
                </View>
                <View style={styles.benefitCopy}>
                  <Text style={styles.benefitTitle}>{b.title}</Text>
                  <Text style={styles.benefitSub}>{b.sub}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = createThemedStyles(() => ({
  root: {
    flex: 1,
    backgroundColor: LUX.bg,
  },
  body: {
    paddingHorizontal: 18,
    paddingBottom: 110,
    gap: 18,
  },
  hero: {
    height: 320,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: LUX.border,
    justifyContent: 'space-between',
    backgroundColor: LUX.bg,
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14 },
  proPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: colors.scrim,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  proPillTxt: { fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 1.6, color: LUX.gold },
  heroIcon: {
    position: 'absolute',
    top: 78,
    alignSelf: 'center',
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.scrim,
    borderWidth: 1.5,
    borderColor: LUX.goldBright,
  },
  heroBottom: { padding: 20, gap: 6 },
  heroKicker: { fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 2, color: LUX.gold },
  heroTitle: { fontFamily: fonts.displaySemiBold, fontSize: 30, lineHeight: 34, letterSpacing: -0.6, color: LUX.ivory },
  heroSub: { fontFamily: fonts.sans, fontSize: 13.5, lineHeight: 19, color: colors.textSecondary },
  card: {
    borderRadius: 20,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.border,
    padding: 18,
    gap: 12,
  },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardKicker: { fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 1.8, color: LUX.gold },
  cardCount: { fontFamily: fonts.monoSemiBold, fontSize: 11, color: LUX.muted },
  progressTrack: { height: 4, borderRadius: 2, backgroundColor: colors.accentSubtle, overflow: 'hidden' },
  progressBar: { height: 4, borderRadius: 2, backgroundColor: LUX.goldBright },
  stepRow: { flexDirection: 'row', gap: 12 },
  rail: { width: 26, alignItems: 'center' },
  stepDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.textSecondary,
    borderWidth: 1,
    borderColor: colors.textSecondary,
  },
  stepDotDone: { backgroundColor: LUX.goldBright, borderColor: LUX.goldBright },
  stepDotNow: { backgroundColor: colors.accentSubtle, borderColor: LUX.goldBright, borderWidth: 2 },
  stepDotBlocked: { backgroundColor: colors.error, borderColor: colors.error },
  stepNum: { fontFamily: fonts.monoSemiBold, fontSize: 11, color: LUX.muted },
  stepNumNow: { color: LUX.gold },
  railLine: { flex: 1, width: 2, minHeight: 12, marginVertical: 3, backgroundColor: colors.textSecondary },
  railLineDone: { backgroundColor: LUX.gold },
  stepCopy: { flex: 1, paddingBottom: 12 },
  stepTitle: { fontFamily: fonts.sansSemiBold, fontSize: 14.5, color: LUX.ivory },
  stepTitleTodo: { color: LUX.muted },
  stepTitleNow: { color: LUX.gold },
  stepSub: { marginTop: 1, fontFamily: fonts.sans, fontSize: 12, color: LUX.muted },
  sectionKicker: { marginBottom: 10, marginLeft: 4, fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 1.8, color: LUX.gold },
  benefits: { gap: 10 },
  benefit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: 16,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.border,
  },
  benefitsCard: {
    borderRadius: 18,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.border,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
  },
  benefitIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors.accentSubtle,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefitCopy: {
    flex: 1,
    gap: 2,
  },
  benefitTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: LUX.ivory,
  },
  benefitSub: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    color: LUX.muted,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.accentSubtle,
  },
  goldBtnWrap: {
    borderRadius: 15,
    overflow: 'hidden',
    marginTop: 4,
  },
  goldBtn: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 20,
  },
  goldBtnTxt: {
    fontFamily: fonts.sansBold,
    fontSize: 15,
    color: colors.buttonText,
  },
  zeroFeeNote: {
    fontFamily: fonts.sans,
    fontSize: 11.5,
    color: LUX.muted,
    textAlign: 'center',
    marginTop: -4,
  },
  statusCard: {
    borderRadius: 18,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.border,
    padding: 18,
    gap: 10,
  },
  statusPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  statusPillTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
  },
  venueName: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 23,
    lineHeight: 28,
    color: LUX.ivory,
  },
  venueMeta: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: LUX.gold,
  },
  statusHint: {
    fontFamily: fonts.sans,
    fontSize: 13.5,
    lineHeight: 20,
    color: LUX.muted,
  },
  reasonBox: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.error,
    borderWidth: 1,
    borderColor: colors.error,
    gap: 4,
  },
  reasonLabel: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.error,
  },
  reasonText: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 19,
    color: LUX.ivory,
  },
}));
