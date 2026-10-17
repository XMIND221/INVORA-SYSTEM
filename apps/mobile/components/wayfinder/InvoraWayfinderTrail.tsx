import { useRouter, type Href } from 'expo-router';
import { Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { useInvoraWayfinder } from '@/hooks/useInvoraWayfinder';
import { hapticSelection } from '@/lib/haptics';
import { colors, fonts, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

/** Fil d’orientation — où on est, un tap pour remonter. */
export function InvoraWayfinderTrail() {
  useTheme();
  const router = useRouter();
  const { crumbs } = useInvoraWayfinder();

  return (
    <View style={styles.row} accessibilityRole="header">
      {crumbs.map((crumb, index) => {
        const last = index === crumbs.length - 1;
        const canJump = Boolean(crumb.href) && !last;
        return (
          <View key={crumb.id} style={styles.item}>
            {index > 0 ? <Text style={styles.sep}>·</Text> : null}
            <PressableClean
              disabled={!canJump}
              onPress={() => {
                if (!crumb.href) return;
                hapticSelection();
                router.replace(crumb.href as Href);
              }}
              pressedOpacity={canJump ? 0.8 : 1}
              accessibilityRole={canJump ? 'button' : 'text'}
              accessibilityLabel={crumb.label}
            >
              <Text style={[styles.label, last && styles.here]} numberOfLines={1}>
                {crumb.label}
              </Text>
            </PressableClean>
          </View>
        );
      })}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 4,
    minHeight: 18,
  },
  item: { flexDirection: 'row', alignItems: 'center', maxWidth: '70%' },
  sep: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
    marginRight: 4,
  },
  label: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    letterSpacing: 0.2,
    color: colors.textMuted,
  },
  here: {
    color: colors.accentText,
    fontFamily: fonts.sansSemiBold,
  },
}));
