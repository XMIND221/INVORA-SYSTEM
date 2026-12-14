import { Platform, Text, View } from 'react-native';
import { InvoraIon } from '@/components/invora/IconSymbol';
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
    // Sur iPhone, aucun paiement dans l'app (règle Apple 3.1.1) : rien à annoncer.
    if (Platform.OS === 'ios') return null;
    return (
      <View style={[styles.banner, styles.bannerUnset]}>
        <View style={[styles.icon, styles.iconUnset]}>
          <InvoraIon name="lock-closed" size={16} color={RED} />
        </View>
        <View style={styles.copy}>
          <Text style={[styles.title, { color: RED }]}>Achat momentanément indisponible</Text>
          <Text style={styles.body}>
            L’achat de crédits n’est pas encore ouvert. Votre solde reste utilisable normalement.
          </Text>
        </View>
      </View>
    );
  }

  if (!isPaytechTestMode()) return null;

  const body =
    context === 'tickets'
      ? 'Mode test Bictorys : le visiteur paie le prix affiché. Le billet est émis après confirmation. Aucun encaissement réel.'
      : 'Mode test Bictorys : le prix affiché est celui qui est demandé. Les crédits sont ajoutés après confirmation. Aucun encaissement réel.';

  return (
    <View style={[styles.banner, styles.bannerTest]}>
      <View style={[styles.icon, styles.iconTest]}>
        <InvoraIon name="flask" size={16} color={AMBER} />
      </View>
      <View style={styles.copy}>
        <Text style={[styles.title, { color: AMBER }]}>Bictorys test</Text>
        <Text style={styles.body}>{body}</Text>
      </View>
    </View>
  );
}

const RED = '#E4572E';
const AMBER = '#5F42A2';

const styles = createThemedStyles(() => ({
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 14,
    borderRadius: 20,
    borderWidth: 1,
    backgroundColor: colors.card,
  },
  bannerUnset: { borderColor: 'rgba(228,87,46,0.4)', backgroundColor: 'rgba(228,87,46,0.08)' },
  bannerTest: { borderColor: 'rgba(95,66,162,0.4)', backgroundColor: 'rgba(95,66,162,0.08)' },
  icon: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  iconUnset: { backgroundColor: 'rgba(228,87,46,0.14)' },
  iconTest: { backgroundColor: 'rgba(95,66,162,0.14)' },
  copy: { flex: 1, minWidth: 0, gap: 3 },
  title: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  body: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
}));
