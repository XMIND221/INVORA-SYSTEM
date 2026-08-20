import { useState } from 'react';
import { Text, View } from 'react-native';
import { CreateAccessAddSheet } from '@/components/create/CreateAccessAddSheet';
import { CreateAccessTypeRow } from '@/components/create/CreateAccessTypeRow';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIon } from '@/components/invora/IconSymbol';
import {
  compareCreateAccessItems,
  hasConfiguredGuestAccess,
  newCustomAccessItem,
  type CreateAccessItem,
} from '@/lib/create-access-flow';
import { formatFcfa, totalPriceForCredits } from '@/lib/invora-credits';
import type { ExperienceCreateDraft } from '@/types/experience-create';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type DraftPreview = Pick<
  ExperienceCreateDraft,
  | 'title'
  | 'categoryLabel'
  | 'date'
  | 'time'
  | 'location'
  | 'locationAddress'
  | 'packThemeColor'
  | 'organizer'
>;

type Props = {
  universe: 'inviter' | 'vendre';
  items: CreateAccessItem[];
  draft: DraftPreview;
  onChangeItems: (items: CreateAccessItem[]) => void;
};

export function CreateAccessWorkspace({
  universe,
  items,
  draft: _draft,
  onChangeItems,
}: Props) {
  useTheme();
  const [addOpen, setAddOpen] = useState(false);

  const catalogItems = items
    .filter((i) => !i.custom)
    .slice()
    .sort(compareCreateAccessItems);
  const customActive = items.filter((i) => i.custom && i.enabled);
  const availableCatalog = items
    .filter((i) => !i.custom && !i.enabled)
    .slice()
    .sort(compareCreateAccessItems);

  const configuredItems = items.filter((i) => i.enabled && i.quota > 0);
  const totalPlaces = configuredItems.reduce((s, i) => s + i.quota, 0);
  const activeCount = configuredItems.length;
  const ready = hasConfiguredGuestAccess(items);

  const totalPriceFcfa =
    universe === 'vendre'
      ? configuredItems.reduce((s, i) => s + i.quota * Math.max(0, i.price ?? 0), 0)
      : totalPriceForCredits(totalPlaces);

  const creditsNeeded = totalPlaces; // 1 place = 1 crédit
  const unitHint =
    universe === 'inviter' && totalPlaces > 0
      ? `1 place = 1 crédit · ${formatFcfa(Math.round(totalPriceFcfa / totalPlaces))}/crédit`
      : null;

  function updateItem(index: number, patch: Partial<CreateAccessItem>) {
    onChangeItems(items.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  function activateItem(index: number) {
    const row = items[index];
    if (!row) return;
    updateItem(index, {
      enabled: true,
      quota: row.quota > 0 ? row.quota : 0,
    });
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
      quota: 0,
    });
  }

  function addCustom(title: string) {
    const trimmed = title.trim();
    if (!trimmed) return;
    const exists = items.some(
      (i) => i.enabled && i.name.trim().toLowerCase() === trimmed.toLowerCase(),
    );
    if (exists) return;
    const created = newCustomAccessItem(trimmed, 0, universe);
    onChangeItems([...items, created]);
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.head}>
        <Text style={styles.stepTitle}>
          {universe === 'inviter' ? 'Accès invités' : 'Billets'}
        </Text>
        <Text style={styles.stepSub}>
          {universe === 'inviter'
            ? 'Obligatoire : activez au moins un type (Invité en premier) et fixez le nombre de places.'
            : 'Obligatoire : activez vos tarifs et fixez stock + prix pour chaque type.'}
        </Text>
      </View>

      <View style={[styles.summary, ready ? styles.summaryReady : styles.summaryIdle]}>
        <View style={styles.summaryCol}>
          <Text style={styles.summaryValue}>{String(totalPlaces)}</Text>
          <Text style={styles.summaryLabel}>places</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryCol}>
          <Text style={styles.summaryValue}>{String(activeCount)}</Text>
          <Text style={styles.summaryLabel}>type{activeCount > 1 ? 's' : ''}</Text>
        </View>
        <View style={styles.summaryPrice}>
          <Text style={styles.summaryPriceLabel}>
            {universe === 'inviter' ? 'Estimation' : 'Total'}
          </Text>
          <Text style={[styles.summaryPriceValue, ready && styles.summaryPriceReady]}>
            {totalPlaces > 0
              ? universe === 'inviter'
                ? `${creditsNeeded} cr.`
                : formatFcfa(totalPriceFcfa)
              : '—'}
          </Text>
          {universe === 'inviter' && totalPlaces > 0 ? (
            <Text style={styles.summaryPriceHint}>{formatFcfa(totalPriceFcfa)}</Text>
          ) : null}
          {unitHint ? <Text style={styles.summaryPriceHint}>{unitHint}</Text> : null}
        </View>
      </View>

      {universe === 'inviter' && ready ? (
        <Text style={styles.estimateNote}>
          Estimation grille INVORA — achetez les crédits dans Compte → Crédits. À la publication,
          les places sont réservées (hold). 1 crédit est consommé quand l’invité réclame son accès.
        </Text>
      ) : null}

      {!ready ? (
        <View style={styles.mandatoryHint}>
          <InvoraIon name="information-circle" size={16} color={colors.goldSoft} />
          <Text style={styles.mandatoryTxt}>
            Appuyez sur Activer, puis réglez le nombre d’accès. L’estimation se met à jour en direct.
          </Text>
        </View>
      ) : null}

      <Text style={styles.listLabel}>Types d’accès</Text>
      <View style={styles.list}>
        {catalogItems.map((item) => {
          const index = items.findIndex((row) => row.code === item.code);
          if (index < 0) return null;
          return (
            <CreateAccessTypeRow
              key={item.code}
              item={items[index]!}
              index={index}
              universe={universe}
              focused={item.enabled}
              onActivate={() => activateItem(index)}
              onDeactivate={() => deactivateItem(index)}
              onChangeName={(name) => updateItem(index, { name })}
              onChangeQuota={(quota) =>
                updateItem(index, {
                  quota,
                  enabled: quota > 0 ? true : items[index]!.enabled,
                })
              }
              onChangePrice={(price) => updateItem(index, { price })}
            />
          );
        })}

        {customActive.map((item) => {
          const index = items.findIndex((row) => row.code === item.code);
          if (index < 0) return null;
          return (
            <CreateAccessTypeRow
              key={item.code}
              item={items[index]!}
              index={index}
              universe={universe}
              focused
              onActivate={() => activateItem(index)}
              onDeactivate={() => deactivateItem(index)}
              onChangeName={(name) => updateItem(index, { name })}
              onChangeQuota={(quota) => updateItem(index, { quota })}
              onChangePrice={(price) => updateItem(index, { price })}
            />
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

const styles = createThemedStyles(() => ({
  wrap: {
    gap: spacing.md,
  },
  head: {
    gap: 6,
  },
  stepTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 26,
    lineHeight: 30,
    letterSpacing: -0.4,
    color: colors.textPrimary,
  },
  stepSub: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  summaryIdle: {
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  summaryReady: {
    borderColor: `${colors.gold}66`,
    backgroundColor: colors.accentSubtle,
  },
  summaryCol: {
    alignItems: 'center',
    minWidth: 56,
  },
  summaryValue: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 22,
    color: colors.foreground,
  },
  summaryLabel: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  summaryDivider: {
    width: 1,
    height: 28,
    backgroundColor: colors.border,
  },
  summaryPrice: {
    flex: 1,
    alignItems: 'flex-end',
    gap: 2,
  },
  summaryPriceLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  summaryPriceValue: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: colors.textMuted,
  },
  summaryPriceReady: {
    color: colors.goldSoft,
  },
  summaryPriceHint: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.textMuted,
  },
  estimateNote: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textMuted,
  },
  mandatoryHint: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: `${colors.gold}14`,
    borderWidth: 1,
    borderColor: `${colors.gold}33`,
  },
  mandatoryTxt: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  listLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textMuted,
    marginBottom: -spacing.xs,
  },
  list: {
    gap: spacing.sm,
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
}));
