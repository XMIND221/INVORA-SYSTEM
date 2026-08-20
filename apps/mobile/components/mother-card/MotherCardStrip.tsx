import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { FadeInView } from '@/components/public/landing/FadeInView';
import { FLOW_MOTION } from '@/design/motion-system';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  title: string;
  meta?: string;
  coverUrl?: string | null;
  accent?: string;
  eyebrow?: string;
  onPress?: () => void;
  height?: number;
};

/** Mother Card compacte — fil conducteur visuel sur wallet, compte, profil */
export function MotherCardStrip({
  title,
  meta,
  coverUrl,
  accent = '#D4AF37',
  eyebrow = 'MOTHER CARD',
  onPress,
  height = 96,
}: Props) {
  useTheme();
  const content = (
    <FadeInView preset={FLOW_MOTION.card}>
      <View style={[styles.shell, { height }]}>
        {coverUrl ? (
          <Image source={{ uri: coverUrl }} style={styles.cover} resizeMode="cover" />
        ) : (
          <LinearGradient colors={['#1A1028', '#0C0A09']} style={styles.cover} />
        )}
        <LinearGradient colors={['transparent', 'rgba(0,0,0,0.88)']} style={styles.overlay} />
        <View style={[styles.accentBar, { backgroundColor: accent }]} />
        <View style={styles.body}>
          <Text style={[styles.eyebrow, { color: accent }]}>{eyebrow}</Text>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          {meta ? (
            <Text style={styles.meta} numberOfLines={1}>
              {meta}
            </Text>
          ) : null}
        </View>
        {onPress ? (
          <View style={styles.chevron}>
            <InvoraIcon name="chevron-forward" size={16} color="rgba(255,255,255,0.7)" />
          </View>
        ) : null}
      </View>
    </FadeInView>
  );

  if (onPress) {
    return (
      <PressableClean onPress={onPress} pressedOpacity={0.94} style={styles.wrap}>
        {content}
      </PressableClean>
    );
  }

  return <View style={styles.wrap}>{content}</View>;
}

const styles = createThemedStyles(() => ({
  wrap: { marginBottom: spacing.md },
  shell: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cover: { ...StyleSheet.absoluteFillObject },
  overlay: { ...StyleSheet.absoluteFillObject },
  accentBar: { position: 'absolute', top: 0, left: 0, right: 0, height: 2, zIndex: 2 },
  body: { flex: 1, justifyContent: 'flex-end', padding: spacing.sm, zIndex: 1 },
  eyebrow: {
    fontSize: 8,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    fontFamily: fonts.sansMedium,
    marginBottom: 2,
  },
  title: { fontFamily: fonts.serif, fontSize: 18, color: '#FFF', lineHeight: 22 },
  meta: { marginTop: 2, fontFamily: fonts.sans, fontSize: 11, color: 'rgba(255,255,255,0.72)' },
  chevron: { position: 'absolute', right: spacing.sm, top: '50%', marginTop: -8, zIndex: 2 },
}));
