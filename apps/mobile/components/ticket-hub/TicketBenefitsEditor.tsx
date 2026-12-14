import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { InvoraFieldLabel } from '@/components/ux/InvoraFieldLabel';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { PressableClean } from '@/components/PressableClean';
import type { TicketBenefit } from '@/lib/ticket-type-presets';
import { randomUUID } from '@/lib/random-id';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  benefits: TicketBenefit[];
  onChange: (benefits: TicketBenefit[]) => void;
  readOnly?: boolean;
  /** Libellé titre — défaut événement ; lieu = « Inclus avec ce billet ». */
  title?: string;
  addLabel?: string;
  /** Aide courte sous le titre. */
  hint?: string;
};

export function TicketBenefitsEditor({
  benefits,
  onChange,
  readOnly,
  title = 'Accès inclus',
  addLabel = 'Ajouter un détail',
  hint = 'Chaque ligne est un champ texte. Ex. : Entrée, Vestiaire, Visite guidée.',
}: Props) {
  useTheme();
  const [focusId, setFocusId] = useState<string | null>(null);
  const inputRefs = useRef<Record<string, React.ComponentRef<typeof TextInput> | null>>({});

  useEffect(() => {
    if (!focusId) return;
    const t = setTimeout(() => {
      inputRefs.current[focusId]?.focus();
      setFocusId(null);
    }, 40);
    return () => clearTimeout(t);
  }, [focusId, benefits]);

  function toggle(id: string) {
    if (readOnly) return;
    onChange(benefits.map((b) => (b.id === id ? { ...b, included: !b.included } : b)));
  }

  function updateLabel(id: string, label: string) {
    if (readOnly) return;
    onChange(benefits.map((b) => (b.id === id ? { ...b, label } : b)));
  }

  function removeBenefit(id: string) {
    if (readOnly) return;
    onChange(benefits.filter((b) => b.id !== id));
  }

  function addBenefit() {
    if (readOnly) return;
    const id = randomUUID();
    onChange([...benefits, { id, label: '', included: true }]);
    setFocusId(id);
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>{title}</Text>
      {!readOnly ? <Text style={styles.hint}>{hint}</Text> : null}

      {benefits.length === 0 && !readOnly ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>Aucun détail pour l’instant</Text>
          <Text style={styles.emptyBody}>
            Appuyez ci-dessous, puis tapez le texte dans le champ (ce n’est pas un bouton figé).
          </Text>
        </View>
      ) : null}

      {benefits.map((b, index) => (
        <View key={b.id} style={styles.rowCard}>
          <InvoraFieldLabel>{`Détail ${index + 1}`}</InvoraFieldLabel>
          <View style={styles.row}>
            {!readOnly ? (
              <PressableClean
                style={styles.check}
                onPress={() => toggle(b.id)}
                pressedOpacity={0.88}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: b.included }}
                accessibilityLabel={b.included ? 'Inclus' : 'Non inclus'}
              >
                <InvoraIcon
                  name={b.included ? 'checkmark-circle' : 'ellipse'}
                  size={22}
                  color={b.included ? '#22C55E' : colors.mutedForeground}
                />
              </PressableClean>
            ) : null}

            {readOnly ? (
              <Text style={[styles.label, !b.included && styles.labelOff]}>{b.label || '—'}</Text>
            ) : (
              <TextInput
                ref={(ref) => {
                  inputRefs.current[b.id] = ref;
                }}
                value={b.label}
                onChangeText={(text) => updateLabel(b.id, text)}
                style={[styles.input, !b.included && styles.inputOff]}
                placeholder="Écrivez ici… Ex. Entrée"
                placeholderTextColor={colors.mutedForeground}
                returnKeyType="done"
                accessibilityLabel={`Détail ${index + 1}`}
              />
            )}

            {!readOnly ? (
              <PressableClean
                style={styles.removeBtn}
                onPress={() => removeBenefit(b.id)}
                pressedOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel="Supprimer ce détail"
                hitSlop={8}
              >
                <InvoraIcon name="close" size={16} color={colors.mutedForeground} />
              </PressableClean>
            ) : null}
          </View>
          {!readOnly ? (
            <Text style={styles.rowHint}>
              {b.included ? 'Inclus avec le billet' : 'Masqué — tapez la coche pour réactiver'}
            </Text>
          ) : null}
        </View>
      ))}

      {!readOnly ? (
        <PressableClean
          style={styles.addBtn}
          onPress={addBenefit}
          pressedOpacity={0.88}
          accessibilityRole="button"
          accessibilityLabel={addLabel}
        >
          <InvoraIcon name="add" size={18} color={colors.textOnAccent} />
          <Text style={styles.addLabel}>{addLabel}</Text>
        </PressableClean>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  title: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  emptyBox: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 6,
    backgroundColor: colors.surface,
  },
  emptyTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.textPrimary,
  },
  emptyBody: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  rowCard: {
    gap: 6,
    paddingBottom: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  fieldLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.1,
    color: colors.textPrimary,
    textAlign: 'left',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  check: { padding: 2 },
  label: { fontFamily: fonts.sans, fontSize: 15, color: colors.foreground, flex: 1 },
  labelOff: { color: colors.mutedForeground, textDecorationLine: 'line-through' },
  input: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.foreground,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: 12,
    minHeight: 46,
  },
  inputOff: {
    opacity: 0.55,
  },
  rowHint: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mutedForeground,
    marginLeft: 30,
  },
  removeBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: spacing.xs,
    minHeight: 46,
    borderRadius: radius.md,
    backgroundColor: colors.button,
    paddingHorizontal: spacing.md,
  },
  addLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.buttonText,
  },
}));
