/**
 * Profil établissement — identité publique du lieu, en un écran compact :
 * carte d'identité, actions rapides, état « prêt à publier » cliquable
 * (ouvre directement la bonne section de l'éditeur), activité, code et lien.
 */
import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import * as Clipboard from 'expo-clipboard';
import { LinearGradient } from 'expo-linear-gradient';
import { Image, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIon, type InvoraIonName } from '@/components/invora/IconSymbol';
import { InvoraSealQr } from '@/components/invora/InvoraSealQr';
import { LUX } from '@/components/professional/onboarding/OnboardingKit';
import { useOrganizerDashboard } from '@/hooks/useOrganizerDashboard';
import { feedback } from '@/lib/feedback';
import { resolveEventCoverUri } from '@/lib/resolve-event-cover';
import { resolveVenueMode, VENUE_MODE_HINT, VENUE_MODE_LABEL } from '@/lib/venue-mode';
import { buildVisitorDiscoveryUrl } from '@/lib/visitor-share-messages';
import { shareVenuePublic } from '@/lib/visitor-share';
import { professionalApplicationService } from '@/services/professional-application.service';
import { getVenueChecklist } from '@/services/professional-venue.service';
import type { VenueChecklist } from '@/types/professional-venue';
import { ESTABLISHMENT_TYPE_LABEL, type VenueMode } from '@/types/professional-application';
import { colors, fonts, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const BASE = '/(tabs)/compte/professionnel/etablissement';
const MODIFIER = `${BASE}/modifier`;

type CheckItem = {
  id: keyof VenueChecklist;
  label: string;
  icon: InvoraIonName;
  done: boolean;
  /** Section de l'éditeur à ouvrir (ou route directe). */
  href: string;
};

function checkItems(list: VenueChecklist | null | undefined): CheckItem[] {
  if (!list) return [];
  const edit = (section?: string) => (section ? `${MODIFIER}?section=${section}` : MODIFIER);
  return [
    { id: 'coverImage', label: 'Couverture', icon: 'image-outline', done: list.coverImage, href: edit() },
    { id: 'logo', label: 'Logo', icon: 'ellipse-outline', done: list.logo, href: edit('logo') },
    { id: 'description', label: 'Présentation', icon: 'reader-outline', done: list.description, href: edit('lieu') },
    { id: 'address', label: 'Adresse', icon: 'location-outline', done: list.address, href: edit('adresse') },
    { id: 'openingHours', label: 'Horaires', icon: 'time-outline', done: list.openingHours, href: edit('horaires') },
    { id: 'contactPhone', label: 'Contact', icon: 'call-outline', done: list.contactPhone, href: edit('contact') },
    { id: 'hasActiveOffer', label: 'Accès en vente', icon: 'ticket-outline', done: list.hasActiveOffer, href: `${BASE}/offres` },
    {
      id: 'afterPurchaseInvora',
      label: 'Après l’achat',
      icon: 'chatbox-ellipses-outline',
      done: list.afterPurchaseInvora,
      href: edit('afterPurchase'),
    },
  ];
}

export function VenueEstablishmentProfileWorkspace() {
  useTheme();
  const router = useRouter();
  const dash = useOrganizerDashboard();
  const [refreshing, setRefreshing] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [savingMode, setSavingMode] = useState<VenueMode | null>(null);

  const venue = dash.venue;
  const application = dash.application;
  const venueId = venue?.id ?? application?.venueEventId ?? null;

  const checklistQuery = useQuery({
    queryKey: ['venue-establishment-checklist', venueId],
    queryFn: () => getVenueChecklist(venueId!),
    enabled: Boolean(venueId),
    staleTime: 15_000,
  });

  useFocusEffect(
    useCallback(() => {
      if (dash.authenticated) {
        void dash.refetch();
        void checklistQuery.refetch();
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dash.authenticated]),
  );

  async function onRefresh() {
    setRefreshing(true);
    await Promise.all([dash.refetch(), checklistQuery.refetch()]);
    setRefreshing(false);
  }

  if (!dash.authenticated) {
    return (
      <EmptyState
        icon="lock-closed"
        title="Connexion requise"
        description="Connectez-vous pour gérer le profil de votre établissement."
        actionLabel="Se connecter"
        onAction={() => router.replace('/auth/enter' as never)}
      />
    );
  }
  if (dash.loading && !venue) return <LoadingState message="Chargement du profil…" />;
  if (dash.error && !venue) {
    return (
      <ErrorState
        message="Impossible de charger le profil établissement."
        onRetry={() => void dash.refetch()}
      />
    );
  }
  if (!venue) {
    return (
      <EmptyState
        icon="business"
        title="Aucun établissement"
        description="Créez d’abord votre lieu pour composer son profil public."
        actionLabel="Créer mon établissement"
        onAction={() => router.push(`${BASE}/creer` as never)}
      />
    );
  }

  const coverUri = venue.coverUrl ? resolveEventCoverUri(venue.coverUrl) : null;
  const logoUri = application?.logoUrl ? resolveEventCoverUri(application.logoUrl) : null;
  const isPublished =
    dash.snapshot.venueIsPublished || venue.status === 'published' || venue.status === 'live';
  const typeLabel = application?.establishmentType
    ? ESTABLISHMENT_TYPE_LABEL[application.establishmentType]
    : null;
  const city = application?.city?.trim() || null;
  const address = venue.locationAddress?.trim() || null;
  const lieuCode = venue.venueDiscoveryCode?.trim() || null;
  const vitrineUrl = buildVisitorDiscoveryUrl(venue.id, {
    slug: venue.slug,
    discoveryCode: venue.venueDiscoveryCode,
  });
  const mode = resolveVenueMode(application);
  const checks = checkItems(checklistQuery.data);
  const doneCount = checks.filter((c) => c.done).length;
  const pct = checks.length ? Math.round((doneCount / checks.length) * 100) : 0;
  const firstMissing = checks.find((c) => !c.done);
  const initials = venue.title
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

  async function onShare() {
    const result = await shareVenuePublic({
      eventId: venue!.id,
      title: venue!.title ?? 'Établissement',
      address: venue!.locationAddress,
      city: application?.city,
      slug: venue!.slug,
      discoveryCode: venue!.venueDiscoveryCode,
    });
    if (result === 'blocked') feedback.error('Partage bloqué : données privées détectées.');
    if (result === 'unavailable') feedback.error('Partage indisponible sur cet appareil.');
  }

  async function copy(value: string, label: string) {
    await Clipboard.setStringAsync(value);
    feedback.success(`${label} copié.`);
  }

  async function chooseMode(m: VenueMode) {
    setSavingMode(m);
    try {
      await professionalApplicationService.setVenueMode(m);
      feedback.success(`Activité : ${VENUE_MODE_LABEL[m]}.`);
      setEditMode(false);
      await dash.refetch();
    } catch (e) {
      feedback.error(e instanceof Error ? e.message : 'L’activité n’a pas pu être enregistrée.');
    } finally {
      setSavingMode(null);
    }
  }

  const quick: { icon: InvoraIonName; label: string; onPress: () => void }[] = [
    { icon: 'create-outline', label: 'Modifier', onPress: () => router.push(MODIFIER as never) },
    {
      icon: 'eye-outline',
      label: 'Vue visiteur',
      onPress: () =>
        router.push({
          pathname: '/(tabs)/explorer/etablissement/[eventId]' as never,
          params: { eventId: venue.id, title: venue.title },
        } as never),
    },
    { icon: 'share-social-outline', label: 'Partager', onPress: () => void onShare() },
    { icon: 'qr-code-outline', label: showQr ? 'Masquer QR' : 'QR code', onPress: () => setShowQr((v) => !v) },
  ];

  return (
    <ScrollView
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} tintColor={LUX.goldBright} />
      }
    >
      {/* ── Carte d'identité ─────────────────────────────── */}
      <View style={styles.idCard}>
        <View style={styles.banner}>
          {coverUri ? (
            <Image source={{ uri: coverUri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
          ) : (
            <LinearGradient
              colors={[colors.surfaceElevated, colors.surface, colors.bgSecondary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
          )}
          <LinearGradient
            colors={[colors.scrim, colors.surface]}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
          <View style={styles.pills}>
            <View style={[styles.pill, isPublished ? styles.pillLive : styles.pillDraft]}>
              <View style={[styles.dot, { backgroundColor: isPublished ? LUX.ok : colors.warning }]} />
              <Text style={styles.pillTxt}>{isPublished ? 'PUBLIÉ' : 'BROUILLON'}</Text>
            </View>
          </View>
        </View>
        <View style={styles.idRow}>
          <PressableClean
            style={styles.logo}
            onPress={() => router.push(`${MODIFIER}?section=logo` as never)}
            pressedOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel={logoUri ? 'Changer le logo' : 'Ajouter un logo'}
          >
            {logoUri ? (
              <Image source={{ uri: logoUri }} style={styles.logoImg} />
            ) : (
              <Text style={styles.mono}>{initials}</Text>
            )}
          </PressableClean>
          <View style={styles.flex}>
            <Text style={styles.name} numberOfLines={2}>
              {venue.title}
            </Text>
            <Text style={styles.meta} numberOfLines={1}>
              {[typeLabel, city].filter(Boolean).join(' · ') || 'Type et ville à préciser'}
            </Text>
            <Text style={[styles.meta, !address && styles.metaWarn]} numberOfLines={1}>
              {address ?? 'Adresse à renseigner'}
            </Text>
          </View>
        </View>
      </View>

      {/* ── Actions rapides ──────────────────────────────── */}
      <View style={styles.quickRow}>
        {quick.map((q) => (
          <PressableClean
            key={q.label}
            style={styles.quick}
            onPress={q.onPress}
            pressedOpacity={0.85}
            accessibilityRole="button"
          >
            <InvoraIon name={q.icon} size={19} color={LUX.gold} />
            <Text style={styles.quickTxt} numberOfLines={1}>
              {q.label}
            </Text>
          </PressableClean>
        ))}
      </View>

      {showQr ? (
        <View style={styles.qrCard}>
          <InvoraSealQr value={vitrineUrl} size={170} variant="scan" label="Scanner pour ouvrir la vitrine" />
        </View>
      ) : null}

      {/* ── Prêt à publier ───────────────────────────────── */}
      {checks.length > 0 ? (
        <View style={styles.card}>
          <View style={styles.cardHead}>
            <Text style={styles.kicker}>VITRINE À COMPLÉTER</Text>
            <Text style={styles.pct}>
              {doneCount}/{checks.length}
            </Text>
          </View>
          <View style={styles.track}>
            <LinearGradient
              colors={[LUX.goldBright, LUX.goldBright]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.fill, { width: `${pct}%` }]}
            />
          </View>
          {firstMissing ? (
            <PressableClean
              style={styles.nextRow}
              onPress={() => router.push(firstMissing.href as never)}
              pressedOpacity={0.88}
              accessibilityRole="button"
            >
              <InvoraIon name="sparkles" size={13} color={LUX.gold} />
              <Text style={styles.nextTxt} numberOfLines={1}>
                Prochaine étape : {firstMissing.label.toLowerCase()}
              </Text>
              <InvoraIon name="arrow-forward" size={14} color={LUX.gold} />
            </PressableClean>
          ) : (
            <Text style={styles.allDone}>Votre vitrine est complète.</Text>
          )}
          <View style={styles.grid}>
            {checks.map((c) => (
              <PressableClean
                key={c.id}
                style={[styles.cell, !c.done && styles.cellTodo]}
                onPress={() => router.push(c.href as never)}
                pressedOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel={`${c.label} : ${c.done ? 'complet' : 'à compléter'}`}
              >
                <InvoraIon
                  name={c.done ? 'checkmark-circle' : c.icon}
                  size={15}
                  color={c.done ? LUX.ok : LUX.gold}
                />
                <Text style={[styles.cellTxt, c.done && styles.cellTxtDone]} numberOfLines={1}>
                  {c.label}
                </Text>
              </PressableClean>
            ))}
          </View>
        </View>
      ) : null}

      {/* ── Activité ─────────────────────────────────────── */}
      <View style={styles.card}>
        <View style={styles.cardHead}>
          <Text style={styles.kicker}>ACTIVITÉ</Text>
          <PressableClean onPress={() => setEditMode((v) => !v)} pressedOpacity={0.8} hitSlop={8}>
            <Text style={styles.link}>{editMode ? 'Fermer' : 'Changer'}</Text>
          </PressableClean>
        </View>
        <Text style={styles.rowTitle}>
          {VENUE_MODE_LABEL[mode]}
          {!application?.venueMode ? <Text style={styles.muted}>  · à confirmer</Text> : null}
        </Text>
        <Text style={styles.muted}>{VENUE_MODE_HINT[mode]}</Text>
        {editMode || !application?.venueMode ? (
          <View style={styles.modeRow}>
            {(['visitors', 'events', 'both'] as const).map((m) => (
              <PressableClean
                key={m}
                style={[styles.modeChip, application?.venueMode === m && styles.modeChipOn]}
                onPress={() => void chooseMode(m)}
                disabled={savingMode !== null}
                pressedOpacity={0.85}
                accessibilityRole="button"
              >
                <Text
                  style={[styles.modeChipTxt, application?.venueMode === m && styles.modeChipTxtOn]}
                  numberOfLines={1}
                >
                  {savingMode === m ? '…' : VENUE_MODE_LABEL[m]}
                </Text>
              </PressableClean>
            ))}
          </View>
        ) : null}
      </View>

      {/* ── Identifiants publics ─────────────────────────── */}
      <View style={styles.card}>
        <Text style={styles.kicker}>IDENTIFIANTS PUBLICS</Text>
        <PressableClean
          style={styles.kv}
          onPress={() => (lieuCode ? void copy(lieuCode, 'Code LIEU') : undefined)}
          pressedOpacity={0.85}
          accessibilityRole="button"
        >
          <Text style={styles.kvKey}>Code LIEU</Text>
          <Text style={styles.kvVal} numberOfLines={1}>
            {lieuCode ?? 'En cours d’attribution'}
          </Text>
          {lieuCode ? <InvoraIon name="copy-outline" size={15} color={LUX.gold} /> : null}
        </PressableClean>
        <View style={styles.sep} />
        <PressableClean
          style={styles.kv}
          onPress={() => void copy(vitrineUrl, 'Lien')}
          pressedOpacity={0.85}
          accessibilityRole="button"
        >
          <Text style={styles.kvKey}>Lien vitrine</Text>
          <Text style={styles.kvVal} numberOfLines={1}>
            {vitrineUrl.replace(/^https?:\/\//i, '')}
          </Text>
          <InvoraIon name="copy-outline" size={15} color={LUX.gold} />
        </PressableClean>
        <View style={styles.sep} />
        <PressableClean
          style={styles.kv}
          onPress={() => router.push(`${BASE}/partager` as never)}
          pressedOpacity={0.85}
          accessibilityRole="button"
        >
          <Text style={styles.kvKey}>Réseaux</Text>
          <Text style={[styles.kvVal, styles.kvPlain]} numberOfLines={1}>
            Cartes sociales prêtes à publier
          </Text>
          <InvoraIon name="chevron-forward" size={15} color={LUX.gold} />
        </PressableClean>
      </View>

      <PressableClean
        style={styles.footerLink}
        onPress={() => router.push('/(tabs)/compte' as never)}
        pressedOpacity={0.8}
      >
        <InvoraIon name="person-circle-outline" size={15} color={LUX.muted} />
        <Text style={styles.footerTxt}>Compte personnel — distinct de ce lieu</Text>
      </PressableClean>
    </ScrollView>
  );
}

const styles = createThemedStyles(() => ({
  body: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 40, gap: 12 },
  flex: { flex: 1 },

  idCard: {
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  banner: { height: 92, justifyContent: 'flex-start' },
  pills: { flexDirection: 'row', justifyContent: 'flex-end', padding: 10 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  pillLive: { backgroundColor: colors.scrim, borderColor: colors.success },
  pillDraft: { backgroundColor: colors.scrim, borderColor: colors.warning },
  dot: { width: 6, height: 6, borderRadius: 3 },
  pillTxt: { fontFamily: fonts.monoSemiBold, fontSize: 9.5, letterSpacing: 1.3, color: LUX.ivory },
  idRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, paddingHorizontal: 14, paddingBottom: 14, marginTop: -30 },
  logo: {
    width: 62,
    height: 62,
    borderRadius: 18,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceElevated,
    borderWidth: 2,
    borderColor: LUX.surface,
  },
  logoImg: { width: '100%', height: '100%' },
  mono: { fontFamily: fonts.displaySemiBold, fontSize: 20, color: LUX.gold },
  name: { fontFamily: fonts.displaySemiBold, fontSize: 19, lineHeight: 23, letterSpacing: -0.3, color: LUX.ivory },
  meta: { fontFamily: fonts.sans, fontSize: 12, color: LUX.muted, marginTop: 2 },
  metaWarn: { color: colors.warning },

  quickRow: { flexDirection: 'row', gap: 8 },
  quick: {
    flex: 1,
    alignItems: 'center',
    gap: 5,
    paddingVertical: 11,
    borderRadius: 14,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.border,
  },
  quickTxt: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: LUX.ivory },
  qrCard: {
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 18,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.border,
  },

  card: {
    gap: 9,
    padding: 14,
    borderRadius: 18,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.border,
  },
  cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  kicker: { fontFamily: fonts.monoSemiBold, fontSize: 9.5, letterSpacing: 1.6, color: LUX.gold },
  pct: { fontFamily: fonts.monoSemiBold, fontSize: 11, color: LUX.gold },
  track: { height: 4, borderRadius: 2, overflow: 'hidden', backgroundColor: colors.accentSubtle },
  fill: { height: 4 },
  nextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: colors.accentSubtle,
  },
  nextTxt: { flex: 1, fontFamily: fonts.sansSemiBold, fontSize: 12.5, color: LUX.gold },
  allDone: { fontFamily: fonts.sansMedium, fontSize: 12.5, color: LUX.ok },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  cell: {
    width: '48.8%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 11,
    backgroundColor: colors.surfaceElevated,
  },
  cellTodo: { borderWidth: 1, borderStyle: 'dashed', borderColor: colors.border },
  cellTxt: { flex: 1, fontFamily: fonts.sansMedium, fontSize: 12, color: LUX.ivory },
  cellTxtDone: { color: LUX.muted },

  rowTitle: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: LUX.ivory },
  muted: { fontFamily: fonts.sans, fontSize: 12, color: LUX.muted },
  link: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: LUX.gold },
  modeRow: { flexDirection: 'row', gap: 6, marginTop: 2 },
  modeChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: LUX.border,
    backgroundColor: colors.surfaceElevated,
  },
  modeChipOn: { backgroundColor: LUX.goldBright, borderColor: LUX.goldBright },
  modeChipTxt: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: LUX.ivory },
  modeChipTxtOn: { color: LUX.onGold },

  kv: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 3 },
  kvKey: { width: 86, fontFamily: fonts.sans, fontSize: 12, color: LUX.muted },
  kvVal: { flex: 1, fontFamily: fonts.monoSemiBold, fontSize: 12.5, color: LUX.ivory },
  kvPlain: { fontFamily: fonts.sansMedium },
  sep: { height: 1, backgroundColor: colors.accentSubtle },

  footerLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 8 },
  footerTxt: { fontFamily: fonts.sans, fontSize: 12, color: LUX.muted },
}));
