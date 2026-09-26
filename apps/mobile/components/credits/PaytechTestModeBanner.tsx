import { Text, View } from 'react-native';
import { colors, fonts, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { isPaytechTestMode, readPaytechEnv } from '@/lib/paytech-env';

type Props = {
  context?: 'credits' | 'tickets';
};

export function PaytechTestModeBanner({ context = 'credits' }: Props) {
  useTheme();
  const env = readPaytechEnv();
  if (env === 'prod') return null;

  if (env === 'unset') {
    return (
      <View style={styles.bannerUnset}>
        <Text style={styles.titleUnset}>Paiement indisponible</Text>
        <Text style={styles.body}>
          PayTech n’est pas configuré sur cette app. Les achats sont bloqués — contactez INVORA.
        </Text>
      </View>
    );
  }

  if (!isPaytechTestMode()) return null;

  const body =
    context === 'tickets'
      ? 'Mode test : PayTech débite 100–150 F au lieu du prix affiché. Le billet est émis après confirmation.'
      : 'Mode test : PayTech débite 100–150 F au lieu du prix affiché. Les crédits du pack sont ajoutés après confirmation.';

  return (
    <View style={styles.banner}>
      <Text style={styles.title}>PayTech test</Text>
      <Text style={styles.body}>{body}</Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  banner: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.warning,
    gap: 4,
  },
  bannerUnset: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.destructive,
    gap: 4,
  },
  title: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.warning,
  },
  titleUnset: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.destructive,
  },
  body: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
}));
