import { useState } from 'react';
import { Text, View } from 'react-native';
import { AccessTeamPanel } from '@/components/create/AccessTeamPanel';
import { CreateAccessAddSheet, type AccessCatalogBatchEntry } from '@/components/create/CreateAccessAddSheet';
import { CreateAccessTypeRow } from '@/components/create/CreateAccessTypeRow';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIon } from '@/components/invora/IconSymbol';
import type { AccessTypeItem } from '@/lib/access-types';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import {
  applyTeamRoleQuantity,
  compareCreateAccessItems,
  defaultQuotaForCreateItem,
  hasConfiguredGuestAccess,
  newCustomAccessItem,
  type CreateAccessItem,
} from '@/lib/create-access-flow';
import {
  formatFcfa,
  inviterBilledCredits,
  pricePerCreditForQuantity,
  scannerSeatTariff,
  totalPriceForCredits,
} from '@/lib/invora-credits';
import { hapticLight, hapticSelection } from '@/lib/haptics';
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

type AccessPaneId = 'types' | 'scanner' | 'badges';

const ACCESS_PANES: { id: AccessPaneId; label: string }[] = [
  { id: 'types', label: 'Types d’accès' },
  { id: 'scanner', label: 'Scanner' },
  { id: 'badges', label: 'Badges équipe' },
];

type Props = {
  universe: 'inviter' | 'vendre';
  items: CreateAccessItem[];
  draft: DraftPreview;
  onChangeItems: (items: CreateAccessItem[]) => void;
  categorySlug?: CreativeCategorySlug | string;
  teamRoles?: AccessTypeItem[];
  onChangeTeam?: (roles: AccessTypeItem[]) => void;
};

export function CreateAccessWorkspace({
  universe,
  items,
  draft: _draft,
  onChangeItems,
  categorySlug,
  teamRoles,
  onChangeTeam,
}: Props) {
  useTheme();
  const [addOpen, setAddOpen] = useState(false);
  const [pane, setPane] = useState<AccessPaneId>('types');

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

  function updateItem(index: number, patch: Partial<CreateAccessItem>) {
    onChangeItems(items.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  function activateItem(index: number) {
    const row = items[index];
    if (!row) return;
    updateItem(index, {
      enabled: true,
      quota: defaultQuotaForCreateItem(row),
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
      quota: defaultQuotaForCreateItem(target),
    });
  }

  function addFromCatalogBatch(entries: AccessCatalogBatchEntry[], defaultQty: number) {
    const fallback = Math.max(1, defaultQty);
    let next = items;
    for (const entry of entries) {
      const index = next.findIndex((row) => row.code === entry.code);
      if (index < 0) continue;
      const row = next[index]!;
      next = next.map((item, i) =>
        i === index
          ? {
              ...item,
              enabled: true,
              name: entry.title.trim() || row.name,
              quota: item.quota > 0 ? item.quota : fallback,
            }
          : item,
      );
    }
    onChangeItems(next);
  }

  function addCustom(title: string) {
    const trimmed = title.trim();
    if (!trimmed) return;
    const exists = items.some(
      (i) => i.enabled && i.name.trim().toLowerCase() === trimmed.toLowerCase(),
    );
    if (exists) return;
    const created = newCustomAccessItem(trimmed, 10, universe);
    onChangeItems([...items, created]);
  }

  const scannerTariff = scannerSeatTariff(false);
  const scannerRole = teamRoles?.find((r) => r.code === 'scanner');
  const otherTeamRoles = (teamRoles ?? []).filter((r) => r.code !== 'scanner');
  const scannerQty = Math.max(0, scannerRole?.quantity ?? 0);
  const scannerTotalFcfa = scannerQty * scannerTariff.fcfa;
  const badgeQty = otherTeamRoles.reduce((sum, r) => sum + r.quantity, 0);
  const billed = inviterBilledCredits({
    guestPlaces: totalPlaces,
    badgeQty,
    scannerQty,
  });
  const creditsNeeded = billed.walletCredits;
  const unitPriceFcfa = billed.gridUnits > 0 ? pricePerCreditForQuantity(billed.gridUnits) : 0;
  const guestTotalFcfa =
    universe === 'vendre' ? totalPriceFcfa : totalPlaces * unitPriceFcfa;
  const badgeTotalFcfa = universe === 'inviter' ? badgeQty * unitPriceFcfa : 0;
  const estimateFcfa =
    universe === 'inviter' ? guestTotalFcfa + badgeTotalFcfa + scannerTotalFcfa : guestTotalFcfa;

  function paneCount(id: AccessPaneId): number {
    if (id === 'types') return activeCount;
    if (id === 'scanner') return scannerQty;
    return badgeQty;
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.head}>
        <Text style={styles.stepTitle}>{universe === 'inviter' ? 'Accès' : 'Billets'}</Text>
        <Text style={styles.stepSub}>
          {universe === 'inviter'
            ? 'Combien de cartes, et pour qui.'
            : 'Tarifs, stock et prix par type.'}
        </Text>
      </View>

      <View style={styles.paneTabs} accessibilityRole="tablist">
        {ACCESS_PANES.map((tab) => {
          const on = pane === tab.id;
          const count = paneCount(tab.id);
          return (
            <PressableClean
              key={tab.id}
              style={[styles.paneTab, on && styles.paneTabOn]}
              onPress={() => {
                hapticSelection();
                setPane(tab.id);
              }}
              pressedOpacity={0.92}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={tab.label}
            >
              <Text style={[styles.paneTabTxt, on && styles.paneTabTxtOn]} numberOfLines={1}>
                {tab.label}
              </Text>
              {count > 0 ? (
                <Text style={[styles.paneTabCount, on && styles.paneTabCountOn]}>{String(count)}</Text>
              ) : null}
            </PressableClean>
          );
        })}
      </View>

      {pane === 'types' ? (
        <View style={styles.paneBody}>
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
                  unitPriceFcfa={universe === 'inviter' ? unitPriceFcfa : undefined}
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
                  unitPriceFcfa={universe === 'inviter' ? unitPriceFcfa : undefined}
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
            <Text style={styles.addTriggerTxt}>Créer un ou plusieurs accès</Text>
            <InvoraIon name="chevron-forward" size={14} color={colors.textMuted} />
          </PressableClean>
        </View>
      ) : null}

      {pane === 'scanner' ? (
        <View style={styles.paneBody}>
          <Text style={styles.teamHint}>
            Sièges scanner Jour J — tarif dédié, hors places invités.
          </Text>
          {teamRoles && onChangeTeam && scannerRole ? (
            <ScannerSeatRow
              quantity={scannerQty}
              defaultQty={scannerRole.defaultQty || 1}
              unitFcfa={scannerTariff.fcfa}
              unitCredits={scannerTariff.credits}
              totalFcfa={scannerTotalFcfa}
              onChange={(quantity) =>
                onChangeTeam(applyTeamRoleQuantity(teamRoles, 'scanner', quantity))
              }
            />
          ) : (
            <View style={styles.paneEmpty}>
              <Text style={styles.paneEmptyTitle}>Scanner Jour J</Text>
              <Text style={styles.paneEmptyTxt}>
                Le scanner n’est pas proposé pour cette catégorie.
              </Text>
            </View>
          )}
        </View>
      ) : null}

      {pane === 'badges' ? (
        <View style={styles.paneBody}>
          {otherTeamRoles.length > 0 && onChangeTeam && teamRoles ? (
            <>
              <Text style={styles.teamHint}>1 badge = 1 crédit · même grille que les accès.</Text>
              <AccessTeamPanel
                roles={otherTeamRoles}
                categorySlug={categorySlug}
                unitPriceFcfa={unitPriceFcfa}
                onUpdate={(code, quantity) =>
                  onChangeTeam(applyTeamRoleQuantity(teamRoles, code, quantity))
                }
              />
            </>
          ) : (
            <View style={styles.paneEmpty}>
              <Text style={styles.paneEmptyTitle}>Badges équipe</Text>
              <Text style={styles.paneEmptyTxt}>
                Aucun badge équipe pour cette catégorie. Les accès invités restent dans l’onglet
                Types d’accès.
              </Text>
            </View>
          )}
        </View>
      ) : null}

      <AccessRecapBlock
        universe={universe}
        ready={ready}
        places={totalPlaces}
        types={activeCount}
        credits={creditsNeeded}
        estimateFcfa={estimateFcfa}
      />

      <CreateAccessAddSheet
        visible={addOpen}
        availableItems={availableCatalog}
        onClose={() => setAddOpen(false)}
        onAddCatalog={addFromCatalog}
        onAddCatalogBatch={addFromCatalogBatch}
        onAddCustom={addCustom}
        showDefaultQty
        initialDefaultQty={10}
      />
    </View>
  );
}

function AccessRecapBlock({
  universe,
  ready,
  places,
  types,
  credits,
  estimateFcfa,
}: {
  universe: 'inviter' | 'vendre';
  ready: boolean;
  places: number;
  types: number;
  credits: number;
  estimateFcfa: number;
}) {
  const dash = '—';
  const kpis =
    universe === 'inviter'
      ? [
          { label: 'Places', value: ready ? String(places) : dash },
          { label: 'Crédits', value: ready ? String(credits) : dash },
          { label: 'Prix', value: ready ? formatFcfa(estimateFcfa) : dash },
        ]
      : [
          { label: 'Places', value: ready ? String(places) : dash },
          { label: 'Types', value: ready ? String(types) : dash },
          { label: 'Total', value: ready ? formatFcfa(estimateFcfa) : dash },
        ];

  return (
    <View style={[styles.recap, ready ? styles.recapReady : styles.recapIdle]}>
      {kpis.map((kpi, index) => (
        <View key={kpi.label} style={styles.recapKpi}>
          {index > 0 ? <View style={styles.recapKpiRule} /> : null}
          <View style={styles.recapKpiInner}>
            <Text style={styles.recapKpiLabel}>{kpi.label}</Text>
            <Text
              style={[styles.recapKpiValue, ready && styles.recapKpiValueOn]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
            >
              {kpi.value}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

function ScannerSeatRow({
  quantity,
  defaultQty,
  unitFcfa,
  unitCredits,
  totalFcfa,
  onChange,
}: {
  quantity: number;
  defaultQty: number;
  unitFcfa: number;
  unitCredits: number;
  totalFcfa: number;
  onChange: (quantity: number) => void;
}) {
  const active = quantity > 0;
  const seatLabel = `${formatFcfa(unitFcfa)} · ${unitCredits} crédit / siège`;

  return (
    <View style={[styles.scannerCard, active && styles.scannerCardOn]}>
      <View style={styles.scannerRow}>
        <View style={styles.scannerCopy}>
          <Text style={styles.scannerTitle}>Scanner Jour J</Text>
          <Text style={styles.scannerHint} numberOfLines={1}>
            {seatLabel}
          </Text>
        </View>
        {active ? (
          <View style={styles.scannerStepper}>
            <PressableClean
              style={styles.scannerStepBtn}
              onPress={() => {
                hapticSelection();
                onChange(Math.max(0, quantity - 1));
              }}
            >
              <Text style={styles.scannerStepGlyph}>−</Text>
            </PressableClean>
            <Text style={styles.scannerQty}>{quantity}</Text>
            <PressableClean
              style={styles.scannerStepBtn}
              onPress={() => {
                hapticSelection();
                onChange(quantity + 1);
              }}
            >
              <Text style={styles.scannerStepGlyph}>+</Text>
            </PressableClean>
          </View>
        ) : (
          <PressableClean
            style={styles.scannerActivate}
            onPress={() => {
              hapticLight();
              onChange(Math.max(1, defaultQty));
            }}
            pressedOpacity={0.9}
          >
            <Text style={styles.scannerActivateTxt}>Activer</Text>
          </PressableClean>
        )}
      </View>
      {active ? (
        <Text style={styles.scannerTotal}>
          Sous-total · {formatFcfa(totalFcfa)}
        </Text>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    gap: spacing.sm,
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
  recap: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  recapIdle: {
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  recapReady: {
    borderColor: `${colors.gold}66`,
    backgroundColor: colors.accentSubtle,
  },
  recapKpi: {
    flex: 1,
    flexDirection: 'row',
    minWidth: 0,
  },
  recapKpiRule: {
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: colors.border,
    marginVertical: 2,
  },
  recapKpiInner: {
    flex: 1,
    minWidth: 0,
    gap: 1,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  recapKpiLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  recapKpiValue: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    lineHeight: 18,
    color: colors.textMuted,
    textAlign: 'center',
  },
  recapKpiValueOn: {
    color: colors.goldSoft,
  },
  paneTabs: {
    flexDirection: 'row',
    marginTop: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  paneTab: {
    flex: 1,
    minHeight: 40,
    paddingVertical: 10,
    paddingHorizontal: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    marginBottom: -1,
  },
  paneTabOn: {
    borderBottomColor: colors.goldSoft,
  },
  paneTabTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
  },
  paneTabTxtOn: {
    fontFamily: fonts.sansSemiBold,
    color: colors.foreground,
  },
  paneTabCount: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    color: colors.textMuted,
  },
  paneTabCountOn: {
    color: colors.goldSoft,
  },
  paneBody: {
    gap: spacing.sm,
  },
  paneEmpty: {
    gap: 6,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  paneEmptyTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.foreground,
  },
  paneEmptyTxt: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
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
  teamHint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textMuted,
  },
  scannerCard: {
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  scannerCardOn: {
    borderColor: `${colors.gold}66`,
    backgroundColor: colors.accentSubtle,
  },
  scannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  scannerCopy: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  scannerTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.foreground,
  },
  scannerHint: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.textMuted,
  },
  scannerStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 0,
  },
  scannerStepBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgBase,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scannerStepGlyph: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    lineHeight: 18,
    color: colors.foreground,
  },
  scannerQty: {
    minWidth: 22,
    textAlign: 'center',
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.goldSoft,
  },
  scannerActivate: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: `${colors.gold}66`,
    backgroundColor: `${colors.gold}18`,
  },
  scannerActivateTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    color: colors.goldSoft,
  },
  scannerTotal: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.goldSoft,
    paddingLeft: 2,
  },
}));
