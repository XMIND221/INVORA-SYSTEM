import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Image, StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { MotherCardStrip } from '@/components/mother-card/MotherCardStrip';
import { PublicBackLink } from '@/components/public/PublicBackLink';
import { PassportStatsGrid } from '@/components/account/PassportStatsGrid';
import { Screen } from '@/components/Screen';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { fetchPublicProfileBySlug } from '@/services/ecosystem-identity.service';
import { formatUserError } from '@/lib/user-error';
import { colors, fonts, radius, spacing } from '@/constants/theme';

export default function PublicProfileScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const profileSlug = String(slug ?? '');

  const query = useQuery({
    queryKey: ['public-profile', profileSlug],
    queryFn: () => fetchPublicProfileBySlug(profileSlug),
    enabled: !!profileSlug,
  });

  if (query.isLoading) {
    return (
      <Screen title="Profil">
        <LoadingState skeleton count={2} />
      </Screen>
    );
  }

  if (query.isError) {
    return (
      <Screen title="Profil">
        <ErrorState message={formatUserError(query.error, 'generic')} onRetry={() => void query.refetch()} />
      </Screen>
    );
  }

  const profile = query.data;
  if (!profile) {
    return (
      <Screen title="Profil introuvable">
        <EmptyState
          icon="person-outline"
          title="Profil non disponible"
          description="Ce profil est privé ou n'existe pas."
        />
      </Screen>
    );
  }

  const displayName = profile.publicName ?? 'Membre INVORA';

  return (
    <Screen title="Profil INVORA" scroll>
      <PublicBackLink />
      <MotherCardStrip
        title={displayName}
        meta={profile.publicCity ?? profile.invoraId}
        eyebrow="MOTHER CARD · PROFIL PUBLIC"
        coverUrl={profile.publicAvatar}
        accent="#D4AF37"
      />
      <View style={styles.card}>
        {profile.publicAvatar ? (
          <Image source={{ uri: profile.publicAvatar }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarFallback}>
            <Text style={styles.avatarText}>{displayName.slice(0, 1).toUpperCase()}</Text>
          </View>
        )}
        <Text style={styles.name}>{displayName}</Text>
        {profile.publicCity ? <Text style={styles.city}>{profile.publicCity}</Text> : null}
        <Text style={styles.invoraId}>{profile.invoraId}</Text>
        {profile.publicBio ? <Text style={styles.bio}>{profile.publicBio}</Text> : null}
        <View style={styles.qrWrap}>
          <QRCode
            value={profile.qrPayload}
            size={132}
            backgroundColor={colors.foreground}
            color={colors.background}
          />
        </View>
      </View>

      <PassportStatsGrid totals={profile.stats} title="Statistiques publiques" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  avatar: { width: 88, height: 88, borderRadius: radius.pill, marginBottom: spacing.md },
  avatarFallback: {
    width: 88,
    height: 88,
    borderRadius: radius.pill,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  avatarText: { fontFamily: fonts.sansSemiBold, fontSize: 32, color: colors.foreground },
  name: { fontFamily: fonts.serif, fontSize: 28, color: colors.foreground, textAlign: 'center' },
  city: { marginTop: 4, fontFamily: fonts.sans, fontSize: 14, color: colors.mutedForeground },
  invoraId: {
    marginTop: spacing.sm,
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    letterSpacing: 1.4,
    color: colors.foreground,
  },
  bio: {
    marginTop: spacing.md,
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 22,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
  qrWrap: {
    marginTop: spacing.lg,
    padding: spacing.sm,
    backgroundColor: colors.foreground,
    borderRadius: radius.md,
  },
});
