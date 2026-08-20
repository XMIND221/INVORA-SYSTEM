import { StyleSheet, Text, View } from 'react-native';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { formatForKind } from '@/lib/support-formats';
import type { SupportKind } from '@/lib/support-formats';
import { colors, fonts, radius,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  kind: SupportKind;
  studioScale?: number;
  label?: string;
};

/** État studio quand aucune photo n'est uploadée — aucun design sans image */
export function SignaturePhotoRequired({
  kind,
  studioScale = 1,
  label = 'Ajoutez votre photo',
}: Props) {
  useTheme();
  const fmt = formatForKind(kind);
  const scale = Math.max(0.08, Math.min(1, studioScale));
  const w = fmt.width * scale;
  const h = fmt.height * scale;

  return (
    <View style={[styles.wrap, { width: w, height: h }]}>
      <View style={styles.inner}>
        <View style={styles.iconRing}>
          <InvoraIcon name="image" size={28} color={colors.mutedForeground} />
        </View>
        <Text style={styles.title}>{label}</Text>
        <Text style={styles.hint}>Étape photo · requis pour l'identité</Text>
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    backgroundColor: `${colors.muted}44`,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  inner: { alignItems: 'center', gap: 8, padding: 24 },
  iconRing: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.foreground,
    textAlign: 'center',
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 10,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
}));
