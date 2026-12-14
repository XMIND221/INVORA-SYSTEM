import { useFocusEffect, useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  Text,
  View,
} from 'react-native';
import { CompteAppearanceWorkspace } from '@/components/compte/CompteAppearanceWorkspace';
import { CompteIdentiteWorkspace } from '@/components/compte/CompteIdentiteWorkspace';
import { CompteSecuriteWorkspace } from '@/components/compte/CompteSecuriteWorkspace';
import { CompteWorkspace } from '@/components/compte/CompteWorkspace';
import { MotherCardsWorkspace } from '@/components/mother-cards/MotherCardsWorkspace';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { InvoraPageHeader } from '@/components/ux/InvoraPageHeader';
import { Badge } from '@/components/ux/Badge';
import { MobileShell } from '@/components/invora/MobileShell';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { EmptyState } from '@/components/invora/States';
import { SmartWalletCard } from '@/components/wallet/SmartWalletCard';
import { BuyerPassView } from '@/components/wallet/BuyerPassView';
import { FavoriteToggleButton } from '@/components/visitor/FavoriteToggleButton';
import { VisitorShareActions } from '@/components/visitor/VisitorShareActions';
import { NotificationsWorkspace } from '@/components/visitor/NotificationsWorkspace';
import type { MockEvent } from '@/lib/invora-mock';
import { CreditWalletWorkspace } from '@/components/credits/CreditWalletWorkspace';
import { AdminPaytechCreditsDashboard } from '@/components/credits/AdminPaytechCreditsDashboard';
import { useWalletWithOfflineFallback } from '@/hooks/useWalletAccesses';
import { useGuestPasses } from '@/hooks/useGuestPasses';
import { useWalletHistory } from '@/hooks/useWalletHistory';
import { useNotifications } from '@/hooks/useNotifications';
import { useAuth } from '@/contexts/AuthContext';
import {
  VISITOR_PASS_BUCKET_LABELS,
  type VisitorPassBucket,
} from '@/lib/visitor/pass-buckets';
import { showEstablishmentSurfaces } from '@/lib/invora-v1';
import { formatAccessStatus } from '@/lib/wallet-engine';
import { formatVisitorShareDate } from '@/lib/visitor-share';
import {
  guestPassBucket,
  guestPassesNotInWallet,
  VISITOR_CLAIM_HREF,
} from '@/lib/visitor-passes';
import {
  annotateWalletTicketIndexes,
  formatWalletTicketBadge,
} from '@/lib/ticket-quantity';
import { useOwnedEventIds } from '@/hooks/useOwnedEventIds';
import {
  isVenueVisitorAccess,
  isVenueVisitorGuest,
  partitionBuyerAccesses,
} from '@/lib/venue-visitor-pass/from-wallet';
import {
  MES_ACCES_SPACE_LABELS,
  isVisitorSpaceGuestPass,
  isVisitorSpaceWalletAccess,
  type MesAccesSpace,
} from '@/lib/visitor-space-access';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

function walletAccessToPreview(access: {
  accessId: string;
  eventTitle: string;
  eventDate?: string;
  eventLocation?: string;
  universe: 'inviter' | 'vendre';
  accessTypeLabel: string;
  accessCode: string;
  eventCoverUrl?: string;
}): MockEvent {
  return {
    id: access.accessId,
    title: access.eventTitle,
    universe: access.universe,
    dateLabel: access.eventDate ?? '—',
    location: access.eventLocation ?? '—',
    category: access.accessTypeLabel,
    status: 'published',
    phase: 'preparation',
    coverUrl: access.eventCoverUrl ?? '',
    publicLink: '',
    secretCode: access.accessCode,
  };
}

export function EvenementsListScreen() {
  useTheme();
  return (
    <MobileShell showTabs scroll={false}>
      <MotherCardsWorkspace />
    </MobileShell>
  );
}

export function WalletIndexScreen() {
  useTheme();
  const router = useRouter();
  const { session } = useAuth();
  const { data: accesses, isLoading, isOffline, refetch } = useWalletWithOfflineFallback();
  const guestQuery = useGuestPasses();
  const ownedQuery = useOwnedEventIds();
  const viewerUserId = session?.user?.id;
  const ownedEventIds = useMemo(() => {
    const ids = new Set(ownedQuery.data ?? []);
    if (viewerUserId) {
      for (const access of accesses ?? []) {
        if (access.organizerId === viewerUserId && access.eventId) ids.add(access.eventId);
      }
    }
    return ids;
  }, [ownedQuery.data, accesses, viewerUserId]);
  const [space, setSpace] = useState<MesAccesSpace>('all');
  const [bucket, setBucket] = useState<VisitorPassBucket>('upcoming');

  const refetchGuests = guestQuery.refetch;
  useFocusEffect(
    useCallback(() => {
      void refetchGuests();
      if (session) void refetch();
    }, [refetchGuests, refetch, session]),
  );

  const extraGuests = useMemo(
    () => guestPassesNotInWallet(guestQuery.data ?? [], accesses ?? []),
    [guestQuery.data, accesses],
  );

  const filtered = useMemo(() => {
    const list = accesses ?? [];
    const scoped = list.filter((a) => {
      const tab = a.walletTab;
      if (bucket === 'today') return tab === 'today';
      if (bucket === 'upcoming') return tab === 'upcoming';
      if (bucket === 'used')
        return tab === 'used' || tab === 'cancelled' || a.status === 'used' || a.status === 'scanned';
      if (bucket === 'expired') return tab === 'expired' || a.status === 'expired';
      return true;
    });
    const annotated = annotateWalletTicketIndexes(scoped);
    if (space === 'all') return annotated;
    if (space === 'visitor') {
      return annotated.filter((a) => isVisitorSpaceWalletAccess(a, ownedEventIds, viewerUserId));
    }
    return annotated.filter((a) => !isVisitorSpaceWalletAccess(a, ownedEventIds, viewerUserId));
  }, [accesses, bucket, space, ownedEventIds, viewerUserId]);

  const guestRows = useMemo(() => {
    const rows = extraGuests.filter((pass) => guestPassBucket(pass) === bucket);
    if (space === 'all') return rows;
    if (space === 'visitor') {
      return rows.filter((pass) => isVisitorSpaceGuestPass(pass, ownedEventIds));
    }
    return rows.filter((pass) => !isVisitorSpaceGuestPass(pass, ownedEventIds));
  }, [extraGuests, bucket, space, ownedEventIds]);

  const showLoading = !!session && isLoading && !accesses?.length && extraGuests.length === 0;
  const isEmpty = filtered.length === 0 && guestRows.length === 0;
  const cardsTitle = 'Mes accès';
  const cardsEyebrow = 'Profil';
  const cardsSubtitle =
    space === 'all'
      ? 'Tous tes accès — visiteur et organisateur'
      : space === 'visitor'
        ? 'Billets achetés et invitations reçues'
        : 'Passes d’équipe et accès de tes événements';
  const grouped = useMemo(() => partitionBuyerAccesses(filtered), [filtered]);
  const venueEventIds = useMemo(
    () => new Set(filtered.filter(isVenueVisitorAccess).map((a) => a.eventId)),
    [filtered],
  );
  const guestVisitor = useMemo(
    () => guestRows.filter((pass) => isVenueVisitorGuest(pass, venueEventIds)),
    [guestRows, venueEventIds],
  );
  const guestInvites = useMemo(
    () => guestRows.filter((pass) => !isVenueVisitorGuest(pass, venueEventIds)),
    [guestRows, venueEventIds],
  );

  return (
    <MobileShell showTabs ambient={false} backgroundColor="#0B0E13">
      <View style={styles.walletHeader}>
        <View style={styles.walletHeaderRow}>
          <View style={styles.walletTitleBlock}>
            <Text style={styles.walletEyebrowLux}>{cardsEyebrow}</Text>
            <Text style={styles.walletTitleLux}>{cardsTitle}</Text>
            {cardsSubtitle ? <Text style={styles.walletSubLux}>{cardsSubtitle}</Text> : null}
          </View>
          <PressableClean
            style={styles.walletHistoryBtnLux}
            onPress={() => router.push('/(tabs)/wallet/history' as Href)}
            accessibilityRole="button"
            accessibilityLabel="Historique"
          >
            <InvoraIcon name="history" size={18} color="#E0C080" />
          </PressableClean>
        </View>
      </View>
      {isOffline ? (
        <Text style={styles.offlineHint}>Hors ligne — cartes enregistrées sur cet appareil.</Text>
      ) : null}
      <View style={styles.spaceRow}>
        {(Object.keys(MES_ACCES_SPACE_LABELS) as MesAccesSpace[]).map((key) => {
          const on = key === space;
          return (
            <PressableClean
              key={key}
              onPress={() => setSpace(key)}
              style={[styles.spaceChip, on && styles.spaceChipActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              accessibilityLabel={MES_ACCES_SPACE_LABELS[key]}
            >
              <Text style={[styles.spaceTxt, on && styles.spaceTxtActive]}>
                {MES_ACCES_SPACE_LABELS[key]}
              </Text>
            </PressableClean>
          );
        })}
      </View>
      <View style={styles.bucketRow}>
        {(Object.keys(VISITOR_PASS_BUCKET_LABELS) as VisitorPassBucket[]).map((key) => (
          <PressableClean
            key={key}
            onPress={() => setBucket(key)}
            style={[styles.bucketChip, bucket === key && styles.bucketChipActive]}
          >
            <Text style={[styles.bucketTxt, bucket === key && styles.bucketTxtActive]}>
              {VISITOR_PASS_BUCKET_LABELS[key]}
            </Text>
          </PressableClean>
        ))}
      </View>
      <View style={styles.listBody}>
        {showLoading ? (
          <Text style={styles.seeAll}>Chargement…</Text>
        ) : isEmpty ? (
          <EmptyState
            title="Aucune carte"
            hint={
              space === 'organizer'
                ? 'Passes staff, scanner et invitations de tes événements.'
                : 'Achète un billet, ouvre une invitation, ou bascule d’onglet.'
            }
            action={
              space === 'visitor' ? (
              <View style={styles.emptyActions}>
                {showEstablishmentSurfaces() ? (
                  <CtaButton
                    label="Explorer les lieux"
                    onPress={() => router.push('/(tabs)/explorer' as Href)}
                    variant="primary"
                  />
                ) : null}
                <CtaButton
                  label="J’ai une invitation"
                  onPress={() => router.push(VISITOR_CLAIM_HREF as Href)}
                  variant="secondary"
                />
                {!session ? (
                  <CtaButton
                    label="J’ai un compte"
                    variant="secondary"
                    onPress={() => router.push('/auth/enter' as Href)}
                  />
                ) : null}
              </View>
              ) : undefined
            }
          />
        ) : (
          <>
          {grouped.visitor.length > 0 || guestVisitor.length > 0 ? (
            <Text style={styles.walletGroupTitle}>
              {space === 'visitor' ? 'Billets' : 'Accès visiteur'}
            </Text>
          ) : null}
          {grouped.visitor.map((access) => (
            <SmartWalletCard
              key={access.accessId}
              access={access}
              variant="compact"
              onPress={() => router.push(`/(tabs)/wallet/${access.accessId}` as Href)}
            />
          ))}
          {guestVisitor.map((pass) => (
            <PressableClean
              key={pass.passId}
              style={styles.listCard}
              onPress={() =>
                router.push(
                  `/public/pass?code=${encodeURIComponent(pass.reference)}` as Href,
                )
              }
            >
              <BuyerPassView guest={pass} venueEventIds={venueEventIds} size="sm" />
            </PressableClean>
          ))}
          {grouped.invitations.length > 0 || guestInvites.length > 0 ? (
            <Text style={styles.walletGroupTitle}>
              {space === 'visitor' ? 'Invitations reçues' : 'Accès d’équipe'}
            </Text>
          ) : null}
          {grouped.invitations.map((access) => (
            <SmartWalletCard
              key={access.accessId}
              access={access}
              variant="compact"
              onPress={() => router.push(`/(tabs)/wallet/${access.accessId}` as Href)}
            />
          ))}
          {guestInvites.map((pass) => (
            <PressableClean
              key={pass.passId}
              style={styles.listCard}
              onPress={() =>
                router.push(
                  `/public/pass?code=${encodeURIComponent(pass.reference)}` as Href,
                )
              }
              accessibilityRole="button"
              accessibilityLabel={pass.event.title}
            >
              <BuyerPassView guest={pass} venueEventIds={venueEventIds} size="sm" />
            </PressableClean>
          ))}
          </>
        )}
      </View>
    </MobileShell>
  );
}

export function WalletDetailScreen() {
  useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: accesses, isLoading, isOffline } = useWalletWithOfflineFallback();
  const annotated = useMemo(
    () => annotateWalletTicketIndexes(accesses ?? []),
    [accesses],
  );
  const access = annotated.find((a) => a.accessId === id);
  const sibling = access
    ? formatWalletTicketBadge(access.ticketIndex, access.ticketCount)
    : null;

  if (isLoading) {
    return (
      <MobileShell header={<ScreenHeader back="/(tabs)/wallet" eyebrow="Wallet" title="Mon pass" />}>
        <Text style={styles.seeAll}>Chargement…</Text>
      </MobileShell>
    );
  }

  if (!access) {
    return (
      <MobileShell header={<ScreenHeader back="/(tabs)/wallet" eyebrow="Wallet" title="Mon pass" />}>
        <EmptyState title="Accès introuvable" hint="Ce pass n'est plus disponible." />
      </MobileShell>
    );
  }

  const statusTone =
    access.status === 'used' || access.status === 'scanned'
      ? 'neutral'
      : access.status === 'expired'
        ? 'error'
        : 'success';
  const statusLabel =
    access.status === 'used' || access.status === 'scanned'
      ? 'Utilisé'
      : access.status === 'expired'
        ? 'Expiré'
        : 'Valide';

  const venue = isVenueVisitorAccess(access);

  return (
    <MobileShell
      header={
        <ScreenHeader
          back="/(tabs)/wallet"
          eyebrow="Mes accès"
          title={venue ? 'Accès visiteur' : 'Invitation'}
        />
      }
    >
      {isOffline ? (
        <Text style={styles.offlineHint}>Hors ligne — QR enregistré sur cet appareil.</Text>
      ) : null}
      <View style={styles.sectionPad}>
        <View style={styles.walletCardTop}>
          <Badge label={venue ? 'Accès visiteur' : access.accessTypeLabel} tone="neutral" />
          <View style={styles.walletCardTopRight}>
            {sibling ? <Badge label={sibling} tone="accent" /> : null}
            <Badge label={statusLabel} tone={statusTone} />
            {access.eventId ? (
              <FavoriteToggleButton eventId={access.eventId} title={access.eventTitle} />
            ) : null}
          </View>
        </View>
        <SmartWalletCard access={access} variant="full" />
        {venue ? (
          <Text style={styles.shareHint}>Touchez le ticket pour révéler le QR au verso.</Text>
        ) : null}
        <SurfaceCard flat style={styles.accessRow}>
          <Text style={styles.accessLabel}>Type d'accès</Text>
          <Text style={styles.accessValue}>{access.accessTypeLabel}</Text>
        </SurfaceCard>
        {access.eventId ? (
          <View style={styles.shareBlock}>
            <VisitorShareActions
              mode="event"
              event={{
                eventId: access.eventId,
                title: access.eventTitle,
                location: access.eventLocation ?? null,
                dateLabel: formatVisitorShareDate(access.eventDate),
                startsAt: access.eventDate,
              }}
              showComeWithMe
              forbiddenSecrets={[
                access.accessCode,
                access.qrCode,
                access.secureLink,
                access.publicToken,
              ]}
            />
            <Text style={styles.shareHint}>
              Partage l’événement public uniquement — jamais votre billet ni votre QR.
            </Text>
          </View>
        ) : null}
      </View>
    </MobileShell>
  );
}

export function WalletHistoryScreen() {
  useTheme();
  const { data: history, isLoading } = useWalletHistory();

  return (
    <MobileShell header={<ScreenHeader back="/(tabs)/wallet" eyebrow="Wallet" title="Historique" />}>
      <View style={styles.historyList}>
        {isLoading ? (
          <Text style={styles.seeAll}>Chargement…</Text>
        ) : (history?.length ?? 0) === 0 ? (
          <EmptyState title="Aucun historique" hint="Vos accès utilisés apparaîtront ici." />
        ) : (
          history!.map((item) => {
            const statusTone =
              item.status === 'used' || item.status === 'scanned'
                ? 'success'
                : item.status === 'expired' || item.status === 'cancelled'
                  ? 'error'
                  : 'neutral';
            return (
              <SurfaceCard key={item.id} elevated>
                <View style={styles.historyRow}>
                  <View style={styles.historyText}>
                    <Text style={styles.historyTitle}>{item.eventTitle}</Text>
                    <Text style={styles.historyDate}>
                      {new Date(item.at).toLocaleDateString('fr-FR', {
                        weekday: 'short',
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </Text>
                  </View>
                  <Badge label={formatAccessStatus(item.status)} tone={statusTone} />
                </View>
              </SurfaceCard>
            );
          })
        )}
      </View>
    </MobileShell>
  );
}

export function CompteIndexScreen() {
  useTheme();
  return (
    <MobileShell showTabs scroll={false}>
      <CompteWorkspace />
    </MobileShell>
  );
}

export function CompteCreditsScreen() {
  useTheme();
  return (
    <MobileShell
      header={<ScreenHeader back="/(tabs)/compte" title="Crédits" />}
      scroll={false}
    >
      <CreditWalletWorkspace />
    </MobileShell>
  );
}

export function CompteAdminPaiementsScreen() {
  useTheme();
  return (
    <MobileShell
      header={<ScreenHeader back="/(tabs)/compte" eyebrow="Admin" title="Paiements crédits" />}
    >
      <AdminPaytechCreditsDashboard />
    </MobileShell>
  );
}

export function CompteIdentiteScreen() {
  useTheme();
  return (
    <MobileShell
      header={<ScreenHeader back="/(tabs)/compte" eyebrow="Compte" title="Identité INVORA" />}
    >
      <CompteIdentiteWorkspace />
    </MobileShell>
  );
}

export function CompteNotificationsScreen() {
  useTheme();
  const { unreadCount, markAllAsRead } = useNotifications();

  return (
    <MobileShell
      header={
        <ScreenHeader
          back="/(tabs)/compte"
          eyebrow="Compte"
          title="Notifications"
          right={
            unreadCount > 0 ? (
              <PressableClean
                onPress={() => markAllAsRead()}
                pressedOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="Marquer toutes les notifications comme lues"
              >
                <Text style={styles.markRead}>Tout lire</Text>
              </PressableClean>
            ) : null
          }
        />
      }
      scroll={false}
    >
      <NotificationsWorkspace />
    </MobileShell>
  );
}

export function ComptePreferencesScreen() {
  useTheme();
  return (
    <MobileShell
      header={<ScreenHeader back="/(tabs)/compte" eyebrow="Compte" title="Apparence" />}
    >
      <CompteAppearanceWorkspace />
    </MobileShell>
  );
}

export function CompteSecuriteScreen() {
  useTheme();
  return (
    <MobileShell header={<ScreenHeader back="/(tabs)/compte" eyebrow="Compte" title="Sécurité" />}>
      <CompteSecuriteWorkspace />
    </MobileShell>
  );
}

const styles = createThemedStyles(() => ({
  accueilHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: 24,
  },
  accueilGreet: { flex: 1, minWidth: 0 },
  greetSub: { fontSize: 12, color: colors.mutedForeground },
  greetName: {
    fontFamily: fonts.serifItalic,
    fontSize: 24,
    color: colors.foreground,
    fontStyle: 'italic',
  },
  offlineHint: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
  },
  walletHeader: {
    paddingHorizontal: spacing.lg,
    paddingTop: 24,
  },
  walletTitleBlock: { flex: 1, minWidth: 0 },
  walletEyebrow: { marginBottom: 2 },
  bellBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.gold,
  },
  sectionPad: { paddingHorizontal: spacing.lg, paddingTop: 24 },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 16 },
  cardsSection: { paddingTop: 24 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingHorizontal: spacing.lg,
  },
  sectionTitle: {
    fontFamily: fonts.serifItalic,
    fontSize: 20,
    color: colors.foreground,
    fontStyle: 'italic',
  },
  seeAll: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  cardsScroll: { paddingHorizontal: spacing.lg, paddingTop: 12, gap: 12 },
  cardSlide: { width: 300 },
  ctaGrid: { flexDirection: 'row', gap: 12 },
  listHeader: { paddingHorizontal: spacing.lg, paddingTop: 24 },
  listScroll: { flex: 1 },
  listTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pageTitle: {
    fontFamily: fonts.serif,
    fontSize: 30,
    color: colors.foreground,
  },
  searchBar: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 48,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    paddingHorizontal: 16,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.foreground },
  filters: { marginTop: 12 },
  filterChip: {
    marginRight: 8,
    height: 36,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterChipActive: {
    borderColor: colors.foreground,
    backgroundColor: colors.foreground,
  },
  filterText: { fontSize: 13, color: colors.mutedForeground },
  filterTextActive: { color: colors.background },
  listBody: { paddingHorizontal: spacing.lg, paddingTop: 20, paddingBottom: 24, gap: 16 },
  walletGroupTitle: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.textMuted,
    marginTop: 8,
    marginBottom: 4,
  },
  emptyActions: { gap: 10, width: '100%' },
  listCard: { marginBottom: 4 },
  bucketRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: spacing.lg,
    paddingTop: 8,
    paddingBottom: 4,
  },
  spaceRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: spacing.lg,
    paddingTop: 12,
  },
  spaceChip: {
    flex: 1,
    minHeight: 44,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(197,163,106,0.20)',
    backgroundColor: '#15191F',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  spaceChipActive: {
    borderColor: '#E0C080',
    backgroundColor: 'rgba(197,163,106,0.16)',
  },
  spaceTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: '#9A968E',
    textAlign: 'center',
  },
  spaceTxtActive: {
    color: '#E0C080',
  },
  bucketChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    minHeight: 34,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(197,163,106,0.20)',
    backgroundColor: '#15191F',
    justifyContent: 'center',
  },
  bucketChipActive: {
    borderColor: '#E0C080',
    backgroundColor: '#E0C080',
  },
  bucketTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: 'rgba(246,243,236,0.82)',
  },
  bucketTxtActive: {
    fontFamily: fonts.sansSemiBold,
    color: '#0B0E13',
  },
  walletHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  walletEyebrowLux: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: '#C5A36A',
    marginBottom: 4,
  },
  walletTitleLux: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 28,
    lineHeight: 33,
    color: '#F6F3EC',
  },
  walletSubLux: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: '#9A968E',
    marginTop: 4,
  },
  walletHistoryBtnLux: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#15191F',
    borderWidth: 1,
    borderColor: 'rgba(197,163,106,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  walletCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  walletCardTopRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  walletQr: {
    alignSelf: 'center',
    marginTop: 12,
  },
  accessRow: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  accessLabel: { fontSize: 12, fontFamily: fonts.sans, color: colors.textMuted },
  accessValue: { fontSize: 12, fontFamily: fonts.sansSemiBold, color: colors.textPrimary },
  shareBlock: { marginTop: spacing.md, gap: spacing.sm },
  shareHint: {
    fontSize: 12,
    fontFamily: fonts.sans,
    color: colors.textMuted,
    lineHeight: 16,
  },
  historyList: { paddingHorizontal: spacing.screenGutter, paddingTop: 16, gap: 8 },
  historyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  historyText: { flex: 1, minWidth: 0 },
  historyTitle: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
  historyDate: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: fonts.serifItalic,
    fontSize: 20,
    color: '#1A1028',
    fontStyle: 'italic',
  },
  profileText: { flex: 1, minWidth: 0 },
  profileName: {
    fontFamily: fonts.serifItalic,
    fontSize: 24,
    color: colors.foreground,
    fontStyle: 'italic',
  },
  profileEmail: { fontSize: 12, color: colors.mutedForeground },
  profileStats: {
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  menuList: { paddingHorizontal: spacing.lg, paddingTop: 20, gap: 8 },
  markRead: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  notifList: { paddingHorizontal: spacing.lg, paddingTop: 16, gap: 8 },
  notifRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  unreadDot: {
    marginTop: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.gold,
  },
  unreadSpacer: { width: 8 },
  notifText: { flex: 1, minWidth: 0 },
  notifTitle: { fontSize: 14, fontWeight: '600', color: colors.foreground },
  notifTime: { fontSize: 11, color: colors.mutedForeground, marginTop: 2 },
}));
