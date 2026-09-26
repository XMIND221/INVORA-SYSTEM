import { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIon } from '@/components/invora/IconSymbol';
import { accessTypeTheme } from '@/lib/access-type-theme';
import type { CreateAccessItem } from '@/lib/create-access-flow';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export const ACCESS_CUSTOM_SUGGESTIONS = [
  "Table d'honneur",
  'Orateurs',
  'Partenaires',
  'Bénévoles',
  'Protocolaires',
] as const;

export type AccessCatalogBatchEntry = { code: string; title: string };

type Props = {
  visible: boolean;
  availableItems: CreateAccessItem[];
  onClose: () => void;
  onAddCatalog: (index: number, title: string) => void;
  onAddCatalogBatch: (entries: AccessCatalogBatchEntry[], defaultQty: number) => void;
  onAddCustom: (title: string) => void;
  /** Affiche le sélecteur de quantité par défaut (création + post-publication). */
  showDefaultQty?: boolean;
  initialDefaultQty?: number;
};

export function CreateAccessAddSheet({
  visible,
  availableItems,
  onClose,
  onAddCatalog,
  onAddCatalogBatch,
  onAddCustom,
  showDefaultQty = false,
  initialDefaultQty = 10,
}: Props) {
  useTheme();
  const insets = useSafeAreaInsets();
  const [title, setTitle] = useState('');
  const [selectedCodes, setSelectedCodes] = useState<Set<string>>(new Set());
  const [defaultQty, setDefaultQty] = useState(initialDefaultQty);

  useEffect(() => {
    if (visible) {
      setTitle('');
      setSelectedCodes(new Set());
      setDefaultQty(initialDefaultQty);
    }
  }, [visible, initialDefaultQty]);

  const selectedCount = selectedCodes.size;

  const selectedEntries = useMemo(
    () =>
      availableItems
        .filter((item) => selectedCodes.has(item.code))
        .map((item) => ({ code: item.code, title: item.name })),
    [availableItems, selectedCodes],
  );

  function toggleCatalog(code: string) {
    setSelectedCodes((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
    setTitle('');
  }

  function pickSuggestion(label: string) {
    setSelectedCodes(new Set());
    setTitle(label);
  }

  function confirmAdd() {
    if (selectedCount > 0) {
      onAddCatalogBatch(selectedEntries, Math.max(1, defaultQty));
      onClose();
      return;
    }
    const trimmed = title.trim();
    if (!trimmed) return;
    const catalogIndex = availableItems.findIndex(
      (item) => item.name.trim().toLowerCase() === trimmed.toLowerCase(),
    );
    if (catalogIndex >= 0) {
      onAddCatalog(catalogIndex, trimmed);
    } else {
      onAddCustom(trimmed);
    }
    onClose();
  }

  const canAdd = selectedCount > 0 || Boolean(title.trim());
  const addLabel =
    selectedCount > 1
      ? `Ajouter ${selectedCount} accès`
      : selectedCount === 1
        ? 'Ajouter 1 accès'
        : title.trim()
          ? 'Ajouter'
          : 'Choisir au moins un type';

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
          <View style={styles.handle} />
          <Text style={styles.sheetTitle}>Créer un ou plusieurs accès</Text>
          <Text style={styles.sheetHint}>
            Cochez un ou plusieurs types — adulte, enfant, famille, etc. — ou saisissez un titre
            personnalisé.
          </Text>

          {showDefaultQty && selectedCount > 0 ? (
            <View style={styles.qtyRow}>
              <Text style={styles.qtyLabel}>Quantité par défaut</Text>
              <View style={styles.qtyControls}>
                <PressableClean
                  style={styles.qtyBtn}
                  onPress={() => setDefaultQty((q) => Math.max(1, q - 1))}
                  pressedOpacity={0.85}
                >
                  <InvoraIon name="remove" size={16} color={colors.foreground} />
                </PressableClean>
                <Text style={styles.qtyValue}>{defaultQty}</Text>
                <PressableClean
                  style={styles.qtyBtn}
                  onPress={() => setDefaultQty((q) => q + 1)}
                  pressedOpacity={0.85}
                >
                  <InvoraIon name="add" size={16} color={colors.foreground} />
                </PressableClean>
              </View>
            </View>
          ) : null}

          {selectedCount === 0 || !showDefaultQty ? (
            <TextInput
              style={styles.titleInput}
              value={title}
              placeholder="Titre personnalisé (optionnel)"
              placeholderTextColor={colors.mutedForeground}
              onChangeText={setTitle}
              returnKeyType="done"
              onSubmitEditing={canAdd ? confirmAdd : undefined}
            />
          ) : null}

          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {availableItems.length > 0 ? (
              <>
                <Text style={styles.groupLabel}>Catalogue — sélection multiple</Text>
                {availableItems.map((item, index) => {
                  const theme = accessTypeTheme(item.code, index);
                  const selected = selectedCodes.has(item.code);
                  return (
                    <PressableClean
                      key={item.code}
                      onPress={() => toggleCatalog(item.code)}
                      pressedOpacity={0.92}
                    >
                      <LinearGradient
                        colors={[...theme.gradient]}
                        style={[styles.suggestionRow, { borderColor: selected ? theme.accent : theme.border }]}
                      >
                        <View
                          style={[
                            styles.checkBox,
                            selected && { backgroundColor: theme.accent, borderColor: theme.accent },
                          ]}
                        >
                          {selected ? (
                            <InvoraIon name="checkmark" size={12} color={colors.background} />
                          ) : null}
                        </View>
                        <Text style={[styles.suggestionLabel, { color: theme.accent }]} numberOfLines={1}>
                          {item.name}
                        </Text>
                      </LinearGradient>
                    </PressableClean>
                  );
                })}
              </>
            ) : null}

            <Text style={styles.groupLabel}>Autres idées</Text>
            {ACCESS_CUSTOM_SUGGESTIONS.map((label) => (
              <PressableClean key={label} onPress={() => pickSuggestion(label)} pressedOpacity={0.9}>
                <View style={styles.ideaRow}>
                  <Text style={styles.ideaLabel}>{label}</Text>
                  <InvoraIon name="chevron-forward" size={14} color={colors.mutedForeground} />
                </View>
              </PressableClean>
            ))}
          </ScrollView>

          <PressableClean
            style={[styles.addBtn, !canAdd && styles.addBtnDisabled]}
            onPress={confirmAdd}
            disabled={!canAdd}
            pressedOpacity={0.9}
          >
            <Text style={styles.addBtnTxt}>{addLabel}</Text>
          </PressableClean>
        </View>
      </View>
    </Modal>
  );
}

const styles = createThemedStyles(() => ({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheet: {
    maxHeight: '78%',
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    gap: spacing.sm,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginBottom: spacing.xs,
  },
  sheetTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 17,
    color: colors.foreground,
  },
  sheetHint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
    marginTop: -4,
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface2,
  },
  qtyLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.foreground,
  },
  qtyControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  qtyBtn: {
    width: 32,
    height: 32,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  qtyValue: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    minWidth: 28,
    textAlign: 'center',
    color: colors.foreground,
  },
  titleInput: {
    minHeight: 42,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface2,
    paddingHorizontal: spacing.md,
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.foreground,
  },
  list: { maxHeight: 300 },
  listContent: { gap: 6, paddingBottom: spacing.xs },
  groupLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    marginTop: spacing.xs,
  },
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 8,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  checkBox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  suggestionLabel: {
    flex: 1,
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
  },
  ideaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface2,
  },
  ideaLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.foreground,
  },
  addBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    borderRadius: radius.lg,
    backgroundColor: colors.accent,
    marginTop: spacing.xs,
  },
  addBtnDisabled: { opacity: 0.45 },
  addBtnTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.background,
  },
}));
