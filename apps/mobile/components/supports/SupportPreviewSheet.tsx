import { Modal, StyleSheet, Text, View } from 'react-native';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { SupportDocumentPreview } from '@/components/supports/SupportDocumentPreview';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import type { InvoraSupportSpec } from '@/lib/invora-support-catalog';
import type { InvoraSupportDocumentProps } from '@/components/invora-card/InvoraSupportDocument';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  visible: boolean;
  support: InvoraSupportSpec | null;
  document: InvoraSupportDocumentProps | null;
  onClose: () => void;
  onRegenerate: () => void;
  onRegister?: () => void;
};

export function SupportPreviewSheet({
  visible,
  support,
  document,
  onClose,
  onRegenerate,
  onRegister,
}: Props) {
  useTheme();
  if (!support || !document) return null;

  const maxHeight = support.documentKind === 'team_badge' ? 320 : 400;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={styles.wrap}>
        <View style={styles.header}>
          <View style={styles.headerCopy}>
            <SectionEyebrow>Aperçu</SectionEyebrow>
            <Text style={styles.title}>{support.label}</Text>
            <Text style={styles.sub}>{support.structureLabel}</Text>
          </View>
          <PressableClean onPress={onClose} style={styles.closeBtn} pressedOpacity={0.85}>
            <InvoraIcon name="close" size={22} color={colors.foreground} />
          </PressableClean>
        </View>

        <View style={styles.metaRow}>
          <MetaChip label="Format" value={support.formatLabel} />
          <MetaChip label="Identité" value="Héritée · Mother Card" />
        </View>

        <SupportDocumentPreview {...document} maxHeight={maxHeight} />

        <Text style={styles.sampleHint}>
          Modèle de référence · {support.sampleName}
          {support.sampleReference ? ` · ${support.sampleReference}` : ''}
        </Text>

        <View style={styles.actions}>
          {onRegister ? (
            <CtaButton label={`Enregistrer · ${support.roleLabel}`} onPress={onRegister} />
          ) : null}
          <CtaButton label="Synchroniser depuis la Mother Card" variant="secondary" onPress={onRegenerate} />
          <CtaButton label="Fermer" variant="ghost" onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}

function MetaChip({ label, value }: { label: string; value: string }) {
  useTheme();
  return (
    <View style={styles.chip}>
      <Text style={styles.chipLabel}>{label}</Text>
      <Text style={styles.chipValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { flex: 1, backgroundColor: colors.background, padding: spacing.md, gap: spacing.md },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  headerCopy: { flex: 1, gap: 4 },
  title: { fontFamily: fonts.sansSemiBold, fontSize: 18, color: colors.foreground },
  sub: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, color: colors.mutedForeground },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaRow: { flexDirection: 'row', gap: spacing.sm },
  chip: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.sm,
    backgroundColor: colors.card,
    gap: 2,
  },
  chipLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  chipValue: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.foreground },
  sampleHint: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
  actions: { gap: spacing.sm, marginTop: 'auto' },
}));
