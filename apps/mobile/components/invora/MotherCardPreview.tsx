import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { colors, fonts,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { MockEvent } from '@/lib/invora-mock';
import { InvoraIon } from './IconSymbol';
import { invoraTheme } from './theme';

const HEIGHTS = { sm: 180, md: 260, lg: 360, hero: 440 } as const;

export function MotherCardPreview({
  event,
  size = 'md',
  style,
}: {
  event: MockEvent;
  size?: keyof typeof HEIGHTS;
  style?: ViewStyle;
}) {
  useTheme();
  const h = HEIGHTS[size];
  const glow = event.universe === 'inviter' ? invoraTheme.glowGold : invoraTheme.glowBlue;
  const hasCover = Boolean(event.coverUrl?.trim());

  return (
    <View style={[styles.wrap, glow, { height: h }, style]}>
      {hasCover ? (
        <Image source={{ uri: event.coverUrl }} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
      ) : (
        <LinearGradient
          colors={
            event.universe === 'inviter'
              ? ['#1A1028', '#0C0A09']
              : ['#0F172A', '#080808']
          }
          style={StyleSheet.absoluteFillObject}
        />
      )}
      <LinearGradient
        colors={
          event.universe === 'inviter'
            ? ['rgba(26,16,40,0.2)', 'rgba(12,10,9,0.85)']
            : ['rgba(15,23,42,0.2)', 'rgba(8,8,8,0.85)']
        }
        style={StyleSheet.absoluteFillObject}
      />
      <View style={styles.badge}>
        <View
          style={[
            styles.dot,
            { backgroundColor: event.universe === 'inviter' ? colors.gold : colors.vendreSoft },
          ]}
        />
        <Text style={styles.badgeText}>{event.universe === 'inviter' ? 'Inviter' : 'Vendre'}</Text>
      </View>
      {event.countdown ? (
        <View style={styles.countdown}>
          <Text style={styles.countdownText}>{event.countdown}</Text>
        </View>
      ) : null}
      <View style={styles.footer}>
        <Text style={styles.category}>{event.category}</Text>
        <Text style={styles.title} numberOfLines={2}>
          {event.title}
        </Text>
        <View style={styles.metaRow}>
          <Text style={styles.meta}>{event.dateLabel}</Text>
          <Text style={[styles.meta, styles.location]} numberOfLines={1}>
            {event.location}
          </Text>
        </View>
        {size === 'hero' ? (
          <View style={styles.heroLine}>
            <InvoraIon name="sparkles" size={12} color="rgba(255,255,255,0.5)" />
            <Text style={styles.heroText}>Mother Card officielle · INVORA</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.card,
  },
  badge: {
    position: 'absolute',
    top: 16,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.85)',
  },
  countdown: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  countdownText: {
    fontSize: 10,
    fontWeight: '500',
    letterSpacing: 1,
    color: 'rgba(255,255,255,0.9)',
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 20,
  },
  category: {
    fontSize: 10,
    letterSpacing: 2.5,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.6)',
  },
  title: {
    marginTop: 4,
    fontFamily: fonts.serifItalic,
    fontSize: 26,
    lineHeight: 30,
    color: '#fff',
    fontStyle: 'italic',
  },
  metaRow: {
    marginTop: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  meta: { fontSize: 12, color: 'rgba(255,255,255,0.8)' },
  location: { flex: 1, textAlign: 'right' },
  heroLine: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  heroText: {
    fontSize: 10,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.5)',
  },
}));
