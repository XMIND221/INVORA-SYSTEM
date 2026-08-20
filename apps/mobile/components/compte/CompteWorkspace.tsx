import { useRouter, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { Image, RefreshControl, ScrollView, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { TourTarget } from '@/lib/guided-tour-targets';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { useAuth } from '@/contexts/AuthContext';
import { useInvoraExperience } from '@/contexts/InvoraExperienceContext';
import { useRole } from '@/contexts/RoleContext';
import { useInvoraCredits } from '@/hooks/useInvoraCredits';
import { useNotifications } from '@/hooks/useNotifications';
import { useOrganizerEvents } from '@/hooks/useOrganizerEvents';
import { useTheme } from '@/hooks/useTheme';
import { useUniversalProfile } from '@/hooks/useUniversalProfile';
import { feedback } from '@/lib/feedback';
import { isVendreUiEnabled } from '@/lib/invora-v1';
import { formatCredits } from '@/lib/invora-credits';
import type { InvoraExperienceId } from '@/lib/preferred-invora-space';
import { themePreferenceLabel } from '@/lib/theme-scheme';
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
  const { unreadCount } = useNotifications();
  const [signingOut, setSigningOut] = useState(false);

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

  async function setSpace(next: InvoraExperienceId) {
    if (next === experience) return;
    await setExperience(next, { navigate: false });
  }

  return (
    <ScrollView
      style={styles.scroll}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.body}
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={onRefresh} />}
    >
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

      <TourTarget id="space-switch">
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
      </TourTarget>

      <View style={styles.list}>
        {isVisitor ? null : (
          <Row
            icon="sparkles"
            title="Crédits"
            meta={creditsLoading ? undefined : formatCredits(credits.remaining)}
            onPress={() => open('/(tabs)/compte/credits')}
          />
        )}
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
        <Row icon="heart" title="Favoris" onPress={() => open('/(tabs)/compte/favoris')} />
        <Row icon="calendar" title="Agenda" onPress={() => open('/(tabs)/compte/agenda')} />
        {isVisitor ? null : (
          <Row
            icon="mother-cards"
            title="Mother Cards"
            meta={`${publishedCards}`}
            onPress={() => open('/(tabs)/evenements')}
          />
        )}
        {isVisitor ? null : (
          <Row
            icon="id-card"
            title="Établissement"
            onPress={() => open('/(tabs)/compte/professionnel')}
          />
        )}
        {!isVisitor && isVendreUiEnabled() ? (
          <Row icon="wallet" title="Finance" onPress={() => open('/(tabs)/finance')} />
        ) : null}
        {isAdmin ? (
          <Row
            icon="stats"
            title="Paiements crédits"
            onPress={() => open('/(tabs)/compte/admin-paiements')}
          />
        ) : null}
      </View>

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
    </ScrollView>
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
    backgroundColor: colors.accent,
  },
  spaceLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.textMuted,
  },
  spaceLabelOn: {
    color: colors.textOnAccent,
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
}));
