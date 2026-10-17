import { useState } from 'react';
import { Text, View } from 'react-native';
import { AccessQuantityRow, AccessTeamPanel } from '@/components/create/AccessTeamPanel';
import { CreateAccessAddSheet, type AccessCatalogBatchEntry } from '@/components/create/CreateAccessAddSheet';
import { CreateAccessTypeRow } from '@/components/create/CreateAccessTypeRow';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIon } from '@/components/invora/IconSymbol';
import { ACCESS_ROLE_CODE, ACCESS_TYPES, type AccessType } from '@/lib/access-catalog/accessTheme';
import { accessRoleMeta } from '@/lib/access-role-meta';
import { PARTICIPANT_ROLES, defaultVendrePriceForCode, type AccessTypeItem } from '@/lib/access-types';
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
import { TEAM_BADGE_CODES } from '@/lib/invora-supports';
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

const BADGE_CODE_SET = new Set<string>(TEAM_BADGE_CODES);
const HIDDEN_GUEST_CODES = new Set(['participant', 'staff']);

type AccessPaneId = 'types' | 'scanner' | 'badges';

const ACCESS_PANES: { id: AccessPaneId; label: string }[] = [
  { id: 'types', label: 'Accès invités' },
  { id: 'scanner', label: 'Agent scanner' },
  { id: 'badges', label: 'Badges/équipes' },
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

  function officialQty(type: AccessType): number {
    const mapped = ACCESS_ROLE_CODE[type.key];
    if (!mapped) return 0;
    if (mapped.group === 'guest') {
      const row = items.find((item) => item.code === mapped.code);
      return row?.enabled ? row.quota : 0;
    }
    return teamRoles?.find((role) => role.code === mapped.code)?.quantity ?? 0;
  }

  function setOfficialQty(type: AccessType, quantity: number) {
    const mapped = ACCESS_ROLE_CODE[type.key];
    if (!mapped) return;
    const next = Math.max(0, quantity);
    if (mapped.group === 'guest') {
      const index = items.findIndex((row) => row.code === mapped.code);
      if (index >= 0) {
        updateItem(index, { enabled: next > 0, quota: next, name: type.name });
        return;
      }
      const template = PARTICIPANT_ROLES.find((role) => role.code === mapped.code);
      onChangeItems([
        ...items,
        {
          code: mapped.code,
          name: type.name,
          quota: next,
          enabled: next > 0,
          custom: false,
          defaultQty: template?.defaultQty ?? 10,
          icon: template?.icon,
          price: universe === 'vendre' ? defaultVendrePriceForCode(mapped.code) : undefined,
        },
      ]);
      return;
    }
    if (!onChangeTeam || !teamRoles) return;
    const template = PARTICIPANT_ROLES.find((role) => role.code === mapped.code);
    if (!teamRoles.some((role) => role.code === mapped.code) && template) {
      onChangeTeam([...teamRoles, { ...template, label: type.name, quantity: next, enabled: next > 0 }]);
      return;
    }
    onChangeTeam(applyTeamRoleQuantity(teamRoles, mapped.code, next));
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
  const otherTeamRoles = (teamRoles ?? []).filter((r) => r.code !== 'scanner' && r.code !== 'security');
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
          {universe === 'inviter' ? (
            <Text style={styles.teamHint}>1 accès = 1 invité · même grille que les badges.</Text>
          ) : null}
          <View style={styles.list}>
            {ACCESS_TYPES.filter((type) => {
              const mapped = ACCESS_ROLE_CODE[type.key];
              return (
                mapped?.group === 'guest' &&
                !BADGE_CODE_SET.has(mapped.code) &&
                !HIDDEN_GUEST_CODES.has(mapped.code)
              );
            }).map((type) => {
              const mapped = ACCESS_ROLE_CODE[type.key]!;
              const qty = officialQty(type);
              const template = PARTICIPANT_ROLES.find((role) => role.code === mapped.code);
              const unit =
                universe === 'vendre'
                  ? items.find((row) => row.code === mapped.code)?.price ??
                    defaultVendrePriceForCode(mapped.code)
                  : unitPriceFcfa;
              return (
                <AccessQuantityRow
                  key={type.key}
                  label={type.name}
                  description={type.label}
                  accent={type.color}
                  quantity={qty}
                  defaultQty={template?.defaultQty ?? 10}
                  unitPriceFcfa={unit}
                  onChange={(quantity) => setOfficialQty(type, quantity)}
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
            Tarif dédié, hors places invités.
          </Text>
          {teamRoles && onChangeTeam && scannerRole ? (
            <AccessQuantityRow
              label="Agent scanner"
              description={`${formatFcfa(scannerTariff.fcfa)} · ${scannerTariff.credits} crédit / siège`}
              accent={accessRoleMeta('scanner').accent}
              quantity={scannerQty}
              defaultQty={scannerRole.defaultQty || 1}
              unitPriceFcfa={scannerTariff.fcfa}
              onChange={(quantity) =>
                onChangeTeam(applyTeamRoleQuantity(teamRoles, 'scanner', quantity))
              }
            />
          ) : (
            <View style={styles.paneEmpty}>
              <Text style={styles.paneEmptyTitle}>Agent scanner</Text>
              <Text style={styles.paneEmptyTxt}>
                L’agent scanner n’est pas proposé pour cette catégorie.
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
              <Text style={styles.paneEmptyTitle}>Badges/équipes</Text>
              <Text style={styles.paneEmptyTxt}>
                Aucun badge équipe pour cette catégorie. Les accès invités restent dans l’onglet
                Accès invités.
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
    alignItems: 'center',
    marginTop: 4,
    padding: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceInteractive,
  },
  paneTab: {
    flex: 1,
    minHeight: 36,
    paddingVertical: 8,
    paddingHorizontal: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderRadius: radius.pill,
  },
  paneTabOn: {
    backgroundColor: colors.surfaceElevated,
  },
  paneTabTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  paneTabTxtOn: {
    fontFamily: fonts.sansSemiBold,
    color: colors.accent,
  },
  paneTabCount: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    color: colors.textSecondary,
  },
  paneTabCountOn: {
    color: colors.accent,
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
    gap: spacing.xs,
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
}));
