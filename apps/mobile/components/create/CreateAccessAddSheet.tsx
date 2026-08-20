import { useEffect, useState } from 'react';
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
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export const ACCESS_CUSTOM_SUGGESTIONS = [
  "Table d'honneur",
  'Orateurs',
  'Partenaires',
  'Bénévoles',
  'Protocolaires',
] as const;

type Props = {
  visible: boolean;
  availableItems: CreateAccessItem[];
  onClose: () => void;
  onAddCatalog: (index: number, title: string) => void;
  onAddCustom: (title: string) => void;
};

export function CreateAccessAddSheet({
  visible,
  availableItems,
  onClose,
  onAddCatalog,
  onAddCustom,
}: Props) {
  useTheme();
  const insets = useSafeAreaInsets();
  const [title, setTitle] = useState('');
  const [pickedCatalogIndex, setPickedCatalogIndex] = useState<number | null>(null);

  useEffect(() => {
    if (visible) {
      setTitle('');
      setPickedCatalogIndex(null);
    }
  }, [visible]);

  function pickCatalog(item: CreateAccessItem) {
    const index = availableItems.findIndex((row) => row.code === item.code);
    if (index < 0) return;
    setPickedCatalogIndex(index);
    setTitle(item.name);
  }

  function pickSuggestion(label: string) {
    setPickedCatalogIndex(null);
    setTitle(label);
  }

  function confirmAdd() {
    const trimmed = title.trim();
    if (!trimmed) return;
    if (pickedCatalogIndex !== null) {
      onAddCatalog(pickedCatalogIndex, trimmed);
    } else {
      onAddCustom(trimmed);
    }
    onClose();
  }

  const canAdd = Boolean(title.trim());

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
          <View style={styles.handle} />
          <Text style={styles.sheetTitle}>Ajouter un type</Text>
          <Text style={styles.sheetHint}>Choisissez une suggestion ou personnalisez le titre.</Text>

          <TextInput
            style={styles.titleInput}
            value={title}
            placeholder="Titre du type d'accès"
            placeholderTextColor={colors.mutedForeground}
            onChangeText={(v) => {
              setTitle(v);
              if (pickedCatalogIndex !== null) {
                const base = availableItems[pickedCatalogIndex]?.name ?? '';
                if (v.trim() !== base.trim()) setPickedCatalogIndex(null);
              }
            }}
            returnKeyType="done"
            onSubmitEditing={canAdd ? confirmAdd : undefined}
          />

          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {availableItems.length > 0 ? (
              <>
                <Text style={styles.groupLabel}>Suggestions catégorie</Text>
                {availableItems.map((item, index) => {
                  const theme = accessTypeTheme(item.code, index);
                  const selected = pickedCatalogIndex === index;
                  return (
                    <PressableClean
                      key={item.code}
                      onPress={() => pickCatalog(item)}
                      pressedOpacity={0.92}
                    >
                      <LinearGradient
                        colors={[...theme.gradient]}
                        style={[styles.suggestionRow, { borderColor: selected ? theme.accent : theme.border }]}
                      >
                        <View style={[styles.suggestionDot, { backgroundColor: theme.accent }]} />
                        <Text style={[styles.suggestionLabel, { color: theme.accent }]} numberOfLines={1}>
                          {item.name}
                        </Text>
                        {selected ? (
                          <InvoraIon name="checkmark" size={14} color={theme.accent} />
                        ) : null}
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
            <Text style={styles.addBtnTxt}>Ajouter</Text>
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
    maxHeight: '72%',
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
  list: { maxHeight: 260 },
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
  suggestionDot: { width: 6, height: 6, borderRadius: 3 },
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
