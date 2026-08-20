import * as Clipboard from 'expo-clipboard';
import { Alert, Image, Share, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import type { UniversalProfile } from '@/types/ecosystem-identity';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  profile: UniversalProfile;
};

export function InvoraIdentityCard({ profile }: Props) {
  useTheme();
  const displayName = profile.publicName ?? profile.fullName ?? 'Membre INVORA';
  const avatar = profile.publicAvatar ?? profile.avatarUrl;
  const shareMessage = `${displayName} · ${profile.invoraId}`;

  async function copyId() {
    await Clipboard.setStringAsync(profile.invoraId);
    Alert.alert('Copié', 'INVORA ID copié dans le presse-papiers.');
  }

  async function shareProfile() {
    await Share.share({ message: shareMessage, title: 'Mon identité INVORA' });
  }

  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>Mon identité INVORA</Text>
      <View style={styles.header}>
        {avatar ? (
          <Image source={{ uri: avatar }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarFallback}>
            <Text style={styles.avatarText}>{displayName.slice(0, 1).toUpperCase()}</Text>
          </View>
        )}
        <View style={styles.meta}>
          <Text style={styles.name}>{displayName}</Text>
          <PressableClean onPress={() => void copyId()}>
            <Text style={styles.invoraId}>{profile.invoraId}</Text>
          </PressableClean>
          {profile.publicCity ? <Text style={styles.city}>{profile.publicCity}</Text> : null}
        </View>
      </View>

      <View style={styles.qrWrap}>
        <QRCode
          value={profile.qrPayload}
          size={148}
          backgroundColor={colors.foreground}
          color={colors.background}
        />
      </View>
      <Text style={styles.qrHint}>QR identité · votre INVORA ID</Text>

      <View style={styles.actions}>
        <CtaButton label="Partager" onPress={() => void shareProfile()} />
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    alignItems: 'center',
  },
  eyebrow: {
    alignSelf: 'flex-start',
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.sm,
  },
  header: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  avatar: { width: 56, height: 56, borderRadius: radius.pill },
  avatarFallback: {
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: fonts.sansSemiBold, fontSize: 20, color: colors.foreground },
  meta: { flex: 1, minWidth: 0 },
  name: { fontFamily: fonts.serif, fontSize: 22, color: colors.foreground },
  invoraId: {
    marginTop: 4,
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    letterSpacing: 1.2,
    color: colors.foreground,
  },
  city: { marginTop: 4, fontFamily: fonts.sans, fontSize: 13, color: colors.mutedForeground },
  qrWrap: {
    padding: spacing.sm,
    backgroundColor: colors.foreground,
    borderRadius: radius.md,
  },
  qrHint: {
    marginTop: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
  actions: { alignSelf: 'stretch', marginTop: spacing.md },
}));
