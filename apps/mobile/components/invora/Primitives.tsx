/**
 * @deprecated Famille de composants "invora/" — direction artistique de
 * référence = écran Accueil, qui utilise @/components/ux/SurfaceCard et
 * @/components/ux/GlassPanel. N'utilisez plus ces primitives dans du
 * nouveau code ; migrez les écrans existants vers ux/* au fil de l'eau.
 */
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle } from 'react-native-svg';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { colors, fonts, radius,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { Universe } from '@/lib/invora-mock';
import { InvoraIon, type InvoraIonName } from './IconSymbol';
import { invoraTheme } from './theme';

export function GlassPanel({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  useTheme();
  const inner = (
    <View style={[styles.glassInner, style]}>
      {children}
    </View>
  );
  if (Platform.OS === 'ios') {
    return (
      <BlurView intensity={40} tint="dark" style={styles.glassOuter}>
        {inner}
      </BlurView>
    );
  }
  return <View style={[styles.glassOuter, styles.glassAndroid]}>{inner}</View>;
}

export function SurfaceCard({
  children,
  style,
  universe,
  glow,
}: {
  children: ReactNode;
  style?: ViewStyle;
  universe?: Universe;
  glow?: boolean;
}) {
  useTheme();
  const borderColor =
    universe === 'inviter'
      ? 'rgba(212,175,55,0.4)'
      : universe === 'vendre'
        ? 'rgba(59,130,246,0.4)'
        : colors.border;
  return (
    <View
      style={[
        styles.surface,
        { borderColor },
        glow && universe === 'inviter' && invoraTheme.glowGold,
        glow && universe === 'vendre' && invoraTheme.glowBlue,
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function IconWell({
  icon,
  universe,
  size = 'md',
}: {
  icon: InvoraIonName | keyof typeof import('./IconSymbol').ICON;
  universe?: Universe;
  size?: 'sm' | 'md' | 'lg';
}) {
  const dim = size === 'sm' ? 36 : size === 'lg' ? 56 : 44;
  const iconSize = size === 'sm' ? 16 : size === 'lg' ? 24 : 20;
  const grad =
    universe === 'inviter'
      ? (['#E8C547', '#C9A227'] as const)
      : universe === 'vendre'
        ? (['#6B8EFF', '#3B82F6'] as const)
        : (['#3A3A48', '#232329'] as const);
  const iconColor =
    universe === 'inviter' ? '#1A1028' : universe === 'vendre' ? '#FFFFFF' : colors.foreground;

  return (
    <LinearGradient
      colors={[...grad]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.iconWell, { width: dim, height: dim, borderRadius: dim * 0.36 }]}
    >
      <InvoraIon name={icon as never} size={iconSize} color={iconColor} />
    </LinearGradient>
  );
}

export function StatBadge({
  value,
  label,
  accent,
}: {
  value: ReactNode;
  label: string;
  accent?: Universe;
}) {
  useTheme();
  const valueColor =
    accent === 'inviter'
      ? colors.gold
      : accent === 'vendre'
        ? colors.vendreSoft
        : colors.foreground;
  const displayValue =
    typeof value === 'number'
      ? value.toLocaleString('fr-FR')
      : typeof value === 'string'
        ? value
        : value;
  return (
    <View>
      <Text style={[styles.statValue, { color: valueColor }]}>{displayValue}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export function ProgressRing({
  value,
  max,
  size = 120,
  label,
  sublabel,
  universe = 'inviter',
}: {
  value: number;
  max: number;
  size?: number;
  label?: string;
  sublabel?: string;
  universe?: Universe;
}) {
  useTheme();
  const pct = Math.min(1, max > 0 ? value / max : 0);
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const off = c * (1 - pct);
  const ringColor = universe === 'inviter' ? colors.gold : colors.vendre;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.surface3} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={ringColor}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={off}
        />
      </Svg>
      <View style={styles.ringCenter}>
        <Text style={styles.ringLabel}>{label ?? `${value}/${max}`}</Text>
        {sublabel ? <Text style={styles.ringSub}>{sublabel}</Text> : null}
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  glassOuter: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  glassAndroid: {
    backgroundColor: colors.glass,
  },
  glassInner: {
    padding: 20,
  },
  surface: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 16,
    ...invoraTheme.cardShadow,
  },
  iconWell: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 26,
    fontWeight: '600',
    lineHeight: 28,
  },
  statLabel: {
    marginTop: 4,
    fontSize: 11,
    color: colors.mutedForeground,
  },
  ringCenter: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringLabel: {
    fontFamily: fonts.serifItalic,
    fontSize: 22,
    color: colors.foreground,
    fontStyle: 'italic',
  },
  ringSub: {
    fontSize: 11,
    color: colors.mutedForeground,
    marginTop: 2,
  },
}));
