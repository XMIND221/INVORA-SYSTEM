import { type ReactNode, useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { INVORA_BRAND, INVORA_BRAND_COLORS } from '@/lib/invora-brand-assets';
import { fonts, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { InvoraWordmark } from '@/components/ux/InvoraWordmark';

export type ScannerDeviceMetric = {
  value: number | string;
  label: string;
  tone?: 'ok' | 'bad' | 'gold' | 'muted';
};

type Props = {
  children: ReactNode;
  /** Etat court du scanner (PRÊT, VALIDATION…, RÉSULTAT). */
  statusLabel: string;
  /** Ligne live texte (ancien format) : affichée si aucune métrique n’est fournie. */
  liveLine?: string | null;
  /** Compteurs live affichés sur l’écran de l’appareil. */
  metrics?: ScannerDeviceMetric[];
  /** Commandes sous le viseur (lampe, saisie manuelle…). */
  controls?: ReactNode;
  /** Couleur du témoin : vert prêt, or occupé, gris coupé. */
  tone?: 'ready' | 'busy' | 'off';
};

const GOLD = INVORA_BRAND_COLORS.gold;
const TONE_COLOR = { ready: '#4CC38A', busy: GOLD, off: 'rgba(255,248,238,0.35)' } as const;

/**
 * Appareil de scan INVORA : coque nuit, filet or, écran viseur au centre.
 * Purement visuel : la logique de scan reste dans le composant appelant.
 */
export function InvoraScannerDeviceShell({
  children,
  statusLabel,
  liveLine,
  metrics,
  controls,
  tone = 'ready',
}: Props) {
  useTheme();
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1100, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 900, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const ledColor = TONE_COLOR[tone];

  return (
    <View style={styles.device}>
      <LinearGradient
        colors={['#1A1F29', '#0E1218', '#07090D']}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      {/* reflet supérieur de la coque */}
      <LinearGradient
        colors={['rgba(255,240,200,0.10)', 'transparent']}
        style={styles.sheen}
        pointerEvents="none"
      />

      {/* haut-parleur + capteur : lecture « appareil » */}
      <View style={styles.topHardware} pointerEvents="none">
        <View style={styles.speaker} />
        <View style={styles.sensor} />
      </View>

      <View style={styles.brandRow}>
        <View style={styles.brandLeft}>
          <Image source={INVORA_BRAND.symbole} style={styles.seal} resizeMode="contain" accessible={false} />
          <InvoraWordmark height={13} />
        </View>
        <View style={styles.statusPill}>
          <View style={styles.ledWrap}>
            {tone !== 'off' ? (
              <Animated.View
                style={[
                  styles.ledHalo,
                  {
                    backgroundColor: ledColor,
                    opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.0, 0.45] }),
                    transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 2.2] }) }],
                  },
                ]}
              />
            ) : null}
            <View style={[styles.led, { backgroundColor: ledColor }]} />
          </View>
          <Text style={styles.statusTxt} numberOfLines={1}>
            {statusLabel}
          </Text>
        </View>
      </View>

      {metrics && metrics.length > 0 ? (
        <View style={styles.metrics}>
          {metrics.map((m, i) => (
            <View key={`${m.label}-${i}`} style={[styles.metric, i > 0 && styles.metricSep]}>
              <Text
                style={[
                  styles.metricValue,
                  m.tone === 'ok' && { color: '#4CC38A' },
                  m.tone === 'bad' && { color: '#F0705A' },
                  m.tone === 'gold' && { color: GOLD },
                  m.tone === 'muted' && { color: 'rgba(255,248,238,0.45)' },
                ]}
              >
                {String(m.value)}
              </Text>
              <Text style={styles.metricLabel}>{m.label}</Text>
            </View>
          ))}
        </View>
      ) : liveLine ? (
        <Text style={styles.liveTxt} numberOfLines={1}>
          {liveLine}
        </Text>
      ) : null}

      <View style={styles.screenBezel}>
        <View style={styles.screenInner}>{children}</View>
      </View>

      {controls ? <View style={styles.controls}>{controls}</View> : null}

      <View style={styles.grip} pointerEvents="none">
        <View style={styles.gripLine} />
        <Text style={styles.gripLabel}>SCANNER D’ACCÈS</Text>
        <View style={styles.gripLine} />
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  device: {
    borderRadius: 34,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.34)',
    paddingTop: 10,
    paddingBottom: spacing.sm,
    paddingHorizontal: 12,
    gap: 12,
    backgroundColor: INVORA_BRAND_COLORS.night950,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 14 },
    elevation: 10,
  },
  sheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 90,
  },
  topHardware: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  speaker: {
    width: 54,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,248,238,0.10)',
  },
  sensor: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#05070A',
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.35)',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
    gap: 10,
  },
  brandLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  seal: { width: 26, height: 26 },
  brandName: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    letterSpacing: 4,
    color: 'rgba(255,248,238,0.92)',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  ledWrap: { width: 8, height: 8, alignItems: 'center', justifyContent: 'center' },
  ledHalo: { position: 'absolute', width: 8, height: 8, borderRadius: 4 },
  led: { width: 8, height: 8, borderRadius: 4 },
  statusTxt: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 10,
    letterSpacing: 1.3,
    color: 'rgba(255,248,238,0.82)',
    flexShrink: 1,
  },
  metrics: {
    flexDirection: 'row',
    marginHorizontal: 4,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.035)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  metric: { flex: 1, alignItems: 'center', gap: 2 },
  metricSep: { borderLeftWidth: 1, borderLeftColor: 'rgba(255,255,255,0.08)' },
  metricValue: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 22,
    lineHeight: 26,
    color: 'rgba(255,248,238,0.95)',
  },
  metricLabel: {
    fontFamily: fonts.monoMedium,
    fontSize: 9,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: 'rgba(255,248,238,0.5)',
  },
  liveTxt: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    letterSpacing: 0.6,
    color: 'rgba(255,248,238,0.62)',
    paddingHorizontal: 8,
  },
  screenBezel: {
    borderRadius: 26,
    padding: 5,
    backgroundColor: '#030406',
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.30)',
  },
  screenInner: {
    borderRadius: 21,
    overflow: 'hidden',
    backgroundColor: '#050608',
  },
  controls: { paddingHorizontal: 4 },
  grip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: spacing.sm,
    paddingBottom: 2,
  },
  gripLine: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(157,136,230,0.40)' },
  gripLabel: {
    fontFamily: fonts.monoMedium,
    fontSize: 9,
    letterSpacing: 2.4,
    color: 'rgba(255,248,238,0.38)',
  },
}));
