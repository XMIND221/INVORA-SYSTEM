import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { VITRINE, vitrineFonts } from '@/lib/venue-vitrine-theme';
import { createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export type VenueContactBandItem = {
  id: string;
  icon: InvoraIconName;
  label: string;
  onPress: () => void;
};

type Props = {
  items: VenueContactBandItem[];
  title?: string;
  emptyLabel?: string;
  onEmptyPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

/**
 * Bande de contact vitrine — téléphone, e-mail, site, réseaux.
 */
export function VenueContactBand({
  items,
  title = 'Contact',
  emptyLabel,
  onEmptyPress,
  style,
}: Props) {
  useTheme();

  if (items.length === 0 && !emptyLabel) return null;

  return (
    <View style={[styles.shell, style]}>
      <LinearGradient
        colors={['rgba(24,20,18,0.98)', VITRINE.bgDeep]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={['rgba(140,117,195,0.22)', 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.topGlow}
        pointerEvents="none"
      />
      <Text style={styles.title}>{title}</Text>
      {items.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.row}
        >
          {items.map((item) => (
            <PressableClean
              key={item.id}
              style={styles.chip}
              onPress={item.onPress}
              pressedOpacity={0.88}
              accessibilityRole="button"
              accessibilityLabel={item.label}
            >
              <View style={styles.chipIcon}>
                <InvoraIcon name={item.icon} size={17} color={VITRINE.accentText} />
              </View>
              <Text style={styles.chipLabel} numberOfLines={1}>
                {item.label}
              </Text>
            </PressableClean>
          ))}
        </ScrollView>
      ) : emptyLabel && onEmptyPress ? (
        <PressableClean
          style={styles.emptyChip}
          onPress={onEmptyPress}
          pressedOpacity={0.88}
          accessibilityRole="button"
          accessibilityLabel={emptyLabel}
        >
          <InvoraIcon name="add" size={16} color={VITRINE.accent} />
          <Text style={styles.emptyChipTxt}>{emptyLabel}</Text>
        </PressableClean>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  shell: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(140,117,195,0.35)',
    paddingTop: 10,
    paddingBottom: 12,
    paddingHorizontal: 16,
    gap: 8,
    overflow: 'hidden',
  },
  topGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
  },
  title: {
    fontFamily: vitrineFonts.uiSemiBold,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: VITRINE.accentText,
  },
  row: {
    gap: 8,
    paddingRight: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    maxWidth: 220,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(140,117,195,0.28)',
    backgroundColor: 'rgba(140,117,195,0.08)',
  },
  chipIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(15,13,12,0.55)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(140,117,195,0.25)',
  },
  chipLabel: {
    flexShrink: 1,
    fontFamily: vitrineFonts.uiSemiBold,
    fontSize: 13,
    lineHeight: 17,
    color: VITRINE.text,
  },
  emptyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(140,117,195,0.35)',
    backgroundColor: 'rgba(140,117,195,0.04)',
  },
  emptyChipTxt: {
    fontFamily: vitrineFonts.uiMedium,
    fontSize: 13,
    color: VITRINE.accentText,
  },
}));
