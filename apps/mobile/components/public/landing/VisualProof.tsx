import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { FadeInView } from '@/components/public/landing/FadeInView';
import { ACCENT_GOLD } from '@/lib/public-landing';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

function QrPlaceholder() {
  useTheme();
  const cells = 7;
  const size = 5;
  const gap = 1;
  const items: { x: number; y: number }[] = [];
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      if ((x + y) % 2 === 0 || x === 0 || y === 0 || x === cells - 1 || y === cells - 1) {
        items.push({ x, y });
      }
    }
  }
  return (
    <Svg width={44} height={44} viewBox="0 0 44 44">
      {items.map((c, i) => (
        <Rect
          key={i}
          x={4 + c.x * (size + gap)}
          y={4 + c.y * (size + gap)}
          width={size}
          height={size}
          fill={colors.foreground}
          opacity={0.85}
        />
      ))}
    </Svg>
  );
}

function InvitationMockup() {
  useTheme();
  return (
    <View style={styles.mockup}>
      <LinearGradient colors={['#1a1a1a', '#0d0d0d']} style={styles.mockGradient}>
        <Text style={styles.mockEyebrow}>Invitation</Text>
        <Text style={styles.mockTitle}>Soirée Privée</Text>
        <Text style={styles.mockMeta}>Sarah & Alexandre</Text>
        <View style={styles.mockQr}><QrPlaceholder /></View>
        <View style={styles.mockAccent} />
      </LinearGradient>
    </View>
  );
}

function TicketMockup() {
  useTheme();
  return (
    <View style={[styles.mockup, styles.ticketShape]}>
      <LinearGradient colors={['#141414', '#080808']} style={styles.mockGradient}>
        <Text style={styles.mockEyebrow}>Billet</Text>
        <Text style={styles.mockTitle}>VIP Lounge</Text>
        <Text style={styles.mockMeta}>Accès prioritaire</Text>
        <View style={styles.ticketNotchLeft} />
        <View style={styles.ticketNotchRight} />
        <View style={styles.mockQr}><QrPlaceholder /></View>
      </LinearGradient>
    </View>
  );
}

function WalletMockup() {
  useTheme();
  return (
    <View style={styles.walletStack}>
      <View style={[styles.walletCard, styles.walletBack]} />
      <View style={[styles.walletCard, styles.walletMid]} />
      <View style={[styles.walletCard, styles.walletFront]}>
        <InvoraIcon name="wallet" size={28} color={colors.foreground} />
        <Text style={styles.walletLabel}>INVORA Wallet</Text>
        <Text style={styles.walletSub}>Vos passes INVORA</Text>
      </View>
    </View>
  );
}

function ScannerMockup() {
  useTheme();
  return (
    <View style={styles.scannerMock}>
      <View style={styles.scannerFrame}>
        <View style={[styles.scanCorner, styles.scanTL]} />
        <View style={[styles.scanCorner, styles.scanTR]} />
        <View style={[styles.scanCorner, styles.scanBL]} />
        <View style={[styles.scanCorner, styles.scanBR]} />
        <InvoraIcon name="checkmark-circle" size={36} color={colors.success} />
      </View>
      <Text style={styles.scannerLabel}>Entrée validée</Text>
    </View>
  );
}

const PROOFS = [
  { id: 'invite', label: 'Carte invitation', node: <InvitationMockup /> },
  { id: 'ticket', label: 'Carte billet', node: <TicketMockup /> },
  { id: 'wallet', label: 'Wallet', node: <WalletMockup /> },
  { id: 'scanner', label: 'Scanner', node: <ScannerMockup /> },
];

export function VisualProof() {
  useTheme();
  return (
    <View style={styles.wrap}>
      <FadeInView>
        <Text style={styles.sectionLabel}>L'expérience</Text>
        <Text style={styles.sectionTitle}>Beau.{'\n'}Instantané.{'\n'}Fiable.</Text>
      </FadeInView>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        decelerationRate="fast"
      >
        {PROOFS.map((proof, i) => (
          <FadeInView key={proof.id} delay={100 + i * 100} style={styles.proofWrap}>
            <View style={styles.proofCard}>
              {proof.node}
              <Text style={styles.proofLabel}>{proof.label}</Text>
            </View>
          </FadeInView>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    paddingTop: spacing.xl * 2,
    paddingBottom: spacing.xl,
  },
  sectionLabel: {
    paddingHorizontal: spacing.lg,
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 2.2,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    paddingHorizontal: spacing.lg,
    fontFamily: fonts.serif,
    fontSize: 34,
    lineHeight: 40,
    color: colors.foreground,
    marginBottom: spacing.lg,
  },
  scroll: { paddingHorizontal: spacing.lg, gap: spacing.md },
  proofWrap: { width: 220 },
  proofCard: {
    alignItems: 'center',
    gap: spacing.md,
  },
  proofLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.mutedForeground,
    letterSpacing: 0.3,
  },
  mockup: {
    width: 200,
    height: 280,
    borderRadius: radius.lg + 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  ticketShape: { borderRadius: radius.lg },
  mockGradient: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: 'space-between',
  },
  mockEyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: ACCENT_GOLD,
  },
  mockTitle: {
    fontFamily: fonts.serif,
    fontSize: 24,
    color: colors.foreground,
    marginTop: spacing.sm,
  },
  mockMeta: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.mutedForeground,
  },
  mockQr: {
    alignSelf: 'center',
    padding: spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: radius.md,
  },
  mockAccent: {
    height: 3,
    borderRadius: 2,
    backgroundColor: ACCENT_GOLD,
    opacity: 0.6,
  },
  ticketNotchLeft: {
    position: 'absolute',
    left: -8,
    top: '55%',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.background,
  },
  ticketNotchRight: {
    position: 'absolute',
    right: -8,
    top: '55%',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.background,
  },
  walletStack: {
    width: 200,
    height: 280,
    alignItems: 'center',
    justifyContent: 'center',
  },
  walletCard: {
    position: 'absolute',
    width: 180,
    height: 110,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  walletBack: {
    backgroundColor: '#141414',
    transform: [{ rotate: '-6deg' }, { translateY: -20 }],
    opacity: 0.5,
  },
  walletMid: {
    backgroundColor: '#1a1a1a',
    transform: [{ rotate: '3deg' }, { translateY: -8 }],
    opacity: 0.75,
  },
  walletFront: {
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    transform: [{ translateY: 8 }],
  },
  walletLabel: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  walletSub: { fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
  scannerMock: {
    width: 200,
    height: 280,
    borderRadius: radius.lg + 6,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  scannerFrame: {
    width: 120,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanCorner: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderColor: colors.foreground,
  },
  scanTL: { top: 0, left: 0, borderTopWidth: 2, borderLeftWidth: 2 },
  scanTR: { top: 0, right: 0, borderTopWidth: 2, borderRightWidth: 2 },
  scanBL: { bottom: 0, left: 0, borderBottomWidth: 2, borderLeftWidth: 2 },
  scanBR: { bottom: 0, right: 0, borderBottomWidth: 2, borderRightWidth: 2 },
  scannerLabel: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.mutedForeground },
}));
