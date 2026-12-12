import { useRouter, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { Image, RefreshControl, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { InvoraFineScrollView } from '@/components/ux/InvoraFineScrollView';
import { InvoraPageHeader } from '@/components/ux/InvoraPageHeader';
import { SegmentedControl } from '@/components/ux/SegmentedControl';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { useAuth } from '@/contexts/AuthContext';
import { useInvoraExperience } from '@/contexts/InvoraExperienceContext';
import { useRole } from '@/contexts/RoleContext';
import { useInvoraCredits } from '@/hooks/useInvoraCredits';
import { useMessageWallet } from '@/components/broadcast/MessageWalletWorkspace';
import { useNotifications } from '@/hooks/useNotifications';
import { useOrganizerDashboard } from '@/hooks/useOrganizerDashboard';
import { useOrganizerEvents } from '@/hooks/useOrganizerEvents';
import { useTheme } from '@/hooks/useTheme';
import { useUniversalProfile } from '@/hooks/useUniversalProfile';
import { feedback } from '@/lib/feedback';
import { isVendreUiEnabled } from '@/lib/invora-v1';
import { formatCredits } from '@/lib/invora-credits';
import type { InvoraExperienceId } from '@/lib/preferred-invora-space';
import { resolveEventCoverUri } from '@/lib/resolve-event-cover';
import { themePreferenceLabel } from '@/lib/theme-scheme';
import { venueDiscoveryHandle } from '@/lib/venue-discovery-key';
import { ESTABLISHMENT_TYPE_LABEL } from '@/types/professional-application';
import { signOut } from '@/services/auth.service';
import { colors, fonts, gradients, radius, spacing, createThemedStyles } from '@/constants/theme';

function displayInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ''}${parts[1]![0] ?? ''}`.toUpperCase();
}

function Row({
  icon,
  title,
  meta,
  badge,
  onPress,
}: {
  icon: InvoraIconName;
  title: string;
  meta?: string;
  badge?: number;
  onPress: () => void;
}) {
  return (
    <PressableClean
      style={styles.row}
      onPress={onPress}
      pressedOpacity={0.92}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      <InvoraIcon name={icon} size={18} color={colors.accent} />
      <Text style={styles.rowTitle}>{title}</Text>
      {typeof badge === 'number' && badge > 0 ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge > 99 ? '99+' : badge}</Text>
        </View>
      ) : meta ? (
        <Text style={styles.rowMeta} numberOfLines={1}>
          {meta}
        </Text>
      ) : null}
      <InvoraIcon name="chevron-forward" size={14} color={colors.textMuted} />
    </PressableClean>
  );
}

/** Profil — identité, espace, liste courte. */
export function CompteWorkspace() {
  const router = useRouter();
  const { preference } = useTheme();
  const { user, profile } = useAuth();
  const { experience, setExperience, isVisitor } = useInvoraExperience();
  const { permissionsPayload } = useRole();
  const isAdmin = permissionsPayload?.availableRoles?.includes('admin') ?? false;
  const { profile: identity, refetch: refetchIdentity } = useUniversalProfile(user?.id, {
    fullName: profile?.full_name,
    email: profile?.email ?? user?.email,
  });
  const { data: events, refetch: refetchEvents, isRefetching } = useOrganizerEvents();
  const { balance: credits, isLoading: creditsLoading, refetch: refetchCredits } = useInvoraCredits();
  const messageWallet = useMessageWallet();
  const { unreadCount } = useNotifications();
  const dash = useOrganizerDashboard();
  const [signingOut, setSigningOut] = useState(false);
  const [tab, setTab] = useState<'compte' | 'professionnels'>('compte');

  const displayName =
    identity?.publicName ??
    identity?.fullName ??
    profile?.full_name ??
    user?.user_metadata?.full_name ??
    user?.email?.split('@')[0] ??
    'Compte';
  const email = profile?.email ?? user?.email ?? '';
  const avatarUrl = identity?.publicAvatar ?? identity?.avatarUrl ?? profile?.avatar_url ?? null;
  const publishedCards = useMemo(
    () => (events ?? []).filter((e) => e.status !== 'draft').length,
    [events],
  );

  function open(route: string) {
    router.push(route as Href);
  }

  function onRefresh() {
    void refetchIdentity();
    void refetchEvents();
    refetchCredits();
    void dash.refetch();
  }

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await signOut();
      router.replace('/' as never);
    } catch (error) {
      feedback.error(error instanceof Error ? error.message : 'Déconnexion impossible');
    } finally {
      setSigningOut(false);
    }
  }

  async function openEtablissement() {
    await setExperience('organisateur', { navigate: false });
    open('/(tabs)/compte/professionnel');
  }

  const venueApp = dash.application;
  const venue = dash.venue;
  const venueName =
    venue?.title?.trim() ||
    venueApp?.establishmentPublicName?.trim() ||
    venueApp?.establishmentName?.trim() ||
    'Établissement';
  const venueType = venueApp
    ? ESTABLISHMENT_TYPE_LABEL[venueApp.establishmentType] ?? venueApp.establishmentType
    : null;
  const venueStatus =
    venueApp?.status === 'approved'
      ? venue?.status === 'published' || venue?.status === 'live'
        ? 'Publié'
        : 'Dossier validé'
      : venueApp?.status === 'pending'
        ? 'Vérification'
        : venueApp?.status === 'rejected'
          ? 'À corriger'
          : venueApp
            ? 'Suspendu'
            : 'Créer mon lieu';
  const venueCover = resolveEventCoverUri(venue?.coverUrl);
  const venueHandle = venue?.id
    ? venueDiscoveryHandle({
        eventId: venue.id,
        slug: venue.slug,
        discoveryCode: venue.venueDiscoveryCode,
      })
    : null;

  async function setSpace(next: InvoraExperienceId) {
    if (next === experience) return;
    await setExperience(next, { navigate: false });
  }

  return (
    <InvoraFineScrollView
      style={styles.scroll}
      contentContainerStyle={styles.body}
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={onRefresh} />}
    >
      <InvoraPageHeader
        size="page"
        eyebrow="Compte"
        monoEyebrow
        title="Profil"
        subtitle={
          tab === 'professionnels'
            ? 'Établissement et parrainage'
            : 'Identité, espace et accès'
        }
      />
      <SegmentedControl
        options={[
          { value: 'compte', label: 'Compte' },
          { value: 'professionnels', label: 'Professionnels' },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === 'professionnels' ? (
        <>
          <View>
            <Text style={styles.proTitle}>Espace professionnels</Text>
            <Text style={styles.proHint}>
              Votre lieu public (établissement) et le parrainage gagnant. Le reste du compte reste dans l’onglet Compte.
            </Text>
          </View>
          <PressableClean
            style={styles.venueBlock}
            onPress={() => void openEtablissement()}
            pressedOpacity={0.94}
            accessibilityRole="button"
            accessibilityLabel={`Établissement, ${venueName}, ${venueStatus}`}
          >
            {venueCover ? (
              <Image source={{ uri: venueCover }} style={styles.venueCover} />
            ) : (
              <View style={styles.venueCoverFallback}>
                <InvoraIcon name="business" size={22} color={colors.accent} />
              </View>
            )}
            <View style={styles.venueCopy}>
              <Text style={styles.venueKicker}>Établissement</Text>
              <Text style={styles.venueName} numberOfLines={1}>
                {venueName}
              </Text>
              <Text style={styles.venueMeta} numberOfLines={1}>
                {[venueType, venueHandle, venueStatus].filter(Boolean).join(' · ')}
              </Text>
            </View>
            <Text style={styles.venueCta}>{venueApp ? 'Ouvrir' : 'Commencer'}</Text>
          </PressableClean>
          <PressableClean
            style={styles.referralBlock}
            onPress={() => open('/(tabs)/compte/parrainage')}
            pressedOpacity={0.94}
            accessibilityRole="button"
            accessibilityLabel="Parrainage Gagnant"
          >
            <View style={styles.venueCoverFallback}>
              <InvoraIcon name="megaphone" size={22} color={colors.accent} />
            </View>
            <View style={styles.venueCopy}>
              <Text style={styles.venueKicker}>Parrainage</Text>
              <Text style={styles.venueName} numberOfLines={1}>
                Parrainage Gagnant
              </Text>
              <Text style={styles.venueMeta} numberOfLines={1}>
                Code officiel · commissions
              </Text>
            </View>
            <Text style={styles.venueCta}>Ouvrir</Text>
          </PressableClean>
        </>
      ) : (
        <>
      <PressableClean
        style={styles.identity}
        onPress={() => open('/(tabs)/compte/identite')}
        pressedOpacity={0.94}
      >
        {avatarUrl ? (
          <Image source={{ uri: avatarUrl }} style={styles.avatarImg} />
        ) : (
          <LinearGradient colors={[...gradients.gold]} style={styles.avatar}>
            <Text style={styles.avatarText}>{displayInitials(displayName)}</Text>
          </LinearGradient>
        )}
        <View style={styles.identityCopy}>
          <Text style={styles.name} numberOfLines={1}>
            {displayName}
          </Text>
          <Text style={styles.email} numberOfLines={1}>
            {email || '—'}
          </Text>
        </View>
        <InvoraIcon name="chevron-forward" size={14} color={colors.textMuted} />
      </PressableClean>

      {isVisitor ? null : (
        <PressableClean
          style={styles.creditsStrip}
          onPress={() => open('/(tabs)/compte/credits')}
          pressedOpacity={0.92}
          accessibilityRole="button"
          accessibilityLabel="Ouvrir les crédits"
        >
          <View>
            <Text style={styles.creditsStripLabel}>Crédits</Text>
            <Text style={styles.creditsStripValue}>
              {creditsLoading
                ? '…'
                : `${formatCredits(credits.remaining)} disponibles`}
            </Text>
          </View>
          <Text style={styles.creditsStripCta}>Recharger</Text>
        </PressableClean>
      )}

      {isVisitor ? null : (
        <PressableClean
          style={styles.creditsStrip}
          onPress={() => open('/(tabs)/compte/messages')}
          pressedOpacity={0.92}
          accessibilityRole="button"
          accessibilityLabel="Ouvrir les messages WhatsApp"
        >
          <View>
            <Text style={styles.creditsStripLabel}>Messages WhatsApp</Text>
            <Text style={styles.creditsStripValue}>
              {messageWallet.isLoading
                ? '…'
                : messageWallet.data
                  ? `${messageWallet.data.balance.toLocaleString('fr-FR')} restants`
                  : '—'}
            </Text>
          </View>
          <Text style={styles.creditsStripCta}>Recharger</Text>
        </PressableClean>
      )}

      <View style={styles.space}>
          <PressableClean
            style={[styles.spaceBtn, experience === 'organisateur' && styles.spaceBtnOn]}
            onPress={() => void setSpace('organisateur')}
            pressedOpacity={0.9}
            accessibilityRole="button"
            accessibilityState={{ selected: experience === 'organisateur' }}
          >
            <Text style={[styles.spaceLabel, experience === 'organisateur' && styles.spaceLabelOn]}>
              Organisateur
            </Text>
          </PressableClean>
          <PressableClean
            style={[styles.spaceBtn, experience === 'visiteur' && styles.spaceBtnOn]}
            onPress={() => void setSpace('visiteur')}
            pressedOpacity={0.9}
            accessibilityRole="button"
            accessibilityState={{ selected: experience === 'visiteur' }}
          >
            <Text style={[styles.spaceLabel, experience === 'visiteur' && styles.spaceLabelOn]}>
              Visiteur
            </Text>
          </PressableClean>
        </View>

      <PressableClean
        style={styles.referralBlock}
        onPress={() => open('/(tabs)/compte/agenda')}
        pressedOpacity={0.94}
        accessibilityRole="button"
        accessibilityLabel="Agenda"
      >
        <View style={styles.venueCoverFallback}>
          <InvoraIcon name="calendar" size={22} color={colors.accent} />
        </View>
        <View style={styles.venueCopy}>
          <Text style={styles.venueKicker}>Agenda</Text>
          <Text style={styles.venueName} numberOfLines={1}>
            Mon agenda
          </Text>
          <Text style={styles.venueMeta} numberOfLines={1}>
            Dates · rappels · événements
          </Text>
        </View>
        <Text style={styles.venueCta}>Ouvrir</Text>
      </PressableClean>

      <View style={styles.list}>
        <Row
          icon="acces"
          title="Mes accès"
          meta="Visiteur · Organisateur"
          onPress={() => open('/(tabs)/wallet')}
        />
        <Row
          icon="notifications"
          title="Notifications"
          badge={unreadCount}
          onPress={() => open('/(tabs)/compte/notifications')}
        />
        <Row
          icon="color-palette"
          title="Apparence"
          meta={themePreferenceLabel(preference)}
          onPress={() => open('/(tabs)/compte/preferences')}
        />
        <Row icon="shield" title="Sécurité" onPress={() => open('/(tabs)/compte/securite')} />
        <Row
          icon="chatbubble"
          title="Support"
          meta="Assistance"
          onPress={() => open('/(tabs)/compte/support')}
        />
        <Row icon="heart" title="Favoris" onPress={() => open('/(tabs)/compte/favoris')} />
        {isVisitor ? null : (
          <Row
            icon="mother-cards"
            title="Mes événements"
            meta={`${publishedCards}`}
            onPress={() => open('/(tabs)/evenements')}
          />
        )}
      </View>

      {(!isVisitor && isVendreUiEnabled()) || isAdmin ? (
      <View style={styles.list}>
        {!isVisitor && isVendreUiEnabled() ? (
          <Row icon="wallet" title="Finance" onPress={() => open('/(tabs)/finance')} />
        ) : null}
        {isAdmin ? (
          <Row
            icon="stats"
            title="Administration"
            meta="Super admin"
            onPress={() => open('/(tabs)/compte/super-admin')}
          />
        ) : null}
        {isAdmin ? (
          <Row
            icon="stats"
            title="Paiements crédits"
            onPress={() => open('/(tabs)/compte/admin-paiements')}
          />
        ) : null}
      </View>
      ) : null}

      <View style={styles.legalRow}>
        <PressableClean onPress={() => open('/legal/privacy')} pressedOpacity={0.8}>
          <Text style={styles.legal}>Confidentialité</Text>
        </PressableClean>
        <Text style={styles.legal}>·</Text>
        <PressableClean onPress={() => open('/legal/terms')} pressedOpacity={0.8}>
          <Text style={styles.legal}>Accord</Text>
        </PressableClean>
      </View>

      <PressableClean
        style={[styles.signOut, signingOut && styles.signOutDisabled]}
        onPress={() => void handleSignOut()}
        pressedOpacity={0.9}
        disabled={signingOut}
      >
        <Text style={styles.signOutLabel}>{signingOut ? 'Déconnexion…' : 'Se déconnecter'}</Text>
      </PressableClean>
        </>
      )}
    </InvoraFineScrollView>
  );
}

const styles = createThemedStyles(() => ({
  scroll: { flex: 1 },
  body: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: 120,
    gap: spacing.md,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImg: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  avatarText: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 20,
    color: '#1C1410',
  },
  identityCopy: { flex: 1, minWidth: 0, gap: 2 },
  name: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 22,
    lineHeight: 26,
    letterSpacing: -0.3,
    color: colors.textPrimary,
  },
  email: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textSecondary,
  },
  creditsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceElevated,
  },
  creditsStripLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  creditsStripValue: {
    marginTop: 2,
    fontFamily: fonts.displaySemiBold,
    fontSize: 18,
    letterSpacing: -0.3,
    color: colors.textPrimary,
  },
  creditsStripCta: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.accentText,
  },
  space: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceInteractive,
    borderWidth: 1,
    borderColor: colors.border,
  },
  spaceBtn: {
    flex: 1,
    height: 40,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spaceBtnOn: {
    backgroundColor: colors.button,
  },
  spaceLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.textMuted,
  },
  spaceLabelOn: {
    color: colors.buttonText,
  },
  proTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 22,
    letterSpacing: -0.3,
    color: colors.textPrimary,
  },
  proHint: {
    marginTop: 4,
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  list: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    minHeight: 48,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowTitle: {
    flex: 1,
    fontFamily: fonts.sansMedium,
    fontSize: 15,
    color: colors.textPrimary,
  },
  rowMeta: {
    maxWidth: 88,
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'right',
  },
  badge: {
    minWidth: 22,
    height: 22,
    paddingHorizontal: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    color: colors.accentText,
  },
  legalRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  legal: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
  },
  signOut: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  signOutDisabled: { opacity: 0.6 },
  signOutLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    color: colors.error,
  },
  venueBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceElevated,
    minHeight: 88,
  },
  venueCover: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
  },
  venueCoverFallback: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceInteractive,
    alignItems: 'center',
    justifyContent: 'center',
  },
  venueCopy: { flex: 1, minWidth: 0, gap: 2 },
  venueKicker: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  venueName: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 18,
    letterSpacing: -0.3,
    color: colors.textPrimary,
  },
  venueMeta: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textMuted,
  },
  venueCta: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.accentText,
  },
  referralBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceElevated,
    minHeight: 88,
  },
}));
