import { useRouter } from 'expo-router';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { EventOsMenuGroup, EventOsMenuRow } from '@/components/eventos/EventOsMenuGroup';
import { EventOsPageHeader } from '@/components/eventos/EventOsPageHeader';
import { EventOsSectionTitle } from '@/components/eventos/EventOsSectionTitle';
import { EventOsScreen } from '@/components/Screen';
import { PressableClean } from '@/components/PressableClean';
import { useAuth } from '@/contexts/AuthContext';
import { useUniversalProfile } from '@/hooks/useUniversalProfile';
import { signOut } from '@/services/auth.service';
import { colors, fonts, gradients, radius, spacing } from '@/constants/theme';

const MENU = [
  {
    section: 'Mother Cards',
    items: [{ icon: 'grid-outline' as const, label: 'Mes Mother Cards', href: '/(tabs)/evenements' }],
  },
  {
    section: 'Identité',
    items: [{ icon: 'finger-print-outline' as const, label: 'Identité INVORA', href: '/(tabs)/compte/identite' }],
  },
  {
    section: 'Passeport',
    items: [
      {
        icon: 'compass-outline' as const,
        label: 'Activité événementielle',
        href: '/(tabs)/compte/activite',
      },
    ],
  },
  {
    section: 'Profil public',
    items: [
      {
        icon: 'person-circle-outline' as const,
        label: 'Page partageable',
        href: '/(tabs)/compte/profil-public',
      },
    ],
  },
  {
    section: 'Préférences',
    items: [{ icon: 'options-outline' as const, label: 'Paramètres app', href: '/(tabs)/compte/preferences' }],
  },
  {
    section: 'Sécurité',
    items: [
      { icon: 'shield-checkmark-outline' as const, label: 'Session & accès', href: '/(tabs)/compte/securite' },
    ],
  },
] as const;

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'IN';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export default function CompteHubScreen() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const identity = useUniversalProfile(user?.id, {
    fullName: profile?.full_name,
    email: user?.email,
  });

  const displayName = profile?.full_name ?? user?.email ?? 'Membre INVORA';
  const invoraId = identity.profile?.invoraId ?? '—';
  const email = user?.email ?? '—';

  async function onLogout() {
    try {
      await signOut();
      router.replace('/auth/enter');
    } catch {
      Alert.alert('Déconnexion', 'Réessayez.');
    }
  }

  function confirmLogout() {
    Alert.alert('Déconnexion', 'Quitter INVORA ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Quitter', style: 'destructive', onPress: () => void onLogout() },
    ]);
  }

  return (
    <EventOsScreen>
      <EventOsPageHeader eyebrow="Compte" title={displayName} />

      <View style={styles.identityCard}>
        <LinearGradient colors={[...gradients.hero]} style={StyleSheet.absoluteFill} />
        <View style={styles.identityRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarTxt}>{initials(displayName)}</Text>
          </View>
          <View style={styles.identityText}>
            <Text style={styles.identityName} numberOfLines={1}>
              {displayName}
            </Text>
            <Text style={styles.identityHandle} numberOfLines={1}>
              {invoraId}
            </Text>
          </View>
        </View>
        <Text style={styles.identityEmail} numberOfLines={1}>
          {email}
        </Text>
      </View>

      <EventOsSectionTitle eyebrow="Passeport" title="INVORA Pass" />
      <View style={styles.passport}>
        <LinearGradient colors={[...gradients.gold]} style={styles.passportHero}>
          <View>
            <Text style={styles.passportEyebrow}>Identité</Text>
            <Text style={styles.passportId}>{invoraId}</Text>
          </View>
          <View style={styles.passportBadge}>
            <Text style={styles.passportBadgeTxt}>Membre</Text>
          </View>
        </LinearGradient>
        <View style={styles.passportStats}>
          <PassportStat
            label="Événements"
            value={String(identity.profile?.passport.eventsParticipated ?? 0)}
          />
          <PassportStat
            label="Créés"
            value={String(identity.profile?.passport.eventsCreated ?? 0)}
          />
          <PassportStat
            label="Staff"
            value={String(identity.profile?.passport.eventsStaff ?? 0)}
          />
        </View>
      </View>

      {MENU.map((group) => (
        <View key={group.section}>
          <EventOsSectionTitle title={group.section} />
          <EventOsMenuGroup>
            {group.items.map((item) => (
              <EventOsMenuRow
                key={item.href}
                icon={item.icon}
                label={item.label}
                onPress={() => router.push(item.href as never)}
              />
            ))}
          </EventOsMenuGroup>
        </View>
      ))}

      <PressableClean style={styles.logout} onPress={confirmLogout}>
        <Text style={styles.logoutTxt}>Se déconnecter</Text>
      </PressableClean>

      <Text style={styles.version}>INVORA · v1.0.0</Text>
    </EventOsScreen>
  );
}

function PassportStat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statCell}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  identityCard: {
    marginTop: spacing.md,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    padding: spacing.lg,
    overflow: 'hidden',
  },
  identityRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.foreground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarTxt: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.primaryForeground },
  identityText: { flex: 1, minWidth: 0 },
  identityName: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.foreground },
  identityHandle: {
    marginTop: 2,
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  identityEmail: {
    marginTop: spacing.md,
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  passport: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  passportHero: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
  },
  passportEyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: '#1a1208',
    opacity: 0.7,
  },
  passportId: {
    marginTop: 4,
    fontFamily: fonts.sansSemiBold,
    fontSize: 18,
    color: '#1a1208',
  },
  passportBadge: {
    backgroundColor: 'rgba(26,18,8,0.15)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  passportBadgeTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: '#1a1208',
  },
  passportStats: {
    flexDirection: 'row',
    backgroundColor: colors.surface2,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  statCell: { flex: 1, alignItems: 'center', paddingVertical: spacing.sm, borderRightWidth: 1, borderRightColor: colors.border },
  statValue: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.foreground },
  statLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    marginTop: 2,
  },
  logout: {
    marginTop: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: `${colors.destructive}66`,
    backgroundColor: `${colors.destructive}1A`,
    paddingVertical: spacing.sm + 4,
    alignItems: 'center',
  },
  logoutTxt: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.destructive },
  version: {
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    textAlign: 'center',
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
});
