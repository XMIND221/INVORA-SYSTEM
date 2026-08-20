import { ReactNode } from 'react';
import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { Screen, EventOsScreen } from '@/components/Screen';
import { CtaButton } from '@/components/ux/CtaButton';
import { guardUiCopy } from '@/lib/ui-copy-budget';
import { StatBadge } from '@/components/ux/StatBadge';
import { typography, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type PrimaryAction = {
  label: string;
  onPress: () => void;
  loading?: boolean;
  variant?: 'primary' | 'secondary';
};

type Props = {
  title: string;
  statusLine?: string;
  primaryAction?: PrimaryAction;
  children: ReactNode;
  variant?: 'default' | 'event';
  scroll?: boolean;
  keyboard?: boolean;
  noPad?: boolean;
  style?: ViewStyle;
};

function StatusLine({ text }: { text: string }) {
  useTheme();
  const parts = text.split('·').map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 2) {
    const match = parts[0].match(/^(\d+)\s+(.+)$/);
    if (match) {
      return <StatBadge value={match[1]} label={match[2]} compact />;
    }
  }
  return <StatBadge value="·" label={text} compact />;
}

/** Shell premium — 1 titre, 1 statut max, 1 CTA. Pas de hint permanent. */
export function PremiumScreen({
  title,
  statusLine,
  primaryAction,
  children,
  variant = 'default',
  scroll = true,
  keyboard = false,
  noPad = false,
  style,
}: Props) {
  useTheme();
  const status = guardUiCopy('statusLine', statusLine);

  const actionBlock = primaryAction ? (
    <CtaButton
      label={primaryAction.label}
      onPress={primaryAction.onPress}
      loading={primaryAction.loading}
      variant={primaryAction.variant ?? 'primary'}
    />
  ) : null;

  if (variant === 'event') {
    return (
      <EventOsScreen scroll={scroll} keyboard={keyboard} noPad={noPad} style={style}>
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          {status ? <StatusLine text={status} /> : null}
          {actionBlock}
        </View>
        {children}
      </EventOsScreen>
    );
  }

  return (
    <Screen title={title} scroll={scroll} keyboard={keyboard} style={style}>
      {status ? (
        <View style={styles.statusWrap}>
          <StatusLine text={status} />
        </View>
      ) : null}
      {actionBlock ? <View style={styles.ctaWrap}>{actionBlock}</View> : null}
      {children}
    </Screen>
  );
}

const styles = createThemedStyles(() => ({
  header: {
    gap: spacing.sm,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  title: {
    ...typography.sectionTitle,
    fontSize: 26,
  },
  statusWrap: {
    marginBottom: spacing.sm,
  },
  ctaWrap: {
    marginBottom: spacing.md,
  },
}));
