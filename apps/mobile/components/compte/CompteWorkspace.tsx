import { useRouter, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { Image, RefreshControl, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { InvoraFineScrollView } from '@/components/ux/InvoraFineScrollView';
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
import { INVORA_V1, isVendreUiEnabled, showEstablishmentSurfaces, VENUE_VISITOR_LATER } from '@/lib/invora-v1';
import { formatCredits } from '@/lib/invora-credits';
import type { InvoraExperienceId } from '@/lib/preferred-invora-space';
import { resolveEventCoverUri } from '@/lib/resolve-event-cover';
import { ESTABLISHMENT_TYPE_LABEL } from '@/types/professional-application';
import { signOut } from '@/services/auth.service';
import { colors, fonts, gradients, radius, spacing, createThemedStyles } from '@/constants/theme';
import { BUTTON_PALETTES, useButtonPaletteId, type ButtonPalette } from '@/lib/invora-button-palettes';
import { CardBrandWatermark } from '@/components/ux/CardBrandWatermark';

/** Couleurs des boutons : choix de l'organisateur (Apparence) ; l'espace visiteur garde ses couleurs. */
function useCompteButtons(): ButtonPalette {
  const { isDark } = useTheme();
  const id = useButtonPaletteId();
  if (!isDark) return BUTTON_PALETTES[id];
  return {
    label: 'Visiteur',
    modeOn: colors.gold,
    modeOnText: '#1A1208',
    iconTile: 'rgba(124,104,156,0.12)',
    iconTileBorder: 'rgba(157,136,230,0.35)',
    icon: colors.accentText,
    profileBg: 'rgba(128,128,128,0.22)',
    profileBorder: 'transparent',
    profileText: colors.textOnInverse,
  };
}

function displayInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ''}${parts[1]![0] ?? ''}`.toUpperCase();
}

/** Ligne de réglage compacte : icône · titre · info · chevron. */
function Row({
  icon,
  title,
  meta,
  badge,
  onPress,
  last,
}: {
  icon: InvoraIconName;
  title: string;
  meta?: string;
  badge?: number;
  onPress: () => void;
  last?: boolean;
}) {
  return (
    <PressableClean
      style={[styles.row, last && styles.rowLast]}
      onPress={onPress}
      pressedOpacity={0.9}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      <InvoraIcon name={icon} size={17} color={colors.textSecondary} />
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
      <InvoraIcon name="chevron-forward" size={13} color={colors.textMuted} />
    </PressableClean>
  );
}

/** Raccourci carré : icône + libellé + petite valeur. */
function Shortcut({
  icon,
  label,
  value,
  onPress,
}: {
  icon: InvoraIconName;
  label: string;
  value?: string;
  onPress: () => void;
}) {
  const btn = useCompteButtons();
  return (
    <PressableClean
      style={styles.shortcut}
      onPress={onPress}
      pressedOpacity={0.88}
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}, ${value}` : label}
    >
      <View style={[styles.shortcutIcon, { borderColor: btn.iconTileBorder, backgroundColor: btn.iconTile }]}>
        <InvoraIcon name={icon} size={17} color={btn.icon} />
      </View>
      <Text style={styles.shortcutLabel} numberOfLines={1}>
        {label}
      </Text>
      {value ? (
        <Text style={styles.shortcutValue} numberOfLines={1}>
          {value}
        </Text>
      ) : null}
    </PressableClean>
  );
}

/** Carte d'un espace professionnel (établissement, mode partenaire). */
function SpaceCard({
  icon,
  thumb,
  kicker,
  title,
  meta,
  status,
  onPress,
}: {
  icon: InvoraIconName;
  thumb?: string | null;
  kicker: string;
  title: string;
  meta: string;
  status?: { label: string; tone: 'ok' | 'wait' | 'todo' };
  onPress: () => void;
}) {
  const btn = useCompteButtons();
  return (
    <PressableClean
      style={styles.spaceCard}
      onPress={onPress}
      pressedOpacity={0.92}
      accessibilityRole="button"
      accessibilityLabel={`${kicker}, ${title}${status ? `, ${status.label}` : ''}`}
    >
      {thumb ? (
        <Image source={{ uri: thumb }} style={styles.spaceThumb} />
      ) : (
        <View style={[styles.spaceIcon, { borderColor: btn.iconTileBorder, backgroundColor: btn.iconTile }]}>
          <InvoraIcon name={icon} size={19} color={btn.icon} />
        </View>
      )}
      <View style={styles.spaceCopy}>
        <Text style={styles.spaceKicker}>{kicker}</Text>
        <Text style={styles.spaceTitle} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.spaceMeta} numberOfLines={1}>
          {meta}
        </Text>
      </View>
      {status ? (
        <View
          style={[
            styles.chip,
            status.tone === 'ok' ? styles.chipOk : status.tone === 'wait' ? styles.chipWait : styles.chipTodo,
          ]}
        >
          <Text
            style={[
              styles.chipText,
              status.tone === 'ok'
                ? styles.chipTextOk
                : status.tone === 'wait'
                  ? styles.chipTextWait
                  : styles.chipTextTodo,
            ]}
          >
            {status.label}
          </Text>
        </View>
      ) : (
        <InvoraIcon name="chevron-forward" size={14} color={colors.textMuted} />
      )}
    </PressableClean>
  );
}

/** Onglet Compte — identité, mode, raccourcis, espaces pro, réglages. */
export function CompteWorkspace() {
  const btn = useCompteButtons();
  const router = useRouter();
  const { isDark } = useTheme();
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

  async function setSpace(next: InvoraExperienceId) {
    if (next === 'visiteur' && !INVORA_V1.venueVisitorLive) {
      feedback.info(VENUE_VISITOR_LATER, 4200);
      return;
    }
    if (next === experience) return;
    await setExperience(next, { navigate: false });
  }

  const venuesLive = showEstablishmentSurfaces();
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
  const venueStatus: { label: string; tone: 'ok' | 'wait' | 'todo' } =
    venueApp?.status === 'approved'
      ? venue?.status === 'published' || venue?.status === 'live'
        ? { label: 'En ligne', tone: 'ok' }
        : { label: 'À publier', tone: 'todo' }
      : venueApp?.status === 'pending'
        ? { label: 'En vérification', tone: 'wait' }
        : venueApp?.status === 'rejected'
          ? { label: 'À corriger', tone: 'todo' }
          : venueApp
            ? { label: 'Suspendu', tone: 'todo' }
            : { label: 'Créer', tone: 'todo' };
  const venueCover = resolveEventCoverUri(venue?.coverUrl);

  const whatsappBalance = messageWallet.isLoading
    ? '…'
    : messageWallet.data
      ? messageWallet.data.balance.toLocaleString('fr-FR')
      : '—';

  return (
    <InvoraFineScrollView
      style={styles.scroll}
      contentContainerStyle={styles.body}
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={onRefresh} />}
    >
      {/* ── Identité + mode ─────────────────────────────── */}
      <View style={styles.idCard}>
        <CardBrandWatermark />
        <LinearGradient
          colors={['rgba(124,104,156,0.18)', 'rgba(124,104,156,0)']}
          start={{ x: 1, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.idGlow}
          pointerEvents="none"
        />
        <PressableClean
          style={styles.idTop}
          onPress={() => open('/(tabs)/compte/identite')}
          pressedOpacity={0.9}
          accessibilityRole="button"
          accessibilityLabel={`Mon identité, ${displayName}`}
        >
          {avatarUrl ? (
            <Image source={{ uri: avatarUrl }} style={styles.avatar} />
          ) : (
            <LinearGradient colors={[...gradients.gold]} style={styles.avatar}>
              <Text style={styles.avatarText}>{displayInitials(displayName)}</Text>
            </LinearGradient>
          )}
          <View style={styles.idCopy}>
            <Text style={styles.idName} numberOfLines={1}>
              {displayName}
            </Text>
            <Text style={styles.idEmail} numberOfLines={1}>
              {email || 'Compléter mon profil'}
            </Text>
          </View>
          <View style={[styles.editPill, { borderColor: btn.profileBorder, backgroundColor: btn.profileBg }]}>
            <InvoraIcon name="pencil" size={12} color={btn.profileText} />
            <Text style={[styles.editText, { color: btn.profileText }]}>Profil</Text>
          </View>
        </PressableClean>

        {venuesLive ? (
          <View style={styles.modeTrack} accessibilityRole="tablist">
            {(['organisateur', 'visiteur'] as const).map((id) => {
              const on = experience === id;
              return (
                <PressableClean
                  key={id}
                  style={[styles.modeBtn, on && { backgroundColor: btn.modeOn }]}
                  onPress={() => void setSpace(id)}
                  pressedOpacity={0.9}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: on }}
                >
                  <InvoraIcon
                    name={id === 'organisateur' ? 'mother-cards' : 'compass'}
                    size={13}
                    color={on ? btn.modeOnText : colors.textOnInverse}
                  />
                  <Text style={[styles.modeLabel, on && styles.modeLabelOn, on && { color: btn.modeOnText }]}>
                    {id === 'organisateur' ? 'Organisateur' : 'Visiteur'}
                  </Text>
                </PressableClean>
              );
            })}
          </View>
        ) : null}
        <Text style={styles.modeHint}>
          {venuesLive
            ? isVisitor
              ? 'Vous retrouvez vos accès. Les établissements arrivent prochainement.'
              : 'Invitations et Proposez INVORA. Le mode visiteur des établissements arrive prochainement.'
            : 'Invitations et Proposez INVORA.'}
        </Text>
      </View>

      {/* ── Raccourcis ──────────────────────────────────── */}
      <View style={styles.shortcuts}>
        {isVisitor ? (
          <>
            <Shortcut icon="acces" label="Mes accès" onPress={() => open('/(tabs)/wallet')} />
            <Shortcut icon="calendar" label="Agenda" onPress={() => open('/(tabs)/compte/agenda')} />
            <Shortcut icon="heart" label="Favoris" onPress={() => open('/(tabs)/compte/favoris')} />
            <Shortcut
              icon="notifications"
              label="Alertes"
              value={unreadCount > 0 ? String(unreadCount) : undefined}
              onPress={() => open('/(tabs)/compte/notifications')}
            />
          </>
        ) : (
          <>
            <Shortcut
              icon="wallet"
              label="Crédits"
              value={creditsLoading ? '…' : formatCredits(credits.remaining)}
              onPress={() => open('/(tabs)/compte/credits')}
            />
            <Shortcut
              icon="logo-whatsapp"
              label="WhatsApp"
              value={whatsappBalance}
              onPress={() => open('/(tabs)/compte/messages')}
            />
            <Shortcut
              icon="mother-cards"
              label="Événements"
              value={String(publishedCards)}
              onPress={() => open('/(tabs)/evenements')}
            />
            <Shortcut icon="acces" label="Mes accès" onPress={() => open('/(tabs)/wallet')} />
          </>
        )}
      </View>

      {/* ── Espaces pro ─────────────────────────────────── */}
      <Text style={styles.groupTitle}>Espaces pro</Text>
      <View style={styles.spaces}>
        {venuesLive ? (
          <SpaceCard
            icon="business"
            thumb={venueCover}
            kicker="Établissement"
            title={venueApp ? venueName : 'Mon établissement'}
            meta={venueApp ? [venueType, 'Offres · scanner · équipe'].filter(Boolean).join(' · ') : 'Publiez votre lieu et accueillez vos clients'}
            status={venueStatus}
            onPress={() => void openEtablissement()}
          />
        ) : null}
        <SpaceCard
          icon="megaphone"
          kicker="Mode partenaire"
          title="Proposez INVORA à vos clients"
          meta="Votre code · vos commissions"
          onPress={() => open('/(tabs)/compte/parrainage')}
        />
      </View>

      {/* ── Réglages ────────────────────────────────────── */}
      <Text style={styles.groupTitle}>Réglages</Text>
      <View style={styles.list}>
        {isVisitor ? null : (
          <Row icon="calendar" title="Agenda" meta="Dates · rappels" onPress={() => open('/(tabs)/compte/agenda')} />
        )}
        {isVisitor ? null : (
          <Row icon="heart" title="Favoris" onPress={() => open('/(tabs)/compte/favoris')} />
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
          meta={isDark ? 'Nuit améthyste' : btn.label}
          onPress={() => open('/(tabs)/compte/preferences')}
        />
        <Row icon="shield" title="Sécurité" meta="Mot de passe" onPress={() => open('/(tabs)/compte/securite')} />
        {!isVisitor && isVendreUiEnabled() ? (
          <Row icon="cash" title="Finance" onPress={() => open('/(tabs)/finance')} />
        ) : null}
        {isAdmin ? (
          <Row icon="stats" title="Administration" meta="Super admin" onPress={() => open('/(tabs)/compte/super-admin')} />
        ) : null}
        {isAdmin ? (
          <Row icon="card" title="Paiements crédits" onPress={() => open('/(tabs)/compte/admin-paiements')} />
        ) : null}
        <Row icon="chatbubble" title="Aide & support" onPress={() => open('/(tabs)/compte/support')} last />
      </View>

      {/* ── Pied ────────────────────────────────────────── */}
      <View style={styles.footer}>
        <PressableClean
          style={styles.signOut}
          onPress={() => void handleSignOut()}
          pressedOpacity={0.85}
          disabled={signingOut}
          accessibilityRole="button"
        >
          <InvoraIcon name="log-out" size={15} color={colors.textSecondary} />
          <Text style={styles.signOutLabel}>{signingOut ? 'Déconnexion…' : 'Se déconnecter'}</Text>
        </PressableClean>
        <View style={styles.legalRow}>
          <PressableClean onPress={() => open('/legal/privacy')} pressedOpacity={0.8}>
            <Text style={styles.legal}>Confidentialité</Text>
          </PressableClean>
          <Text style={styles.legal}>·</Text>
          <PressableClean onPress={() => open('/legal/terms')} pressedOpacity={0.8}>
            <Text style={styles.legal}>Conditions</Text>
          </PressableClean>
        </View>
      </View>
    </InvoraFineScrollView>
  );
}

const styles = createThemedStyles(() => ({
  scroll: { flex: 1 },
  body: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: 120,
    gap: 12,
  },

  idCard: {
    overflow: 'hidden',
    padding: 14,
    gap: 12,
    borderRadius: radius.xl,
    backgroundColor: colors.surfaceInverse,
  },
  idGlow: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  idTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: fonts.displaySemiBold, fontSize: 17, color: '#1A1208' },
  idCopy: { flex: 1, minWidth: 0 },
  idName: { fontFamily: fonts.displaySemiBold, fontSize: 19, letterSpacing: -0.3, color: colors.textOnInverse },
  idEmail: { marginTop: 1, fontFamily: fonts.sans, fontSize: 12, color: colors.textOnInverse, opacity: 0.6 },
  editPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,

  },
  editText: { fontFamily: fonts.sans, fontSize: 11 },
  modeTrack: {
    flexDirection: 'row',
    padding: 3,
    gap: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(128,128,128,0.18)',
  },
  modeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 999,
  },
  modeLabel: { fontFamily: fonts.sans, fontSize: 12, color: colors.textOnInverse, opacity: 0.75 },
  modeLabelOn: { fontFamily: fonts.monoSemiBold, opacity: 1, letterSpacing: 0.4 },
  modeHint: { fontFamily: fonts.sans, fontSize: 11, color: colors.textOnInverse, opacity: 0.55, textAlign: 'center' },

  shortcuts: { flexDirection: 'row', gap: 8 },
  shortcut: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 4,
    gap: 4,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  shortcutIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,

  },
  shortcutLabel: { fontFamily: fonts.sans, fontSize: 11, color: colors.textSecondary },
  shortcutValue: { fontFamily: fonts.displaySemiBold, fontSize: 13, color: colors.textPrimary },

  groupTitle: {
    marginTop: 4,
    fontFamily: fonts.monoSemiBold,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  spaces: { gap: 8 },
  spaceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  spaceThumb: { width: 42, height: 42, borderRadius: 12 },
  spaceIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,

  },
  spaceCopy: { flex: 1, minWidth: 0 },
  spaceKicker: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 9,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.gold,
  },
  spaceTitle: { marginTop: 1, fontFamily: fonts.displaySemiBold, fontSize: 15, color: colors.textPrimary },
  spaceMeta: { marginTop: 1, fontFamily: fonts.sans, fontSize: 11, color: colors.textMuted },
  chip: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
  chipOk: { backgroundColor: 'rgba(76,175,110,0.16)' },
  chipWait: { backgroundColor: 'rgba(157,136,230,0.16)' },
  chipTodo: { backgroundColor: 'rgba(124,104,156,0.16)' },
  chipText: { fontFamily: fonts.monoSemiBold, fontSize: 9, letterSpacing: 0.6, textTransform: 'uppercase' },
  chipTextOk: { color: '#4CAF6E' },
  chipTextWait: { color: colors.gold },
  chipTextTodo: { color: colors.accentText },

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
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowLast: { borderBottomWidth: 0 },
  rowTitle: { flex: 1, fontFamily: fonts.sans, fontSize: 14, color: colors.textPrimary },
  rowMeta: { maxWidth: 130, fontFamily: fonts.sans, fontSize: 12, color: colors.textMuted },
  badge: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 6,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  badgeText: { fontFamily: fonts.monoSemiBold, fontSize: 10, color: '#FFFFFF' },

  footer: { alignItems: 'center', gap: 10, marginTop: 6 },
  signOut: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
  },
  signOutLabel: { fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary },
  legalRow: { flexDirection: 'row', gap: 6 },
  legal: { fontFamily: fonts.sans, fontSize: 11, color: colors.textMuted },
}));
