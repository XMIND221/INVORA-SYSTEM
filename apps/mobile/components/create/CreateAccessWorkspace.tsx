import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CreateAccessAddSheet } from '@/components/create/CreateAccessAddSheet';
import { CreateAccessTypeRow } from '@/components/create/CreateAccessTypeRow';
import { OfficialAccessPass } from '@/components/access-identity/OfficialAccessPass';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIon } from '@/components/invora/IconSymbol';
import {
  accessPassLiveFromDraft,
  accessPassTypeFromLabel,
} from '@/lib/access-identity/from-pass';
import {
  newCustomAccessItem,
  type CreateAccessItem,
} from '@/lib/create-access-flow';
import { hapticLight } from '@/lib/haptics';
import type { ExperienceCreateDraft } from '@/types/experience-create';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type DraftPreview = Pick<
  ExperienceCreateDraft,
  | 'title'
  | 'categoryLabel'
  | 'date'
  | 'time'
  | 'location'
  | 'locationAddress'
  | 'coverUri'
  | 'coverUrl'
  | 'packThemeColor'
  | 'organizer'
>;

type Props = {
  universe: 'inviter' | 'vendre';
  items: CreateAccessItem[];
  defaultQuota: number;
  draft: DraftPreview;
  onChangeItems: (items: CreateAccessItem[]) => void;
};

export function CreateAccessWorkspace({
  universe,
  items,
  defaultQuota,
  draft,
  onChangeItems,
}: Props) {
  const [addOpen, setAddOpen] = useState(false);
  const [focusCode, setFocusCode] = useState<string | null>(null);

  const catalogItems = items
    .filter((i) => !i.custom)
    .sort((a, b) => {
      if (a.enabled !== b.enabled) return a.enabled ? -1 : 1;
      return a.name.localeCompare(b.name, 'fr');
    });
  const customActive = items.filter((i) => i.custom && i.enabled);
  const availableCatalog = items.filter((i) => !i.custom && !i.enabled);
  const activeItems = useMemo(
    () => items.filter((i) => i.enabled && i.quota > 0),
    [items],
  );
  const activeCount = activeItems.length;

  const previewPool = activeItems.length > 0 ? activeItems : catalogItems.slice(0, 1);
  const focusIndex = useMemo(() => {
    if (!previewPool.length) return 0;
    const idx = previewPool.findIndex((i) => i.code === focusCode);
    return idx >= 0 ? idx : 0;
  }, [previewPool, focusCode]);

  const previewItem = previewPool[focusIndex] ?? null;

  useEffect(() => {
    if (!previewPool.length) {
      setFocusCode(null);
      return;
    }
    if (!focusCode || !previewPool.some((i) => i.code === focusCode)) {
      setFocusCode(previewPool[0]!.code);
    }
  }, [previewPool, focusCode]);

  const previewPass = useMemo(() => {
    if (!previewItem) return null;
    return {
      type: accessPassTypeFromLabel(previewItem.code || previewItem.name),
      live: accessPassLiveFromDraft(draft, {
        name: previewItem.name,
        code: previewItem.code || 'invite',
      }),
    };
  }, [draft, previewItem]);

  const canPrev = previewPool.length > 1 && focusIndex > 0;
  const canNext = previewPool.length > 1 && focusIndex < previewPool.length - 1;

  function goPreview(delta: number) {
    const next = Math.max(0, Math.min(previewPool.length - 1, focusIndex + delta));
    const target = previewPool[next];
    if (!target) return;
    hapticLight();
    setFocusCode(target.code);
  }

  function updateItem(index: number, patch: Partial<CreateAccessItem>) {
    onChangeItems(items.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  function activateItem(index: number) {
    const row = items[index];
    if (!row) return;
    updateItem(index, {
      enabled: true,
      quota: row.quota > 0 ? row.quota : defaultQuota,
    });
    setFocusCode(row.code);
  }

  function deactivateItem(index: number) {
    const row = items[index];
    if (!row) return;
    if (row.custom) {
      onChangeItems(items.filter((_, i) => i !== index));
      return;
    }
    updateItem(index, { enabled: false, quota: 0 });
  }

  function addFromCatalog(catalogIndex: number, title: string) {
    const target = availableCatalog[catalogIndex];
    if (!target) return;
    const index = items.findIndex((row) => row.code === target.code);
    if (index < 0) return;
    updateItem(index, {
      enabled: true,
      name: title.trim() || target.name,
      quota: defaultQuota,
    });
    setFocusCode(target.code);
  }

  function addCustom(title: string) {
    const trimmed = title.trim();
    if (!trimmed) return;
    const exists = items.some(
      (i) => i.enabled && i.name.trim().toLowerCase() === trimmed.toLowerCase(),
    );
    if (exists) return;
    const created = newCustomAccessItem(trimmed, defaultQuota, universe);
    onChangeItems([...items, created]);
    setFocusCode(created.code);
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.head}>
        <View style={styles.headCopy}>
          <Text style={styles.stepTitle}>
            {universe === 'inviter' ? 'Accès' : 'Billets'}
          </Text>
          <Text style={styles.stepSub} numberOfLines={1}>
            Activez un type, réglez le quota
            {activeCount > 0 ? ` · ${activeCount} actif${activeCount > 1 ? 's' : ''}` : ''}
          </Text>
        </View>
      </View>

      {/* Aperçu compact + flèches */}
      {previewPass && previewItem ? (
        <View style={styles.previewBlock}>
          <View style={styles.previewRow}>
            <PressableClean
              style={[styles.navBtn, !canPrev && styles.navBtnOff]}
              disabled={!canPrev}
              onPress={() => goPreview(-1)}
              pressedOpacity={0.85}
            >
              <InvoraIon name="chevron-back" size={16} color={canPrev ? colors.accent : colors.textMuted} />
            </PressableClean>

            <View style={styles.previewCard}>
              <OfficialAccessPass type={previewPass.type} live={previewPass.live} size="sm" />
            </View>

            <PressableClean
              style={[styles.navBtn, !canNext && styles.navBtnOff]}
              disabled={!canNext}
              onPress={() => goPreview(1)}
              pressedOpacity={0.85}
            >
              <InvoraIon name="chevron-forward" size={16} color={canNext ? colors.accent : colors.textMuted} />
            </PressableClean>
          </View>

          <Text style={styles.previewMeta} numberOfLines={1}>
            {previewItem.name}
            {previewPool.length > 1 ? ` · ${focusIndex + 1}/${previewPool.length}` : ''}
            {draft.coverUri || draft.coverUrl ? ' · couverture' : ''}
          </Text>

          {activeItems.length > 1 ? (
            <View style={styles.chips}>
              {activeItems.map((item) => {
                const on = item.code === previewItem.code;
                return (
                  <PressableClean
                    key={item.code}
                    style={[styles.chip, on && styles.chipOn]}
                    onPress={() => {
                      hapticLight();
                      setFocusCode(item.code);
                    }}
                    pressedOpacity={0.9}
                  >
                    <Text style={[styles.chipTxt, on && styles.chipTxtOn]} numberOfLines={1}>
                      {item.name}
                    </Text>
                  </PressableClean>
                );
              })}
            </View>
          ) : null}
        </View>
      ) : null}

      <Text style={styles.listLabel}>Types</Text>
      <View style={styles.list}>
        {catalogItems.map((item) => {
          const index = items.findIndex((row) => row.code === item.code);
          if (index < 0) return null;
          const focused = item.code === previewItem?.code && item.enabled;
          return (
            <View key={item.code} style={focused ? styles.rowFocus : undefined}>
              <CreateAccessTypeRow
                item={items[index]!}
                index={index}
                universe={universe}
                onActivate={() => activateItem(index)}
                onDeactivate={() => deactivateItem(index)}
                onChangeName={(name) => updateItem(index, { name })}
                onChangeQuota={(quota) => updateItem(index, { quota })}
                onChangePrice={(price) => updateItem(index, { price })}
              />
            </View>
          );
        })}

        {customActive.map((item) => {
          const index = items.findIndex((row) => row.code === item.code);
          if (index < 0) return null;
          const focused = item.code === previewItem?.code;
          return (
            <View key={item.code} style={focused ? styles.rowFocus : undefined}>
              <CreateAccessTypeRow
                item={items[index]!}
                index={index}
                universe={universe}
                onActivate={() => activateItem(index)}
                onDeactivate={() => deactivateItem(index)}
                onChangeName={(name) => updateItem(index, { name })}
                onChangeQuota={(quota) => updateItem(index, { quota })}
                onChangePrice={(price) => updateItem(index, { price })}
              />
            </View>
          );
        })}
      </View>

      <PressableClean
        style={styles.addTrigger}
        onPress={() => setAddOpen(true)}
        pressedOpacity={0.92}
      >
        <InvoraIon name="add" size={16} color={colors.accent} />
        <Text style={styles.addTriggerTxt}>Ajouter un type</Text>
        <InvoraIon name="chevron-forward" size={14} color={colors.textMuted} />
      </PressableClean>

      <CreateAccessAddSheet
        visible={addOpen}
        availableItems={availableCatalog}
        onClose={() => setAddOpen(false)}
        onAddCatalog={addFromCatalog}
        onAddCustom={addCustom}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.md,
  },
  head: {
    gap: 4,
  },
  headCopy: {
    gap: 4,
  },
  stepTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: -0.35,
    color: colors.textPrimary,
  },
  stepSub: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  previewBlock: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    gap: spacing.xs,
  },
  previewCard: {
    flex: 1,
    alignItems: 'center',
  },
  navBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: `${colors.accent}66`,
    backgroundColor: colors.accentSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBtnOff: {
    opacity: 0.35,
    borderColor: colors.border,
    backgroundColor: colors.bgBase,
  },
  previewMeta: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: spacing.xs,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgBase,
    maxWidth: 120,
  },
  chipOn: {
    borderColor: `${colors.accent}8C`,
    backgroundColor: colors.accentSubtle,
  },
  chipTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    color: colors.textSecondary,
  },
  chipTxtOn: {
    color: colors.accentText,
  },
  listLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.textMuted,
    marginBottom: -spacing.xs,
  },
  list: {
    gap: spacing.xs,
  },
  rowFocus: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: `${colors.accent}59`,
  },
  addTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  addTriggerTxt: {
    flex: 1,
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.foreground,
  },
});
