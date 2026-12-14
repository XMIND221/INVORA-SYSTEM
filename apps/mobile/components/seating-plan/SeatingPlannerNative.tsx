import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, FlatList, Modal, Pressable, Text, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { hapticSelection } from '@/lib/haptics';
import {
  LAYOUT_BY,
  computePlan,
  normalizeConfig,
  planStats,
  validatePlan,
  usePlannerState,
  type PlannerConfig,
  type PlanSeat,
  type Viewport,
} from '@/modules/seating-plan';
import type { AccessTypeItem } from '@/lib/access-types';
import { useReducedMotion } from '@/components/access-catalog/useReducedMotion';
import { Badge } from '@/components/ux/Badge';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { PressableClean } from '@/components/PressableClean';
import { listEventGuests, type EventGuestListItem } from '@/services/inviter-guest.service';
import { assignEventSeat, fetchEventSeatClaims } from '@/services/seating-claims.service';
import { revivePlannerConfig } from '@/services/seating-plan.service';
import {
  arrangeReservedPlan,
  buildGuestSeatCatalog,
  configForReservedPage,
  eventReservedRoles,
  numberSeatsSequentially,
  paintAllSeats,
  seedReserved,
  tagSeatsByAccess,
  zonesFromReserved,
  type GuestSeatCatalogEntry,
} from './accessReserved';
import { PilotDock } from './NativeConfigBar';
import { NativePlanView } from './NativePlanView';
import { useCountMotion } from './planMotion';
import { SEAT_THEME } from './tokens';

export function SeatingPlannerNative({
  eventId,
  initialConfig,
  initialReserved,
  accessRoles = [],
  onConfigChange,
}: {
  eventId?: string;
  initialConfig?: Partial<PlannerConfig>;
  initialReserved?: Record<string, number>;
  accessRoles?: AccessTypeItem[];
  hasSavedConfig?: boolean;
  onConfigChange?: (
    config: PlannerConfig,
    reserved: Record<string, number>,
    guestSeats: GuestSeatCatalogEntry[],
  ) => void;
}) {
  useTheme();
  const reduce = useReducedMotion();
  const reservedRoles = useMemo(() => eventReservedRoles(accessRoles), [accessRoles]);
  const bootReserved = useMemo(() => {
    const seeded = seedReserved(reservedRoles);
    if (!initialReserved || Object.keys(initialReserved).length === 0) return seeded;
    const next = { ...seeded };
    for (const role of reservedRoles) {
      const qty = initialReserved[role.code];
      if (typeof qty === 'number' && Number.isFinite(qty)) next[role.code] = Math.max(0, Math.round(qty));
    }
    return next;
  }, [initialReserved, reservedRoles]);
  const boot = useMemo(() => {
    const base = revivePlannerConfig(initialConfig);
    return normalizeConfig({
      ...base,
      venue: 'free',
      zones: zonesFromReserved(bootReserved, base.layout),
    });
  }, [bootReserved, initialConfig]);
  const [state, dispatch] = usePlannerState(boot);
  const [reserved, setReserved] = useState<Record<string, number>>(bootReserved);
  const [vp, setVp] = useState<Viewport | null>(null);
  const [hover, setHover] = useState<PlanSeat | null>(null);
  const [page, setPage] = useState(0);
  const [assignOpen, setAssignOpen] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const queryClient = useQueryClient();
  const claimsQuery = useQuery({
    queryKey: ['event-seat-claims', eventId],
    queryFn: () => fetchEventSeatClaims(eventId ?? ''),
    enabled: !!eventId,
    refetchInterval: 12_000,
  });
  const guestsQuery = useQuery({
    queryKey: ['event-guests-seating', eventId],
    queryFn: () => listEventGuests(eventId ?? ''),
    enabled: !!eventId && assignOpen,
  });
  const pagerRef = useRef<FlatList>(null);
  const pageCodes = useRef<string[]>([]);
  const seeded = useRef(Object.keys(bootReserved).length > 0);

  useEffect(() => {
    if (seeded.current) return;
    if (reservedRoles.length === 0) return;
    setReserved(bootReserved);
    seeded.current = true;
  }, [bootReserved, reservedRoles]);

  const engineConfig = useMemo(() => {
    const hasReserved = Object.keys(reserved).length > 0;
    const canTables = Boolean(LAYOUT_BY[state.config.layout]?.count);
    return normalizeConfig({
      ...state.config,
      venue: 'free',
      mode: hasReserved && canTables ? 'tables' : state.config.mode,
      zones: zonesFromReserved(reserved, state.config.layout),
    });
  }, [reserved, state.config]);

  const plan = useMemo(() => {
    if (!vp) return null;
    try {
      return numberSeatsSequentially(computePlan(engineConfig, vp, state.blocked, state.zoom));
    } catch {
      return null;
    }
  }, [engineConfig, state.blocked, state.zoom, vp]);
  const accessPaint = useMemo(
    () => (plan ? tagSeatsByAccess(plan.seats, reservedRoles, reserved, engineConfig.layout) : undefined),
    [engineConfig.layout, plan, reserved, reservedRoles],
  );
  const previewPages = useMemo(() => {
    if (!vp) return [];
    return reservedRoles
      .filter((r) => (reserved[r.code] ?? 0) > 0)
      .map((r) => {
        const count = Math.round(reserved[r.code] ?? 0);
        let pagePlan = null;
        try {
          pagePlan = arrangeReservedPlan(
            computePlan(configForReservedPage(engineConfig, r.code, count), vp, {}, state.zoom),
            count,
          );
        } catch {
          pagePlan = null;
        }
        return {
          code: r.code,
          label: r.label,
          color: r.color,
          count,
          plan: pagePlan,
          paint: pagePlan ? paintAllSeats(pagePlan.seats, r) : undefined,
        };
      });
  }, [engineConfig, reserved, reservedRoles, state.zoom, vp]);

  const guestSeats = useMemo(() => {
    const plans = new Map(previewPages.filter((p) => p.plan).map((p) => [p.code, p.plan!]));
    return buildGuestSeatCatalog(reservedRoles, reserved, plans);
  }, [previewPages, reserved, reservedRoles]);

  useEffect(() => {
    onConfigChange?.(engineConfig, reserved, guestSeats);
  }, [engineConfig, guestSeats, onConfigChange, reserved]);

  useEffect(() => {
    const codes = previewPages.map((p) => p.code);
    const prev = pageCodes.current;
    const added = codes.filter((c) => !prev.includes(c));
    pageCodes.current = codes;
    if (codes.length === 0) {
      setPage(0);
      return;
    }
    if (prev.length === 0) {
      setPage(0);
      return;
    }
    if (added.length > 0) {
      const idx = codes.lastIndexOf(added[added.length - 1]!);
      setPage(idx);
      requestAnimationFrame(() => {
        pagerRef.current?.scrollToIndex({ index: idx, animated: true });
      });
      return;
    }
    if (page >= codes.length) {
      const idx = Math.max(0, codes.length - 1);
      setPage(idx);
      requestAnimationFrame(() => {
        pagerRef.current?.scrollToIndex({ index: idx, animated: true });
      });
    }
  }, [page, previewPages]);

  const stats = useMemo(() => (plan ? planStats(plan) : null), [plan]);
  const check = useMemo(() => (plan ? validatePlan(plan) : null), [plan]);
  const onToggle = useCallback(
    (seat: PlanSeat) => {
      setHover(seat);
      if (!eventId) dispatch({ type: 'toggleSeat', id: seat.id });
    },
    [dispatch, eventId],
  );

  const n = (v: number) => v.toLocaleString('fr-FR');
  const shownAvailable = useCountMotion(stats?.available ?? 0, reduce);
  const shownCapacity = useCountMotion(stats?.capacity ?? 0, reduce);
  const shownGroups = useCountMotion(stats?.groups?.value ?? 0, reduce);
  const layout = plan?.layout ?? null;
  const brief =
    stats && layout
      ? layout.kind === 'grid' && stats.groups
        ? `${n(shownGroups)} ${stats.groups.label.toLowerCase()} · ${n(shownCapacity)} places`
        : `${n(shownCapacity)} places`
      : 'Choisissez une disposition';
  const hoverPaint = hover ? accessPaint?.get(hover.id) : undefined;
  const hint = hover
    ? `${hoverPaint ? `${hoverPaint.label} · ` : ''}${hover.name} · ${hover.state === 'off' ? 'indisponible' : hover.state === 'free' ? 'libre' : 'disponible'}`
    : stats?.blocked
      ? `${stats.blocked} siège${stats.blocked > 1 ? 's' : ''} bloqué${stats.blocked > 1 ? 's' : ''} · touchez pour rétablir`
      : eventId
        ? 'Touchez une place, puis placez l’invité'
        : 'Touchez un siège pour le bloquer';
  const pageCode = previewPages[page]?.code ?? '';
  const selectedSeatId = hover && pageCode ? `${pageCode}:${hover.id}` : '';
  const occupantsFor = useCallback(
    (code: string) => {
      const map: Record<string, string> = {};
      const prefix = `${code}:`;
      for (const row of claimsQuery.data ?? []) {
        if (!row.seatId.startsWith(prefix)) continue;
        const first = row.guestName.trim().split(/\s+/)[0] || row.guestName;
        map[row.seatId.slice(prefix.length)] = first;
      }
      return map;
    },
    [claimsQuery.data],
  );
  const zoneGuests = useMemo(() => {
    const seated = new Set(
      (claimsQuery.data ?? [])
        .filter((row) => row.invitationId && row.seatId !== selectedSeatId)
        .map((row) => row.invitationId as string),
    );
    return (guestsQuery.data ?? []).filter(
      (guest) => guest.accessTypeCode === pageCode && !seated.has(guest.id),
    );
  }, [claimsQuery.data, guestsQuery.data, pageCode, selectedSeatId]);

  async function placeGuest(guest: EventGuestListItem) {
    if (!eventId || !selectedSeatId || assigning) return;
    setAssigning(true);
    try {
      await assignEventSeat(eventId, guest.id, selectedSeatId);
      await queryClient.invalidateQueries({ queryKey: ['event-seat-claims', eventId] });
      setAssignOpen(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      Alert.alert(
        'Place',
        message.includes('seat_taken')
          ? 'Cette place vient d’être prise.'
          : message.includes('wrong_zone')
            ? 'Cet invité n’est pas dans cette zone.'
            : 'La place n’a pas pu être enregistrée.',
      );
    } finally {
      setAssigning(false);
    }
  }

  const legend = useMemo(() => {
    if (!accessPaint) return [];
    const seen = new Map<string, { label: string; color: string }>();
    accessPaint.forEach((p) => {
      if (!seen.has(p.code)) seen.set(p.code, { label: p.label, color: p.color });
    });
    return [...seen.values()];
  }, [accessPaint]);

  return (
    <View style={styles.root}>
      <View
        style={styles.stage}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          const next = { w: Math.round(width), h: Math.round(height) };
          if (next.w < 8 || next.h < 8) return;
          setVp((prev) => (prev && prev.w === next.w && prev.h === next.h ? prev : next));
        }}
      >
        {plan && vp ? (
          previewPages.length > 0 ? (
            <>
              <FlatList
                ref={pagerRef}
                data={previewPages}
                keyExtractor={(item) => item.code}
                horizontal
                pagingEnabled
                style={styles.pager}
                showsHorizontalScrollIndicator={false}
                decelerationRate="fast"
                bounces={previewPages.length > 1}
                extraData={`${vp.w}x${vp.h}`}
                getItemLayout={(_, index) => ({ length: vp.w, offset: vp.w * index, index })}
                windowSize={3}
                initialNumToRender={1}
                onScrollToIndexFailed={({ index }) => {
                  setTimeout(() => pagerRef.current?.scrollToIndex({ index, animated: false }), 80);
                }}
                onMomentumScrollEnd={(e: NativeSyntheticEvent<NativeScrollEvent>) => {
                  const next = Math.round(e.nativeEvent.contentOffset.x / Math.max(1, vp.w));
                  if (next === page) return;
                  hapticSelection();
                  setPage(next);
                }}
                renderItem={({ item }) => (
                  <View style={{ width: vp.w, height: vp.h }}>
                    {item.plan ? (
                      <NativePlanView
                        plan={item.plan}
                        viewport={vp}
                        onToggle={onToggle}
                        accessPaint={item.paint}
                        occupants={occupantsFor(item.code)}
                        topInset={56}
                      />
                    ) : (
                      <View style={styles.stageEmpty}>
                        <Text style={styles.stageEmptyTxt}>Le plan apparaît ici.</Text>
                      </View>
                    )}
                    <View style={styles.overlay} pointerEvents="none">
                      <View style={styles.headRow}>
                        <View style={styles.glass}>
                          <View style={[styles.typeDot, { backgroundColor: item.color }]} />
                          <View style={styles.glassCopy}>
                            <Text style={[styles.typeTitle, { color: item.color }]} numberOfLines={1}>
                              {item.label}
                            </Text>
                            <Text style={styles.typeCount} numberOfLines={1}>
                              {item.plan
                                ? item.plan.seats.length < item.count
                                  ? `${n(item.plan.seats.length)} / ${n(item.count)} places`
                                  : `${n(item.plan.seats.length)} place${item.plan.seats.length > 1 ? 's' : ''}`
                                : `${n(item.count)} place${item.count > 1 ? 's' : ''}`}
                            </Text>
                          </View>
                        </View>
                        {previewPages.length > 1 ? (
                          <View style={[styles.glass, styles.pageGlass]}>
                            <View style={styles.dots}>
                              {previewPages.map((pg, i) => (
                                <View
                                  key={pg.code}
                                  style={[
                                    styles.dot,
                                    i === page && styles.dotOn,
                                    i === page ? { backgroundColor: pg.color } : null,
                                  ]}
                                />
                              ))}
                            </View>
                            <Text style={styles.pageTxt}>
                              {page + 1}/{previewPages.length}
                            </Text>
                          </View>
                        ) : null}
                      </View>
                    </View>
                  </View>
                )}
              />
            </>
          ) : (
            <>
              <NativePlanView
                plan={plan}
                viewport={vp}
                onToggle={onToggle}
                accessPaint={accessPaint}
              />
              <View style={styles.overlay} pointerEvents="none">
                <View style={styles.overlayTop}>
                  <Text style={styles.capacity}>{stats ? n(shownAvailable) : '—'}</Text>
                  <View style={styles.missionCopy}>
                    <Text style={styles.brief} numberOfLines={1}>
                      {hover ? hint : brief}
                    </Text>
                  </View>
                  {check ? (
                    <Badge
                      label={check.ok ? 'Conforme' : `${check.issues} conflit${check.issues > 1 ? 's' : ''}`}
                      tone={check.ok ? 'pro' : 'warning'}
                    />
                  ) : null}
                </View>
                {legend.length > 1 ? (
                  <View style={styles.legend}>
                    {legend.slice(0, 4).map((item) => (
                      <View key={item.label} style={styles.legendItem}>
                        <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                        <Text style={styles.legendTxt}>{item.label}</Text>
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>
            </>
          )
        ) : (
          <View style={styles.stageEmpty}>
            <Text style={styles.stageEmptyTxt}>Le plan apparaît ici.</Text>
          </View>
        )}
      </View>

      {eventId && hover && pageCode ? (
        <PressableClean
          style={styles.placeBtn}
          onPress={() => setAssignOpen(true)}
          pressedOpacity={0.9}
          accessibilityRole="button"
        >
          <Text style={styles.placeBtnTxt}>
            Placer un invité · {previewPages[page]?.label ?? pageCode} n°{hover.short}
          </Text>
        </PressableClean>
      ) : null}

      <Modal visible={assignOpen} transparent animationType="fade" onRequestClose={() => setAssignOpen(false)}>
        <Pressable style={styles.assignBackdrop} onPress={() => setAssignOpen(false)}>
          <Pressable style={styles.assignCard} onPress={() => undefined}>
            <Text style={styles.assignTitle}>Choisir l’invité</Text>
            <Text style={styles.assignHint}>
              {hover ? `Place n°${hover.short}` : 'Place'} · seuls les invités de cette zone sont proposés.
            </Text>
            {zoneGuests.length === 0 ? (
              <Text style={styles.assignEmpty}>
                {guestsQuery.isLoading ? 'Chargement des invités…' : 'Aucun invité libre dans cette zone.'}
              </Text>
            ) : (
              zoneGuests.map((guest) => (
                <PressableClean
                  key={guest.id}
                  style={styles.assignRow}
                  disabled={assigning}
                  onPress={() => void placeGuest(guest)}
                  pressedOpacity={0.9}
                >
                  <Text style={styles.assignName}>{guest.guestName}</Text>
                </PressableClean>
              ))
            )}
            <PressableClean style={styles.assignClose} onPress={() => setAssignOpen(false)} pressedOpacity={0.9}>
              <Text style={styles.assignCloseTxt}>Fermer</Text>
            </PressableClean>
          </Pressable>
        </Pressable>
      </Modal>

      <PilotDock
        config={engineConfig}
        stats={stats}
        dispatch={dispatch}
        roles={reservedRoles}
        reserved={reserved}
        onReservedChange={(code, value) =>
          setReserved((prev) => ({ ...prev, [code]: Math.max(1, Math.round(value)) }))
        }
      />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  placeBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 46,
    borderRadius: 18,
    backgroundColor: '#9D88E6',
  },
  placeBtnTxt: { fontFamily: fonts.sansBold, fontSize: 14, color: '#0B0E13' },
  assignBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  assignCard: {
    gap: 8,
    maxHeight: '70%',
    padding: spacing.lg,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    backgroundColor: colors.card,
  },
  assignTitle: { fontFamily: fonts.sansSemiBold, fontSize: 18, color: colors.textPrimary },
  assignHint: { fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary },
  assignEmpty: { fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary, paddingVertical: 8 },
  assignRow: {
    minHeight: 44,
    justifyContent: 'center',
    borderRadius: radius.md,
    paddingHorizontal: 12,
    backgroundColor: colors.background,
  },
  assignName: { fontFamily: fonts.sansMedium, fontSize: 15, color: colors.textPrimary },
  assignClose: { alignItems: 'center', minHeight: 40, justifyContent: 'center' },
  assignCloseTxt: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textSecondary },
  root: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.sm,
    paddingTop: 4,
    paddingBottom: 8,
    gap: 8,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    left: 0,
    paddingHorizontal: 10,
    paddingTop: 10,
    gap: 6,
  },
  headRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  glass: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    flexShrink: 1,
    paddingLeft: 10,
    paddingRight: 14,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: 'rgba(11,14,19,0.72)',
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.28)',
  },
  glassCopy: { flexShrink: 1, minWidth: 0 },
  typeDot: { width: 9, height: 9, borderRadius: 5 },
  typeTitle: {
    fontFamily: fonts.sansBold,
    fontSize: 14,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  typeCount: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    color: SEAT_THEME.ink300,
    marginTop: 1,
  },
  pageGlass: { paddingRight: 10, gap: 8 },
  pageTxt: { fontFamily: fonts.monoSemiBold, fontSize: 11, color: 'rgba(255,248,238,0.8)' },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(233,233,237,0.28)',
  },
  dotOn: { width: 14, borderRadius: 3 },
  overlayTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  capacity: {
    fontFamily: fonts.sansBold,
    fontSize: 22,
    color: SEAT_THEME.ink100,
    fontVariant: ['tabular-nums'],
    minWidth: 36,
  },
  missionCopy: { flex: 1 },
  brief: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: SEAT_THEME.ink200 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 7, height: 7, borderRadius: 4 },
  legendTxt: { fontFamily: fonts.sansMedium, fontSize: 10, color: SEAT_THEME.ink400 },
  stage: {
    flex: 1,
    minHeight: 0,
    borderRadius: 26,
    overflow: 'hidden',
    backgroundColor: SEAT_THEME.room,
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.34)',
  },
  pager: { flex: 1 },
  stageEmpty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  stageEmptyTxt: { color: SEAT_THEME.ink400, fontFamily: fonts.sans, fontSize: 13 },
}));
