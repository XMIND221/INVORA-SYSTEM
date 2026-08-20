import { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { CtaButton } from '@/components/ux/CtaButton';
import type { UniversalProfile } from '@/types/ecosystem-identity';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  profile: UniversalProfile;
  onSave: (input: {
    publicName: string;
    publicBio: string;
    publicCity: string;
    isPublic: boolean;
  }) => Promise<void>;
  saving?: boolean;
};

export function PublicProfileEditor({ profile, onSave, saving }: Props) {
  useTheme();
  const [publicName, setPublicName] = useState(profile.publicName ?? '');
  const [publicBio, setPublicBio] = useState(profile.publicBio ?? '');
  const [publicCity, setPublicCity] = useState(profile.publicCity ?? '');
  useEffect(() => {
    setPublicName(profile.publicName ?? '');
    setPublicBio(profile.publicBio ?? '');
    setPublicCity(profile.publicCity ?? '');
  }, [profile]);

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Profil public</Text>
      <TextInput
        style={styles.input}
        value={publicName}
        onChangeText={setPublicName}
        placeholder="Nom public"
        placeholderTextColor={colors.mutedForeground}
      />
      <TextInput
        style={styles.input}
        value={publicCity}
        onChangeText={setPublicCity}
        placeholder="Ville"
        placeholderTextColor={colors.mutedForeground}
      />
      <TextInput
        style={[styles.input, styles.bio]}
        value={publicBio}
        onChangeText={setPublicBio}
        placeholder="Bio courte"
        placeholderTextColor={colors.mutedForeground}
        multiline
      />
      <CtaButton
        label={saving ? 'Enregistrement…' : 'Enregistrer'}
        onPress={() =>
          void onSave({
            publicName: publicName.trim(),
            publicBio: publicBio.trim(),
            publicCity: publicCity.trim(),
            isPublic: profile.isPublic,
          })
        }
        disabled={saving || !publicName.trim()}
      />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.foreground,
    marginBottom: spacing.sm,
  },
  bio: { minHeight: 88, textAlignVertical: 'top' },
}));
