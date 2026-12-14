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
import { PressableClean } from '@/components/PressableClean';
import { InvoraIon } from '@/components/invora/IconSymbol';
import { accessTypeTheme } from '@/lib/access-type-theme';
import type { CreateAccessItem } from '@/lib/create-access-flow';
import { fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export const ACCESS_CUSTOM_SUGGESTIONS = [
  "Table d'honneur",
  'Orateurs',
  'Partenaires',
  'Bénévoles',
  'Protocolaires',
] as const;

/**
 * Même univers que la carte récapitulatif d’où part le bouton « Créer un ou plusieurs accès » :
 * fond encre, texte ivoire, accent lavande. Chaque type garde seulement un point de sa couleur.
 */
const INK = '#15171C';
const IVORY = '#F6F3EC';
const IVORY_SOFT = 'rgba(246,243,236,0.62)';
const IVORY_FAINT = 'rgba(246,243,236,0.4)';
const LAVENDER = '#B9A6F7';
const LAVENDER_SOFT = '#CFC3FA';
const ROW_BG = 'rgba(255,255,255,0.05)';
const ROW_BORDER = 'rgba(255,255,255,0.09)';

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
          <Text style={styles.eyebrow}>NOUVEAUX ACCÈS</Text>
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
                  <InvoraIon name="remove" size={16} color={IVORY} />
                </PressableClean>
                <Text style={styles.qtyValue}>{defaultQty}</Text>
                <PressableClean
                  style={styles.qtyBtn}
                  onPress={() => setDefaultQty((q) => q + 1)}
                  pressedOpacity={0.85}
                >
                  <InvoraIon name="add" size={16} color={IVORY} />
                </PressableClean>
              </View>
            </View>
          ) : null}

          {selectedCount === 0 || !showDefaultQty ? (
            <TextInput
              style={styles.titleInput}
              value={title}
              placeholder="Titre personnalisé (optionnel)"
              placeholderTextColor={IVORY_FAINT}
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
                <Text style={styles.groupLabel}>Catalogue · plusieurs choix possibles</Text>
                {availableItems.map((item, index) => {
                  const theme = accessTypeTheme(item.code, index);
                  const selected = selectedCodes.has(item.code);
                  return (
                    <PressableClean
                      key={item.code}
                      onPress={() => toggleCatalog(item.code)}
                      pressedOpacity={0.92}
                    >
                      <View style={[styles.suggestionRow, selected && styles.suggestionRowOn]}>
                        <View style={[styles.typeDot, { backgroundColor: theme.accent }]} />
                        <Text style={styles.suggestionLabel} numberOfLines={1}>
                          {item.name}
                        </Text>
                        <View style={[styles.checkBox, selected && styles.checkBoxOn]}>
                          {selected ? <InvoraIon name="checkmark" size={12} color={INK} /> : null}
                        </View>
                      </View>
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
                  <InvoraIon name="chevron-forward" size={14} color={IVORY_FAINT} />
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
    backgroundColor: 'rgba(8,9,12,0.55)',
  },
  sheet: {
    maxHeight: '80%',
    backgroundColor: INK,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: 'rgba(185,166,247,0.22)',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    gap: spacing.sm,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(246,243,236,0.22)',
    marginBottom: spacing.xs,
  },
  eyebrow: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 1.6,
    color: LAVENDER,
  },
  sheetTitle: {
    marginTop: -4,
    fontFamily: fonts.displaySemiBold,
    fontSize: 24,
    lineHeight: 29,
    letterSpacing: -0.4,
    color: IVORY,
  },
  sheetHint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: IVORY_SOFT,
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: ROW_BORDER,
    backgroundColor: ROW_BG,
  },
  qtyLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: IVORY,
  },
  qtyControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  qtyBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: ROW_BORDER,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  qtyValue: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    minWidth: 28,
    textAlign: 'center',
    color: IVORY,
  },
  titleInput: {
    minHeight: 46,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: ROW_BORDER,
    backgroundColor: ROW_BG,
    paddingHorizontal: spacing.md,
    fontFamily: fonts.sans,
    fontSize: 14,
    color: IVORY,
  },
  list: { maxHeight: 320 },
  listContent: { gap: 6, paddingBottom: spacing.xs },
  groupLabel: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: IVORY_FAINT,
    marginTop: spacing.sm,
    marginBottom: 2,
  },
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: ROW_BORDER,
    backgroundColor: ROW_BG,
  },
  suggestionRowOn: {
    borderColor: LAVENDER,
    backgroundColor: 'rgba(185,166,247,0.14)',
  },
  typeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  checkBox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: 'rgba(246,243,236,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBoxOn: {
    backgroundColor: LAVENDER_SOFT,
    borderColor: LAVENDER_SOFT,
  },
  suggestionLabel: {
    flex: 1,
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: IVORY,
  },
  ideaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(246,243,236,0.16)',
  },
  ideaLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    color: IVORY_SOFT,
  },
  addBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
    borderRadius: 999,
    backgroundColor: LAVENDER_SOFT,
    marginTop: spacing.xs,
  },
  addBtnDisabled: { opacity: 0.4 },
  addBtnTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: '#1A1408',
  },
}));
