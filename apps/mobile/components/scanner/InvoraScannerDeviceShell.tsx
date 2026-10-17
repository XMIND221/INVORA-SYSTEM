import { type ReactNode } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { INVORA_BRAND, INVORA_BRAND_COLORS } from '@/lib/invora-brand-assets';
import { fonts, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  children: ReactNode;
  statusLabel: string;
  liveLine?: string | null;
};

/**
 * Coque « appareil INVORA » — marque officielle + bezel nuit / or.
 * Enveloppe le viseur caméra sans toucher à la logique de scan.
 */
export function InvoraScannerDeviceShell({ children, statusLabel, liveLine }: Props) {
  useTheme();
  const sealTint = INVORA_BRAND_COLORS.gold;

  return (
    <View style={styles.device}>
      <LinearGradient
        colors={['#161A22', '#0B0E13', '#05070C']}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <View style={styles.brandRow}>
        <Image
          source={INVORA_BRAND.symbole}
          style={styles.seal}
          resizeMode="contain"
          accessible={false}
        />
        <View style={styles.brandCopy}>
          <Text style={styles.brandName}>INVORA</Text>
          <Text style={[styles.brandStatus, { color: sealTint }]}>{statusLabel}</Text>
        </View>
      </View>

      {liveLine ? (
        <View style={styles.liveStrip}>
          <View style={[styles.liveDot, { backgroundColor: sealTint }]} />
          <Text style={styles.liveTxt} numberOfLines={1}>
            {liveLine}
          </Text>
        </View>
      ) : null}

      <View style={[styles.screenBezel, { borderColor: `${sealTint}55` }]}>
        <View style={styles.screenInner}>{children}</View>
      </View>

      <View style={styles.grip}>
        <View style={[styles.gripLine, { backgroundColor: `${sealTint}66` }]} />
        <Text style={styles.gripLabel}>SCANNER · ACCÈS</Text>
        <View style={[styles.gripLine, { backgroundColor: `${sealTint}66` }]} />
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  device: {
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.28)',
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.sm,
    gap: spacing.sm,
    backgroundColor: INVORA_BRAND_COLORS.night950,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: spacing.sm,
  },
  seal: {
    width: 42,
    height: 42,
  },
  brandCopy: {
    flex: 1,
    gap: 2,
  },
  brandName: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    letterSpacing: 3.2,
    color: 'rgba(255,248,238,0.92)',
  },
  brandStatus: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 11,
    letterSpacing: 1.4,
  },
  liveStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: spacing.sm,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  liveTxt: {
    flex: 1,
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    letterSpacing: 0.6,
    color: 'rgba(255,248,238,0.62)',
  },
  screenBezel: {
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 4,
    backgroundColor: '#050505',
  },
  screenInner: {
    borderRadius: 14,
    overflow: 'hidden',
    minHeight: 360,
  },
  grip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: spacing.sm,
    paddingBottom: 4,
  },
  gripLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
  },
  gripLabel: {
    fontFamily: fonts.monoMedium,
    fontSize: 9,
    letterSpacing: 2,
    color: 'rgba(255,248,238,0.4)',
  },
}));
