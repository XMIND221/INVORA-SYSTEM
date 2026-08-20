import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { Share, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export type SupportActionKey = 'preview' | 'download' | 'share' | 'edit' | 'regenerate' | 'duplicate';

type ActionDef = {
  key: SupportActionKey;
  label: string;
  icon: InvoraIconName;
};

const ACTIONS: ActionDef[] = [
  { key: 'preview', label: 'Aperçu', icon: 'eye' },
  { key: 'download', label: 'Télécharger', icon: 'download' },
  { key: 'share', label: 'Partager', icon: 'share-social' },
  { key: 'edit', label: 'Modifier', icon: 'construct' },
  { key: 'regenerate', label: 'Régénérer', icon: 'refresh' },
  { key: 'duplicate', label: 'Dupliquer', icon: 'copy-link' },
];

type Props = {
  onAction: (key: SupportActionKey) => void;
  disabledKeys?: SupportActionKey[];
  busyKey?: SupportActionKey | null;
  compact?: boolean;
};

export function SupportAssetActions({ onAction, disabledKeys = [], busyKey, compact }: Props) {
  useTheme();
  const disabled = new Set(disabledKeys);

  return (
    <View style={[styles.wrap, compact && styles.wrapCompact]}>
      {ACTIONS.map((action) => {
        const isDisabled = disabled.has(action.key);
        const isBusy = busyKey === action.key;
        return (
          <PressableClean
            key={action.key}
            style={[styles.chip, isDisabled && styles.chipDisabled, isBusy && styles.chipBusy]}
            onPress={() => onAction(action.key)}
            disabled={isDisabled || isBusy}
            pressedOpacity={0.85}
          >
            <InvoraIcon
              name={action.icon}
              size={compact ? 16 : 18}
              color={isDisabled ? colors.mutedForeground : colors.foreground}
            />
            {!compact ? <Text style={styles.chipLabel}>{action.label}</Text> : null}
          </PressableClean>
        );
      })}
    </View>
  );
}

export async function shareSupportAsset(title: string, message: string, url?: string) {
  await Share.share({ title, message, url });
}

const styles = createThemedStyles(() => ({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  wrapCompact: { gap: spacing.xs },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    minHeight: 40,
  },
  chipDisabled: { opacity: 0.45 },
  chipBusy: { opacity: 0.6 },
  chipLabel: { fontFamily: fonts.sansMedium, fontSize: 11, color: colors.foreground },
}));
