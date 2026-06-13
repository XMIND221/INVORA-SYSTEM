import { ScrollView, StyleSheet, Text } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import type { SupportKind } from '@/components/create/LiveSupportRender';
import { LIVE_PREVIEW_SUPPORTS, SUPPORT_FORMATS } from '@/lib/support-formats';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type Props = {
  active: SupportKind;
  onChange: (kind: SupportKind) => void;
};

export function PreviewTabBar({ active, onChange }: Props) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll}>
      {SUPPORT_FORMATS.filter((tab) => LIVE_PREVIEW_SUPPORTS.includes(tab.kind)).map((tab) => (
        <PressableClean
          key={tab.kind}
          style={[styles.tab, active === tab.kind && styles.tabActive]}
          onPress={() => {
            hapticLight();
            onChange(tab.kind);
          }}
        >
          <Text style={[styles.tabTxt, active === tab.kind && styles.tabTxtActive]}>{tab.label}</Text>
        </PressableClean>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { marginBottom: spacing.md },
  tab: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.xs,
    backgroundColor: colors.card,
  },
  tabActive: { borderColor: colors.foreground, backgroundColor: colors.foreground },
  tabTxt: { fontFamily: fonts.sansMedium, fontSize: 10, color: colors.mutedForeground, textTransform: 'uppercase', letterSpacing: 0.8 },
  tabTxtActive: { color: colors.background },
});
