import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { PublicProfileEditor } from '@/components/account/PublicProfileEditor';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { useAuth } from '@/contexts/AuthContext';
import { useUniversalProfile } from '@/hooks/useUniversalProfile';
import { feedback } from '@/lib/feedback';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function CompteProfilPublicWorkspace() {
  useTheme();
  const router = useRouter();
  const { user, profile } = useAuth();
  const { profile: identity, updatePublicProfile, isUpdating, refetch } = useUniversalProfile(
    user?.id,
    {
      fullName: profile?.full_name,
      email: profile?.email ?? user?.email,
    },
  );

  if (!identity) return null;

  async function handleSave(input: {
    publicName: string;
    publicBio: string;
    publicCity: string;
    isPublic: boolean;
  }) {
    try {
      await updatePublicProfile(input);
      feedback.success('Profil enregistré');
      await refetch();
    } catch (error) {
      feedback.error(error instanceof Error ? error.message : 'Enregistrement impossible');
    }
  }

  async function togglePublic(value: boolean) {
    try {
      await updatePublicProfile({ isPublic: value });
      feedback.success(value ? 'Profil visible publiquement' : 'Profil masqué');
      await refetch();
    } catch (error) {
      feedback.error(error instanceof Error ? error.message : 'Mise à jour impossible');
    }
  }

  const slug = identity.slug;
  const canPreview = identity.isPublic && slug;

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
      <SectionHeader
        eyebrow="Compte"
        title="Profil public"
        titleVariant="braise"
        monoEyebrow
        description="Contrôlez ce que les autres voient de vous sur INVORA."
      />

      <SurfaceCard elevated style={styles.visibility}>
        <View style={styles.visibilityText}>
          <Text style={styles.visibilityTitle}>Visibilité</Text>
          <Text style={styles.visibilityHint}>
            {identity.isPublic
              ? 'Votre page est accessible via votre lien INVORA.'
              : 'Activez pour partager votre profil.'}
          </Text>
        </View>
        <Switch
          value={identity.isPublic}
          onValueChange={(v) => void togglePublic(v)}
          disabled={isUpdating}
          trackColor={{ false: colors.border, true: `${colors.accent}88` }}
          thumbColor={identity.isPublic ? colors.accent : colors.textMuted}
        />
      </SurfaceCard>

      {canPreview ? (
        <PressableClean
          style={styles.previewLink}
          onPress={() => router.push(`/public/profile/${slug}` as never)}
          pressedOpacity={0.9}
        >
          <InvoraIcon name="compass" size={16} color={colors.accent} />
          <Text style={styles.previewTxt} numberOfLines={1}>
            Voir profil public /u/{slug}
          </Text>
          <InvoraIcon name="chevron-forward" size={14} color={colors.textMuted} />
        </PressableClean>
      ) : null}

      <PublicProfileEditor profile={identity} onSave={handleSave} saving={isUpdating} />
    </ScrollView>
  );
}

const styles = createThemedStyles(() => ({
  body: {
    paddingHorizontal: spacing.screenGutter,
    paddingTop: spacing.md,
    paddingBottom: 48,
    gap: spacing.md,
  },
  visibility: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  visibilityText: { flex: 1, gap: 4 },
  visibilityTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  visibilityHint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textSecondary,
  },
  previewLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.accentSubtle,
    backgroundColor: colors.accentSubtle,
  },
  previewTxt: {
    flex: 1,
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textPrimary,
  },
}));
