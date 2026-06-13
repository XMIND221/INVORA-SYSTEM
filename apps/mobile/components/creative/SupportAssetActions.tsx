import { Ionicons } from '@expo/vector-icons';
import { Share, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { colors, fonts, radius, spacing } from '@/constants/theme';

export type SupportActionKey = 'preview' | 'download' | 'share' | 'edit' | 'regenerate' | 'duplicate';

type ActionDef = {
  key: SupportActionKey;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
};

const ACTIONS: ActionDef[] = [
  { key: 'preview', label: 'Aperçu', icon: 'eye-outline' },
  { key: 'download', label: 'Télécharger', icon: 'download-outline' },
  { key: 'share', label: 'Partager', icon: 'share-social-outline' },
  { key: 'edit', label: 'Modifier', icon: 'create-outline' },
  { key: 'regenerate', label: 'Régénérer', icon: 'refresh-outline' },
  { key: 'duplicate', label: 'Dupliquer', icon: 'copy-outline' },
];

type Props = {
  onAction: (key: SupportActionKey) => void;
  disabledKeys?: SupportActionKey[];
  busyKey?: SupportActionKey | null;
  compact?: boolean;
};

export function SupportAssetActions({ onAction, disabledKeys = [], busyKey, compact }: Props) {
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
            <Ionicons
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

const styles = StyleSheet.create({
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
});
