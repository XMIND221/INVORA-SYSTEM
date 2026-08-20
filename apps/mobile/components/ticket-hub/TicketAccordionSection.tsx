import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  title: string;
  summary?: string;
  expanded: boolean;
  onToggle: () => void;
  children: ReactNode;
  accent?: string;
};

export function TicketAccordionSection({
  title,
  summary,
  expanded,
  onToggle,
  children,
  accent = '#3B82F6',
}: Props) {
  useTheme();
  return (
    <View style={styles.wrap}>
      <PressableClean style={styles.header} onPress={onToggle} pressedOpacity={0.9}>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.headerRight}>
          {summary && !expanded ? <Text style={styles.summary}>{summary}</Text> : null}
          <InvoraIcon
            name={expanded ? 'chevron-back' : 'chevron-forward'}
            size={18}
            color={expanded ? accent : colors.mutedForeground}
          />
        </View>
      </PressableClean>
      {expanded ? <View style={styles.body}>{children}</View> : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    gap: spacing.sm,
  },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.foreground,
    flex: 1,
  },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  summary: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground, maxWidth: 140 },
  body: { paddingHorizontal: spacing.md, paddingBottom: spacing.md, gap: spacing.sm },
}));
