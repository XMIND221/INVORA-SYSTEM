import { useState, type ReactNode } from 'react';
import { Text, TextInput, View } from 'react-native';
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
  scannerSeatTariff,
  totalPriceForCredits,
} from '@/lib/invora-credits';
import { hapticLight, hapticSelection } from '@/lib/haptics';
import { ScannerAgentExplainer } from '@/components/create/ScannerAgentExplainer';
import { inviterOrder } from '@/lib/inviter-order';
import { AccessPriceCalculator } from '@/components/create/AccessPriceCalculator';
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

export type AccessPaneId = 'types' | 'badges' | 'scanner';

/** Ordre du parcours : d'abord les invités, puis les badges équipe, puis l'agent scanner. */
export const ACCESS_PANES: { id: AccessPaneId; label: string; title: string; sub: string }[] = [
  { id: 'types', label: 'Accès invités', title: 'Accès invités', sub: 'Combien de cartes, et pour qui.' },
  { id: 'badges', label: 'Badges équipe', title: 'Badges équipe', sub: 'Les personnes qui travaillent sur l’événement. Facultatif.' },
  { id: 'scanner', label: 'Agent scanner', title: 'Agent scanner', sub: 'Qui contrôle les cartes à l’entrée. Facultatif.' },
];

type Props = {
  universe: 'inviter' | 'vendre';
  items: CreateAccessItem[];
  draft: DraftPreview;
  onChangeItems: (items: CreateAccessItem[]) => void;
  categorySlug?: CreativeCategorySlug | string;
  teamRoles?: AccessTypeItem[];
  onChangeTeam?: (roles: AccessTypeItem[]) => void;
  /** Parcours guidé : l'écran affiche une seule partie à la fois, sans onglets. */
  pane?: AccessPaneId;
};

export function CreateAccessWorkspace({
  universe,
  items,
  draft: _draft,
  onChangeItems,
  categorySlug,
  teamRoles,
  onChangeTeam,
  pane: guidedPane,
}: Props) {
  useTheme();
  const [addOpen, setAddOpen] = useState(false);
  const [localPane, setPane] = useState<AccessPaneId>('types');
  const guided = guidedPane != null;
  const pane = guidedPane ?? localPane;
  const paneMeta = ACCESS_PANES.find((p) => p.id === pane) ?? ACCESS_PANES[0]!;
  const paneIndex = ACCESS_PANES.findIndex((p) => p.id === pane);
  const [customOpen, setCustomOpen] = useState(false);
  const [customName, setCustomName] = useState('');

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
  // Prix et crédits : même calcul que l’aperçu et la publication.
  const order = inviterOrder({ guestPlaces: totalPlaces, teamRoles });
  const badgeQty = order.badgeQty;
  const creditsNeeded = order.walletCredits;
  const unitPriceFcfa = order.unitFcfa;
  const estimateFcfa = universe === 'inviter' ? order.totalFcfa : totalPriceFcfa;

  const guestTypes = ACCESS_TYPES.filter((type) => {
    const mapped = ACCESS_ROLE_CODE[type.key];
    return (
      mapped?.group === 'guest' && !BADGE_CODE_SET.has(mapped.code) && !HIDDEN_GUEST_CODES.has(mapped.code)
    );
  });
  const idleTypes = guestTypes.filter((type) => officialQty(type) === 0);

  function paneCount(id: AccessPaneId): number {
    if (id === 'types') return activeCount;
    if (id === 'scanner') return scannerQty;
    return badgeQty;
  }

  return (
    <View style={styles.wrap}>
      {guided ? (
        <View style={styles.guideRow}>
          {ACCESS_PANES.map((p, i) => (
            <View key={p.id} style={styles.guideItem}>
              <View style={[styles.guideBar, i <= paneIndex && styles.guideBarOn]} />
              <Text style={[styles.guideTxt, i === paneIndex && styles.guideTxtOn]} numberOfLines={1}>
                {i + 1}. {p.label}
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.head}>
        <Text style={styles.stepTitle}>
          {guided ? paneMeta.title : universe === 'inviter' ? 'Accès' : 'Billets'}
        </Text>
        <Text style={styles.stepSub}>
          {guided
            ? paneMeta.sub
            : universe === 'inviter'
              ? 'Combien de cartes, et pour qui.'
              : 'Tarifs, stock et prix par type.'}
        </Text>
      </View>

      {pane === 'types' ? (
      <AccessRecapBlock
        universe={universe}
        ready={ready}
        places={totalPlaces}
        types={activeCount}
        credits={creditsNeeded}
        estimateFcfa={estimateFcfa}
      >
        {universe === 'inviter' ? (
          <AccessPriceCalculator
            onApply={(n) => {
              const standard = ACCESS_TYPES.find((t) => ACCESS_ROLE_CODE[t.key]?.code === 'standard');
              if (standard) setOfficialQty(standard, n);
            }}
          />
        ) : null}
      </AccessRecapBlock>
      ) : (
        <AccessRecapCompact
          universe={universe}
          ready={ready}
          estimateFcfa={estimateFcfa}
          places={totalPlaces}
          badges={badgeQty}
          scanners={scannerQty}
          credits={creditsNeeded}
        />
      )}

      {guided ? null : (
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
      )}

      {pane === 'types' ? (
        <View style={styles.paneBody}>
          {universe === 'inviter' ? (
            <Text style={styles.teamHint}>1 accès = 1 invité · {formatFcfa(unitPriceFcfa || 950)} l’accès selon la grille.</Text>
          ) : null}
          <View style={styles.list}>
            {guestTypes.filter((type) => officialQty(type) > 0).map((type) => {
              const mapped = ACCESS_ROLE_CODE[type.key]!;
              const unit =
                universe === 'vendre'
                  ? items.find((row) => row.code === mapped.code)?.price ??
                    defaultVendrePriceForCode(mapped.code)
                  : unitPriceFcfa;
              return (
                <AccessLine
                  key={type.key}
                  label={type.name}
                  accent={type.color}
                  quantity={officialQty(type)}
                  unitPriceFcfa={unit}
                  onChange={(quantity) => setOfficialQty(type, quantity)}
                />
              );
            })}
            {activeCount === 0 && customActive.length === 0 ? (
              <View style={styles.emptyLine}>
                <Text style={styles.emptyLineTxt}>Aucun accès pour l’instant. Touchez un type ci-dessous pour l’ajouter.</Text>
              </View>
            ) : null}

            {customActive.map((item) => {
              const index = items.findIndex((row) => row.code === item.code);
              if (index < 0) return null;
              if (universe === 'inviter') {
                return (
                  <AccessLine
                    key={item.code}
                    label={item.name}
                    accent={'#3E8E86'}
                    quantity={item.quota}
                    unitPriceFcfa={unitPriceFcfa}
                    onChange={(quota) => (quota > 0 ? updateItem(index, { quota }) : deactivateItem(index))}
                  />
                );
              }
              return (
                <CreateAccessTypeRow
                  key={item.code}
                  item={items[index]!}
                  index={index}
                  universe={universe}
                  focused
                  unitPriceFcfa={undefined}
                  onActivate={() => activateItem(index)}
                  onDeactivate={() => deactivateItem(index)}
                  onChangeName={(name) => updateItem(index, { name })}
                  onChangeQuota={(quota) => updateItem(index, { quota })}
                  onChangePrice={(price) => updateItem(index, { price })}
                />
              );
            })}
          </View>

          {universe ? (
            <View style={styles.chipsBox}>
              <Text style={styles.chipsTitle}>Ajouter un type</Text>
              <View style={styles.chips}>
                {idleTypes.map((type) => {
                  const mapped = ACCESS_ROLE_CODE[type.key]!;
                  const template = PARTICIPANT_ROLES.find((role) => role.code === mapped.code);
                  return (
                    <PressableClean
                      key={type.key}
                      style={styles.chip}
                      onPress={() => {
                        hapticLight();
                        setOfficialQty(type, template?.defaultQty ?? 10);
                      }}
                      pressedOpacity={0.85}
                      accessibilityRole="button"
                      accessibilityLabel={`Ajouter l’accès ${type.name}`}
                    >
                      <View style={[styles.chipDot, { backgroundColor: type.color }]} />
                      <Text style={styles.chipTxt}>{type.name}</Text>
                      <InvoraIon name="add" size={13} color={colors.textMuted} />
                    </PressableClean>
                  );
                })}
                <PressableClean
                  style={[styles.chip, styles.chipCustom]}
                  onPress={() => {
                    hapticLight();
                    setCustomOpen((o) => !o);
                  }}
                  pressedOpacity={0.85}
                  accessibilityRole="button"
                  accessibilityLabel="Créer un accès à nommer vous-même"
                >
                  <InvoraIon name="create-outline" size={13} color={colors.accent} />
                  <Text style={[styles.chipTxt, { color: colors.accent }]}>Autre accès…</Text>
                </PressableClean>
              </View>
              {customOpen ? (
                <View style={styles.customRow}>
                  <TextInput
                    value={customName}
                    onChangeText={setCustomName}
                    placeholder="Nom de l’accès (ex. Presse, Témoins)"
                    placeholderTextColor={colors.textMuted}
                    autoFocus
                    maxLength={40}
                    returnKeyType="done"
                    onSubmitEditing={() => {
                      if (!customName.trim()) return;
                      addCustom(customName);
                      setCustomName('');
                      setCustomOpen(false);
                    }}
                    style={styles.customInput}
                    accessibilityLabel="Nom de l’accès personnalisé"
                  />
                  <PressableClean
                    style={[styles.customAdd, !customName.trim() && { opacity: 0.4 }]}
                    disabled={!customName.trim()}
                    onPress={() => {
                      hapticLight();
                      addCustom(customName);
                      setCustomName('');
                      setCustomOpen(false);
                    }}
                    accessibilityRole="button"
                    accessibilityLabel="Ajouter cet accès"
                  >
                    <Text style={styles.customAddTxt}>Ajouter</Text>
                  </PressableClean>
                </View>
              ) : null}
            </View>
          ) : null}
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
          <ScannerAgentExplainer />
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
                Aucun badge équipe pour cette catégorie. Vous pouvez passer à la suite.
              </Text>
            </View>
          )}
        </View>
      ) : null}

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
  children,
}: {
  children?: ReactNode;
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
          { label: 'Types', value: ready ? String(types) : dash },
        ]
      : [
          { label: 'Places', value: ready ? String(places) : dash },
          { label: 'Types', value: ready ? String(types) : dash },
        ];

  return (
    <View style={styles.recap}>
      <View style={styles.recapTop}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.recapEyebrow}>{universe === 'inviter' ? 'VOTRE COMMANDE' : 'VOTRE BILLETTERIE'}</Text>
          <Text style={styles.recapTotal} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
            {ready ? formatFcfa(estimateFcfa) : universe === 'inviter' ? '0 FCFA' : '—'}
          </Text>
          <Text style={styles.recapTotalHint}>
            {ready
              ? universe === 'inviter'
                ? 'Prix total estimé · payé à la distribution'
                : 'Recette totale si tout est vendu'
              : 'Choisissez vos accès pour voir le prix'}
          </Text>
        </View>
        <View style={[styles.recapStatus, ready && styles.recapStatusOn]}>
          <View style={[styles.recapDot, ready && styles.recapDotOn]} />
          <Text style={[styles.recapStatusTxt, ready && styles.recapStatusTxtOn]}>{ready ? 'Prêt' : 'À configurer'}</Text>
        </View>
      </View>

      <View style={styles.recapKpis}>
        {kpis.map((kpi, index) => (
          <View key={kpi.label} style={styles.recapKpi}>
            {index > 0 ? <View style={styles.recapKpiRule} /> : null}
            <View style={styles.recapKpiInner}>
              <Text style={[styles.recapKpiValue, ready && styles.recapKpiValueOn]} numberOfLines={1}>
                {kpi.value}
              </Text>
              <Text style={styles.recapKpiLabel}>{kpi.label}</Text>
            </View>
          </View>
        ))}
      </View>

      {children}
    </View>
  );
}

/** Rappel de la commande sur les écrans Badges et Scanner : une seule ligne, tout le détail. */
function AccessRecapCompact({
  universe,
  ready,
  estimateFcfa,
  places,
  badges,
  scanners,
  credits,
}: {
  universe: 'inviter' | 'vendre';
  ready: boolean;
  estimateFcfa: number;
  places: number;
  badges: number;
  scanners: number;
  credits: number;
}) {
  const parts = [
    `${places} place${places > 1 ? 's' : ''}`,
    `${badges} badge${badges > 1 ? 's' : ''}`,
    `${scanners} scanner${scanners > 1 ? 's' : ''}`,
  ];
  if (universe === 'inviter') parts.push(`${credits} crédit${credits > 1 ? 's' : ''}`);
  return (
    <View style={styles.recapMini}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={styles.recapEyebrow}>{universe === 'inviter' ? 'VOTRE COMMANDE' : 'VOTRE BILLETTERIE'}</Text>
        <Text style={styles.recapMiniDetail} numberOfLines={2}>
          {parts.join(' · ')}
        </Text>
      </View>
      <Text style={styles.recapMiniTotal} numberOfLines={1}>
        {ready ? formatFcfa(estimateFcfa) : '—'}
      </Text>
    </View>
  );
}

/** Ligne compacte d’un accès actif : quantité tapable, sous-total. */
function AccessLine({
  label,
  accent,
  quantity,
  unitPriceFcfa,
  onChange,
}: {
  label: string;
  accent: string;
  quantity: number;
  unitPriceFcfa: number;
  onChange: (quantity: number) => void;
}) {
  return (
    <View style={styles.line}>
      <View style={[styles.lineBar, { backgroundColor: accent }]} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={styles.lineLabel} numberOfLines={1}>
          {label}
        </Text>
        <Text style={styles.lineSub} numberOfLines={1}>
          {unitPriceFcfa > 0 ? `${formatFcfa(quantity * unitPriceFcfa)} · ${formatFcfa(unitPriceFcfa)} l’unité` : `${quantity} place${quantity > 1 ? 's' : ''}`}
        </Text>
      </View>
      <View style={styles.stepper}>
        <PressableClean
          style={styles.stepBtn}
          onPress={() => {
            hapticSelection();
            onChange(Math.max(0, quantity - 1));
          }}
          accessibilityLabel={`Retirer un accès ${label}`}
        >
          <InvoraIon name="remove" size={15} color={colors.textPrimary} />
        </PressableClean>
        <TextInput
          value={String(quantity)}
          onChangeText={(t) => onChange(Math.min(99999, Number(t.replace(/\D/g, '')) || 0))}
          keyboardType="number-pad"
          selectTextOnFocus
          style={styles.stepInput}
          accessibilityLabel={`Quantité ${label}`}
        />
        <PressableClean
          style={styles.stepBtn}
          onPress={() => {
            hapticSelection();
            onChange(quantity + 1);
          }}
          accessibilityLabel={`Ajouter un accès ${label}`}
        >
          <InvoraIon name="add" size={15} color={colors.textPrimary} />
        </PressableClean>
      </View>
      <PressableClean
        style={styles.lineRemove}
        onPress={() => {
          hapticLight();
          onChange(0);
        }}
        accessibilityLabel={`Supprimer l’accès ${label}`}
      >
        <InvoraIon name="close" size={14} color={colors.textMuted} />
      </PressableClean>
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
  recap: {
    gap: 14,
    padding: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: '#15171C',
  },
  recapTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  recapEyebrow: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 1.6,
    color: '#B9A6F7',
  },
  recapTotal: {
    marginTop: 4,
    fontFamily: fonts.displaySemiBold,
    fontSize: 30,
    lineHeight: 34,
    letterSpacing: -0.6,
    color: '#F6F3EC',
  },
  recapTotalHint: {
    marginTop: 2,
    fontFamily: fonts.sans,
    fontSize: 12,
    color: 'rgba(246,243,236,0.6)',
  },
  recapStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  recapStatusOn: {
    backgroundColor: 'rgba(110,200,140,0.16)',
  },
  recapDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(246,243,236,0.45)',
  },
  recapDotOn: {
    backgroundColor: '#6EC88C',
  },
  recapStatusTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    color: 'rgba(246,243,236,0.7)',
  },
  recapStatusTxtOn: {
    color: '#9BE0B0',
  },
  recapKpis: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  recapKpi: {
    flex: 1,
    flexDirection: 'row',
    minWidth: 0,
  },
  recapKpiRule: {
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  recapKpiInner: {
    flex: 1,
    minWidth: 0,
    gap: 2,
    alignItems: 'center',
  },
  recapKpiLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: 'rgba(246,243,236,0.55)',
  },
  recapKpiValue: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 18,
    lineHeight: 22,
    color: 'rgba(246,243,236,0.45)',
  },
  recapKpiValueOn: {
    color: '#F6F3EC',
  },
  recapMini: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: '#15171C',
  },
  recapMiniDetail: { fontFamily: fonts.sansMedium, fontSize: 12, color: 'rgba(246,243,236,0.72)', marginTop: 3 },
  recapMiniTotal: { fontFamily: fonts.displaySemiBold, fontSize: 18, color: '#F6F3EC' },
  guideRow: { flexDirection: 'row', gap: 6 },
  guideItem: { flex: 1, gap: 6 },
  guideBar: { height: 4, borderRadius: 2, backgroundColor: colors.border },
  guideBarOn: { backgroundColor: colors.accent },
  guideTxt: { fontFamily: fonts.sansMedium, fontSize: 11, color: colors.textMuted },
  guideTxtOn: { fontFamily: fonts.sansSemiBold, color: colors.textPrimary },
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
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingRight: 8,
    paddingLeft: 0,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  lineBar: {
    width: 4,
    alignSelf: 'stretch',
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
  },
  lineLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  lineSub: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textSecondary,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  stepBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepInput: {
    width: 44,
    height: 32,
    padding: 0,
    textAlign: 'center',
    fontFamily: fonts.displaySemiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  lineRemove: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyLine: {
    padding: spacing.md,
  },
  emptyLineTxt: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  chipsBox: {
    gap: 8,
  },
  chipsTitle: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 11,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipCustom: {
    borderStyle: 'dashed',
    borderColor: colors.accent,
    backgroundColor: 'transparent',
  },
  customRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  customInput: {
    flex: 1,
    minHeight: 42,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    color: colors.textPrimary,
  },
  customAdd: {
    height: 42,
    paddingHorizontal: 16,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.textPrimary,
  },
  customAddTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.bgBase,
  },
  chipDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  chipTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textPrimary,
  },
  addTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(185,166,247,0.35)',
  },
  addIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#CFC3FA',
  },
  addTriggerTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: '#F6F3EC',
  },
  addTriggerSub: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: 'rgba(246,243,236,0.6)',
  },
  teamHint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textMuted,
  },
}));
