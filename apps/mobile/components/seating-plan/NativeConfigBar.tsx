import { useState, type Dispatch } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { hapticSelection } from '@/lib/haptics';
import {
  GUESTS,
  LAYOUT_BY,
  LAYOUTS,
  effectiveMode,
  type LayoutId,
  type PlannerAction,
  type PlannerConfig,
  type PlanStats,
} from '@/modules/seating-plan';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { ReservedRole } from './accessReserved';
import { reservedSum } from './accessReserved';

type Sheet = 'layout' | 'options' | null;

export function PilotDock({
  config,
  dispatch,
  roles = [],
  reserved = {},
  onReservedChange = () => {},
}: {
  config: PlannerConfig;
  stats: PlanStats | null;
  dispatch: Dispatch<PlannerAction>;
  roles?: ReservedRole[];
  reserved?: Record<string, number>;
  onReservedChange?: (code: string, value: number) => void;
}) {
  useTheme();
  const [sheet, setSheet] = useState<Sheet>(null);
  const L = LAYOUT_BY[config.layout] ?? LAYOUT_BY.round;
  const p = config.params[L.id] ?? config.params.round;
  const mode = effectiveMode(config);
  const activeRoles = roles.filter((r) => (reserved[r.code] ?? 0) > 0);
  const reservedLabel =
    activeRoles.length === 0
      ? 'Aucun type réservé'
      : activeRoles
          .slice(0, 2)
          .map((r) => `${r.label} ${(reserved[r.code] ?? 0).toLocaleString('fr-FR')}`)
          .join(' · ') + (activeRoles.length > 2 ? ` · +${activeRoles.length - 2}` : '');
  const taken = reservedSum(reserved);

  return (
    <View style={styles.dock}>
      {L.count && roles.length === 0 ? (
        <View style={styles.modeRow}>
          <ModeChip
            label="Par tables"
            on={mode === 'tables'}
            onPress={() => dispatch({ type: 'mode', mode: 'tables' })}
          />
          <ModeChip
            label="Par invités"
            on={mode === 'guests'}
            onPress={() => dispatch({ type: 'mode', mode: 'guests' })}
          />
        </View>
      ) : null}

      <View style={styles.console}>
        <View style={styles.tiles}>
          {mode === 'tables' && L.count ? (
            <PilotTile
              label={L.count.label}
              value={p.count}
              min={L.count.min}
              max={L.count.max}
              onChange={(value) => dispatch({ type: 'param', key: 'count', value })}
            />
          ) : null}
          {mode === 'guests' ? (
            <PilotTile
              label="Invités"
              value={config.guests}
              min={GUESTS.min}
              max={L.kind === 'arc' ? 240 : GUESTS.max}
              onChange={(value) => dispatch({ type: 'guests', value })}
            />
          ) : null}
          {L.per ? (
            <PilotTile
              label={L.per.label}
              value={p.per}
              min={L.per.min}
              max={L.per.max}
              onChange={(value) => dispatch({ type: 'param', key: 'per', value })}
            />
          ) : null}
        </View>

        <Text style={styles.consoleKicker}>Disposition</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.layoutStrip}
        >
          {LAYOUTS.map((l) => (
            <LayoutCard
              key={l.id}
              label={l.short}
              on={l.id === config.layout}
              onPress={() => {
                hapticSelection();
                dispatch({ type: 'layout', layout: l.id as LayoutId });
              }}
            />
          ))}
        </ScrollView>

        <PressableClean style={styles.reservedRow} onPress={() => setSheet('options')} pressedOpacity={0.88}>
          <View style={styles.reservedDots}>
            {(activeRoles.length > 0 ? activeRoles : roles).slice(0, 4).map((r) => (
              <View key={r.code} style={[styles.reservedDot, { backgroundColor: r.color }]} />
            ))}
          </View>
          <View style={styles.rowCopy}>
            <Text style={styles.rowKicker}>Places réservées</Text>
            <Text style={styles.rowValue} numberOfLines={1}>
              {reservedLabel}
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </PressableClean>
      </View>

      <Modal visible={sheet === 'options'} transparent animationType="slide" onRequestClose={() => setSheet(null)}>
        <View style={styles.modalRoot}>
          <Pressable style={styles.scrim} onPress={() => setSheet(null)} />
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <Text style={styles.sheetTitle}>Places réservées</Text>
            <Text style={styles.sheetHint}>
              Quotas repris de la création, tu peux les ajuster. Tables × places par table : le cadre n’affiche pas plus
              que ce quota.
            </Text>
            <ScrollView style={styles.sheetScroll} contentContainerStyle={styles.sheetBody}>
              {L.balconies ? (
                <PilotStepper
                  label={L.balconies.label}
                  value={p.balconies}
                  min={L.balconies.min}
                  max={L.balconies.max}
                  onChange={(value) => dispatch({ type: 'param', key: 'balconies', value })}
                />
              ) : null}

              {roles.length === 0 ? (
                <>
                  <Text style={styles.groupLabel}>Types d’accès</Text>
                  <Text style={styles.stdHint}>
                    Aucun type configuré. Ajoutez VIP, Famille, Presse… dans Invités — ils apparaissent ici.
                  </Text>
                </>
              ) : (
                <View style={styles.roleGroup}>
                  <Text style={styles.groupLabel}>Invités</Text>
                  {roles.map((r) => {
                    const value = reserved[r.code] ?? r.quantity;
                    return (
                      <View key={r.code} style={styles.quotaRow}>
                        <View style={[styles.dot, { backgroundColor: r.color }]} />
                        <Text style={styles.quotaRowLabel} numberOfLines={1}>
                          {r.label}
                        </Text>
                        <View style={styles.quotaStepper}>
                          <PressableClean
                            style={styles.quotaBtn}
                            onPress={() => {
                              hapticSelection();
                              onReservedChange(r.code, Math.max(1, value - 1));
                            }}
                            pressedOpacity={0.88}
                            disabled={value <= 1}
                          >
                            <Text style={styles.quotaGlyph}>−</Text>
                          </PressableClean>
                          <Text style={styles.quotaValue}>{value.toLocaleString('fr-FR')}</Text>
                          <PressableClean
                            style={styles.quotaBtn}
                            onPress={() => {
                              hapticSelection();
                              onReservedChange(r.code, value + 1);
                            }}
                            pressedOpacity={0.88}
                          >
                            <Text style={styles.quotaGlyph}>+</Text>
                          </PressableClean>
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}
              <Text style={styles.stdHint}>
                {taken.toLocaleString('fr-FR')} places (création)
                {mode === 'tables' && L.count ? ` · ${p.count} × ${p.per} max ${p.count * p.per}` : ''}
              </Text>

              <PressableClean onPress={() => dispatch({ type: 'reset' })} style={styles.reset}>
                <Text style={styles.resetTxt}>Réinitialiser le plan</Text>
              </PressableClean>
            </ScrollView>
            <CtaButton label="C’est bon" variant="primary" onPress={() => setSheet(null)} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

function ModeChip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <PressableClean
      onPress={onPress}
      style={[styles.chip, on && styles.chipOn]}
      pressedOpacity={0.88}
    >
      <Text style={[styles.chipTxt, on && styles.chipTxtOn]}>{label}</Text>
    </PressableClean>
  );
}

function LayoutCard({
  label,
  on,
  onPress,
}: {
  label: string;
  on: boolean;
  onPress: () => void;
}) {
  return (
    <PressableClean onPress={onPress} style={[styles.layoutCard, on && styles.layoutCardOn]} pressedOpacity={0.9}>
      <Text style={[styles.layoutCardLabel, on && styles.layoutCardLabelOn]} numberOfLines={1}>
        {label}
      </Text>
    </PressableClean>
  );
}

function PilotTile({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <View style={styles.tile}>
      <Text style={styles.tileLabel} numberOfLines={1}>
        {label}
      </Text>
      <View style={styles.tileControls}>
        <PressableClean
          disabled={value <= min}
          onPress={() => {
            hapticSelection();
            onChange(value - 1);
          }}
          style={[styles.tileBtn, value <= min && styles.stepBtnOff]}
          accessibilityLabel={`Moins · ${label}`}
        >
          <Text style={styles.tileBtnTxt}>−</Text>
        </PressableClean>
        <Text style={styles.tileValue}>{value.toLocaleString('fr-FR')}</Text>
        <PressableClean
          disabled={value >= max}
          onPress={() => {
            hapticSelection();
            onChange(value + 1);
          }}
          style={[styles.tileBtn, value >= max && styles.stepBtnOff]}
          accessibilityLabel={`Plus · ${label}`}
        >
          <Text style={styles.tileBtnTxt}>+</Text>
        </PressableClean>
      </View>
    </View>
  );
}

function PilotStepper({
  label,
  hint,
  value,
  min,
  max,
  onChange,
  swatch,
}: {
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  swatch?: string;
}) {
  return (
    <View style={styles.step}>
      <View style={styles.stepLabelRow}>
        {swatch ? <View style={[styles.swatch, { backgroundColor: swatch }]} /> : null}
        <View style={styles.stepCopy}>
          <Text style={styles.stepLabel} numberOfLines={1}>
            {label}
          </Text>
          {hint ? <Text style={styles.stepHint}>{hint}</Text> : null}
        </View>
      </View>
      <View style={styles.stepControls}>
        <PressableClean
          disabled={value <= min}
          onPress={() => onChange(value - 1)}
          style={[styles.stepBtn, value <= min && styles.stepBtnOff]}
        >
          <Text style={styles.stepBtnTxt}>−</Text>
        </PressableClean>
        <Text style={styles.stepValue}>{value.toLocaleString('fr-FR')}</Text>
        <PressableClean
          disabled={value >= max}
          onPress={() => onChange(value + 1)}
          style={[styles.stepBtn, value >= max && styles.stepBtnOff]}
        >
          <Text style={styles.stepBtnTxt}>+</Text>
        </PressableClean>
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  dock: { gap: 8, paddingTop: 4 },
  modeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  links: { flexDirection: 'row', alignItems: 'stretch', gap: 8 },
  chip: {
    height: 36,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    justifyContent: 'center',
  },
  chipOn: { borderColor: colors.accent, backgroundColor: colors.accentSubtle },
  chipTxt: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.mutedForeground },
  chipTxtOn: { color: colors.accentText, fontFamily: fonts.sansSemiBold },
  steppers: { gap: 8 },
  step: {
    minHeight: 48,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1, paddingRight: 8 },
  stepCopy: { flex: 1, minWidth: 0 },
  stepLabel: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.foreground, flexShrink: 1 },
  stepHint: { fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground, marginTop: 1 },
  roleGroup: { gap: 6 },
  quotaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 40,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  quotaRowLabel: {
    flex: 1,
    minWidth: 0,
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.foreground,
  },
  quotaRowValue: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.mutedForeground,
  },
  idleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 44,
    paddingVertical: 6,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    backgroundColor: colors.surface,
  },
  idleLabel: {
    flex: 1,
    minWidth: 0,
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.foreground,
  },
  activatePill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  activateTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 0.2,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    flexShrink: 0,
  },
  activeCard: {
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: radius.md,
    borderWidth: 1,
    backgroundColor: colors.surface,
  },
  activeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  activeLabel: {
    flex: 1,
    minWidth: 0,
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.foreground,
  },
  quotaStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 0,
  },
  quotaBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgBase,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quotaGlyph: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    lineHeight: 18,
    color: colors.foreground,
  },
  quotaValue: {
    width: 40,
    height: 28,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: `${colors.accent}88`,
    backgroundColor: colors.accentSubtle,
    textAlign: 'center',
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.foreground,
    paddingHorizontal: 2,
    paddingVertical: 0,
  },
  closeBtn: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatch: { width: 10, height: 10, borderRadius: 5 },
  stepControls: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  stepBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface2,
  },
  stepBtnOff: { opacity: 0.35 },
  stepBtnTxt: { fontSize: 22, color: colors.foreground, lineHeight: 26 },
  stepValue: {
    minWidth: 44,
    textAlign: 'center',
    fontFamily: fonts.sansBold,
    fontSize: 18,
    color: colors.foreground,
    fontVariant: ['tabular-nums'],
  },
  row: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    height: 52,
    maxHeight: 52,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowOn: { borderColor: colors.accent, backgroundColor: colors.accentSubtle },
  layoutStrip: {
    flexDirection: 'row',
    gap: 6,
    paddingRight: 4,
  },
  layoutCard: {
    minHeight: 34,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    paddingHorizontal: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  layoutCardOn: { borderColor: '#0B0E13', backgroundColor: '#0B0E13' },
  layoutCardLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    color: colors.foreground,
    textAlign: 'center',
  },
  layoutCardLabelOn: { color: '#9D88E6' },
  console: {
    gap: 10,
    padding: 12,
    borderRadius: 22,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.26)',
  },
  consoleKicker: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    marginBottom: -4,
  },
  tiles: { flexDirection: 'row', gap: 8 },
  tile: {
    flex: 1,
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 16,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tileLabel: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    textAlign: 'center',
  },
  tileControls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tileBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B0E13',
  },
  tileBtnTxt: { fontSize: 20, lineHeight: 22, color: '#9D88E6' },
  tileValue: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fonts.displaySemiBold,
    fontSize: 24,
    color: colors.foreground,
    fontVariant: ['tabular-nums'],
  },
  reservedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 52,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  reservedDots: { flexDirection: 'row' },
  reservedDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginRight: -4,
    borderWidth: 2,
    borderColor: colors.background,
  },
  chevronOpen: { transform: [{ rotate: '90deg' }] },
  rowCopy: { flex: 1 },
  rowKicker: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  rowValue: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.foreground, marginTop: 2 },
  chevron: { fontSize: 28, color: colors.mutedForeground, marginTop: -4 },
  modalRoot: { flex: 1, justifyContent: 'flex-end' },
  scrim: { ...({ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 } as const), backgroundColor: colors.scrim },
  sheet: {
    maxHeight: '82%',
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
    gap: spacing.sm,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.borderStrong,
    marginBottom: 4,
  },
  sheetTitle: { fontFamily: fonts.sansSemiBold, fontSize: 20, color: colors.foreground },
  sheetHint: { fontFamily: fonts.sans, fontSize: 13, color: colors.mutedForeground, marginBottom: 4 },
  sheetScroll: { maxHeight: 420 },
  sheetBody: { gap: 8, paddingBottom: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  card: {
    width: '31%',
    flexGrow: 1,
    minHeight: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    paddingHorizontal: 10,
    paddingVertical: 8,
    justifyContent: 'center',
  },
  cardOn: { borderColor: colors.accent, backgroundColor: colors.accentSubtle },
  cardLabel: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.foreground },
  cardLabelOn: { color: colors.accentText },
  cardHint: { fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground, marginTop: 2 },
  groupLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    marginTop: spacing.sm,
  },
  venueRow: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
  },
  venueOn: { borderColor: colors.accent, backgroundColor: colors.accentSubtle },
  venueLabel: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.foreground },
  venueLabelOn: { color: colors.accentText },
  venueCap: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground, marginTop: 2 },
  stdHint: { fontFamily: fonts.sans, fontSize: 13, color: colors.mutedForeground },
  reset: { alignItems: 'center', paddingVertical: spacing.md },
  resetTxt: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.accent },
}));
