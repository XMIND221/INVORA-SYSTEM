import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import type { CreativeAsset } from '@/types/creative';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  asset: CreativeAsset;
  onDownload: () => void;
  downloading?: boolean;
};

export function KitAssetRow({ asset, onDownload, downloading }: Props) {
  useTheme();
  const icon =
    asset.format === 'pdf' ? ('document' as const) : ('image' as const);
  const size =
    asset.widthPx && asset.heightPx ? `${asset.widthPx}×${asset.heightPx}` : asset.format.toUpperCase();

  return (
    <PressableClean
      style={[styles.row, downloading && styles.rowBusy]}
      onPress={onDownload}
      disabled={downloading}
      pressedOpacity={0.9}
    >
      <View style={styles.iconWrap}>
        <InvoraIcon name={icon} size={18} color={colors.foreground} />
      </View>
      <View style={styles.body}>
        <Text style={styles.label}>{asset.label}</Text>
        <Text style={styles.meta}>
          {size} · {asset.format.toUpperCase()} HD
        </Text>
      </View>
      <InvoraIcon name="download" size={18} color={colors.mutedForeground} />
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  rowBusy: { opacity: 0.5 },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1 },
  label: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  meta: { marginTop: 2, fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
}));
