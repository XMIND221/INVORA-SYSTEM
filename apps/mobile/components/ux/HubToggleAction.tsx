import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  label: string;
  summary?: string;
  expanded: boolean;
  onPress: () => void;
  icon?: InvoraIconName;
  accent?: string;
};

/** Bouton secondaire visible — ouvrir / masquer un panneau Hub (capacités, badges…). */
export function HubToggleAction({
  label,
  summary,
  expanded,
  onPress,
  icon = 'options',
  accent = colors.gold,
}: Props) {
  useTheme();
  return (
    <PressableClean
      style={[
        styles.shell,
        expanded && { borderColor: accent, backgroundColor: `${accent}12` },
      ]}
      onPress={() => {
        hapticLight();
        onPress();
      }}
      pressedOpacity={0.9}
    >
      <View style={[styles.iconWrap, expanded && { borderColor: `${accent}66` }]}>
        <InvoraIcon name={icon} size={18} color={expanded ? accent : colors.foreground} />
      </View>
      <View style={styles.textWrap}>
        <Text style={[styles.label, expanded && { color: colors.foreground }]}>
          {expanded ? label.replace('Modifier', 'Masquer') : label}
        </Text>
        {summary ? <Text style={styles.summary}>{summary}</Text> : null}
      </View>
      <InvoraIcon
        name={expanded ? 'chevron-back' : 'chevron-forward'}
        size={18}
        color={expanded ? accent : colors.mutedForeground}
      />
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  shell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface2,
    marginTop: spacing.xs,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.card,
  },
  textWrap: { flex: 1, minWidth: 0 },
  label: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.foreground,
  },
  summary: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
    marginTop: 2,
  },
}));
