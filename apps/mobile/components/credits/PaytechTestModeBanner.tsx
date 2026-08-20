import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '@/constants/theme';
import { isPaytechTestMode } from '@/lib/paytech-env';

type Props = {
  context?: 'credits' | 'tickets';
};

export function PaytechTestModeBanner({ context = 'credits' }: Props) {
  if (!isPaytechTestMode()) return null;

  const body =
    context === 'tickets'
      ? 'PayTech débite un montant aléatoire (100–150 F) au lieu du prix affiché. Le billet est tout de même émis après confirmation. Passage prod : PAYTECH_ENV=prod + clés live (API) et EXPO_PUBLIC_PAYTECH_ENV=prod.'
      : 'PayTech débite un montant aléatoire (100–150 F) au lieu du prix affiché. Les crédits du pack sont tout de même ajoutés après confirmation. Passage prod : clés live PayTech + PAYTECH_ENV=prod (fonctions) et EXPO_PUBLIC_PAYTECH_ENV=prod (app).';

  return (
    <View style={styles.banner}>
      <Text style={styles.title}>Mode test PayTech</Text>
      <Text style={styles.body}>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#FFF7ED',
    borderColor: '#FDBA74',
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: '#9A3412',
    marginBottom: 6,
  },
  body: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: '#7C2D12',
    lineHeight: 19,
  },
});
