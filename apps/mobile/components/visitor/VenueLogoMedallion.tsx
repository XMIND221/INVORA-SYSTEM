import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { VITRINE, vitrineFonts } from '@/lib/venue-vitrine-theme';
import { createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  uri?: string | null;
  size?: number;
  label?: string;
  emptyLabel?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

/**
 * Logo établissement en médaillon — anneau or INVORA, pastille circulaire.
 */
export function VenueLogoMedallion({
  uri,
  size = 76,
  label,
  emptyLabel,
  onPress,
  style,
}: Props) {
  useTheme();
  const ring = size + 10;
  const cleanUri = uri?.trim() || '';

  const medallion = (
    <View style={[styles.wrap, { width: ring, height: ring }, style]}>
      <LinearGradient
        colors={['#BBACDE', '#8C75C3', '#644D99', '#9B86CC']}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={[styles.ring, { width: ring, height: ring, borderRadius: ring / 2 }]}
      />
      <View style={[styles.core, { width: size, height: size, borderRadius: size / 2 }]}>
        {cleanUri ? (
          <Image
            source={{ uri: cleanUri }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            accessibilityLabel={label}
          />
        ) : (
          <View style={styles.placeholder}>
            <InvoraIcon name="business" size={Math.round(size * 0.34)} color={VITRINE.accent} />
          </View>
        )}
      </View>
    </View>
  );

  if (!onPress) return medallion;

  return (
    <PressableClean
      onPress={onPress}
      pressedOpacity={0.9}
      accessibilityRole="button"
      accessibilityLabel={label ?? emptyLabel ?? 'Logo établissement'}
      style={styles.pressWrap}
    >
      {medallion}
      {emptyLabel && !cleanUri ? <Text style={styles.emptyHint}>{emptyLabel}</Text> : null}
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  pressWrap: {
    alignItems: 'center',
    gap: 8,
  },
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    opacity: 0.95,
  },
  core: {
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(15,13,12,0.88)',
    backgroundColor: VITRINE.bgDeep,
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(140,117,195,0.08)',
  },
  emptyHint: {
    fontFamily: vitrineFonts.uiMedium,
    fontSize: 12,
    color: VITRINE.accentText,
    textAlign: 'center',
  },
}));
