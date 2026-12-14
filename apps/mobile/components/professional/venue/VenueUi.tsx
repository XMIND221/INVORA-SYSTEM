/**
 * Briques visuelles communes de l'espace établissement (fond sombre LUX) :
 * en-tête compact, tuiles 4 colonnes, cartes basses, ligne de chiffres fine,
 * état vide qui guide. Même grammaire que l'onglet Compte : peu de hauteur,
 * listes serrées, une seule action principale par écran.
 */
import type { ReactNode } from 'react';
import { RefreshControl, ScrollView, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIon, type InvoraIonName } from '@/components/invora/IconSymbol';
import { LUX } from '@/components/professional/onboarding/OnboardingKit';
import { colors, fonts, createThemedStyles } from '@/constants/theme';

export { LUX };

export function VenueScroll({
  children,
  refreshing,
  onRefresh,
}: {
  children: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
}) {
  return (
    <ScrollView
      contentContainerStyle={s.body}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        onRefresh ? (
          <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={LUX.goldBright} />
        ) : undefined
      }
    >
      {children}
    </ScrollView>
  );
}

/** En-tête compact : petit libellé, titre, ligne d'état, action à droite. */
export function VenueHead({
  kicker,
  title,
  meta,
  status,
  right,
}: {
  kicker: string;
  title: string;
  meta?: string | null;
  status?: { label: string; tone: 'ok' | 'wait' | 'off' } | null;
  right?: ReactNode;
}) {
  return (
    <View style={s.head}>
      <View style={s.flex}>
        <View style={s.kickerRow}>
          <Text style={s.kicker}>{kicker}</Text>
          {status ? (
            <View style={[s.pill, status.tone === 'ok' ? s.pillOk : status.tone === 'wait' ? s.pillWait : s.pillOff]}>
              <View
                style={[
                  s.dot,
                  { backgroundColor: status.tone === 'ok' ? LUX.ok : status.tone === 'wait' ? colors.warning : LUX.muted },
                ]}
              />
              <Text style={s.pillTxt}>{status.label}</Text>
            </View>
          ) : null}
        </View>
        <Text style={s.title} numberOfLines={1}>
          {title}
        </Text>
        {meta ? (
          <Text style={s.meta} numberOfLines={1}>
            {meta}
          </Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}

/** Petit bouton rond doré (action principale compacte). */
export function VenueRoundAction({
  icon,
  label,
  onPress,
}: {
  icon: InvoraIonName;
  label: string;
  onPress: () => void;
}) {
  return (
    <PressableClean
      style={s.round}
      onPress={onPress}
      pressedOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <InvoraIon name={icon} size={20} color={LUX.onGold} />
    </PressableClean>
  );
}

export type VenueTile = { id: string; icon: InvoraIonName; label: string; value?: string; onPress: () => void };

/** Raccourcis 4 colonnes. */
export function VenueTiles({ tiles }: { tiles: VenueTile[] }) {
  const cols = tiles.length <= 4 || tiles.length % 4 === 0 ? 4 : tiles.length % 3 === 0 ? 3 : 4;
  const width = cols === 4 ? '23.2%' : '31.6%';
  return (
    <View style={s.tiles}>
      {tiles.map((t) => (
        <PressableClean
          key={t.id}
          style={[s.tile, { width }]}
          onPress={t.onPress}
          pressedOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel={t.label}
        >
          <View style={s.tileIcon}>
            <InvoraIon name={t.icon} size={17} color={LUX.gold} />
          </View>
          <Text style={s.tileLabel} numberOfLines={1}>
            {t.label}
          </Text>
          {t.value ? (
            <Text style={s.tileValue} numberOfLines={1}>
              {t.value}
            </Text>
          ) : null}
        </PressableClean>
      ))}
    </View>
  );
}

/** Chiffres sur une seule ligne fine. */
export function VenueStatLine({
  items,
}: {
  items: { label: string; value: string; tone?: 'ok' | 'error' | 'default' }[];
}) {
  return (
    <View style={s.statLine}>
      {items.map((it, i) => (
        <View key={it.label} style={[s.statCell, i > 0 && s.statSep]}>
          <Text
            style={[
              s.statValue,
              it.tone === 'ok' && { color: LUX.ok },
              it.tone === 'error' && { color: LUX.error },
            ]}
            numberOfLines={1}
          >
            {it.value}
          </Text>
          <Text style={s.statLabel} numberOfLines={1}>
            {it.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

/** Carte basse avec titre de section optionnel. */
export function VenueCard({
  kicker,
  aside,
  children,
  style,
}: {
  kicker?: string;
  aside?: ReactNode;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[s.card, style]}>
      {kicker || aside ? (
        <View style={s.cardHead}>
          {kicker ? <Text style={s.cardKicker}>{kicker}</Text> : <View />}
          {aside}
        </View>
      ) : null}
      {children}
    </View>
  );
}

/** Ligne de liste serrée. */
export function VenueRow({
  icon,
  title,
  meta,
  right,
  onPress,
  last,
}: {
  icon?: InvoraIonName;
  title: string;
  meta?: string | null;
  right?: ReactNode;
  onPress?: () => void;
  last?: boolean;
}) {
  const body = (
    <>
      {icon ? (
        <View style={s.rowIcon}>
          <InvoraIon name={icon} size={16} color={LUX.gold} />
        </View>
      ) : null}
      <View style={s.flex}>
        <Text style={s.rowTitle} numberOfLines={1}>
          {title}
        </Text>
        {meta ? (
          <Text style={s.rowMeta} numberOfLines={1}>
            {meta}
          </Text>
        ) : null}
      </View>
      {right ?? (onPress ? <InvoraIon name="chevron-forward" size={15} color={LUX.muted} /> : null)}
    </>
  );
  return onPress ? (
    <PressableClean style={[s.row, !last && s.rowSep]} onPress={onPress} pressedOpacity={0.85} accessibilityRole="button">
      {body}
    </PressableClean>
  ) : (
    <View style={[s.row, !last && s.rowSep]}>{body}</View>
  );
}

/** Pastille cliquable (suggestion, filtre). */
export function VenueChip({
  label,
  icon,
  onPress,
  on,
}: {
  label: string;
  icon?: InvoraIonName;
  onPress: () => void;
  on?: boolean;
}) {
  return (
    <PressableClean
      style={[s.chip, on && s.chipOn]}
      onPress={onPress}
      pressedOpacity={0.85}
      accessibilityRole="button"
    >
      {icon ? <InvoraIon name={icon} size={13} color={on ? LUX.onGold : LUX.gold} /> : null}
      <Text style={[s.chipTxt, on && s.chipTxtOn]} numberOfLines={1}>
        {label}
      </Text>
    </PressableClean>
  );
}

/** État vide qui guide : une phrase + la prochaine action concrète. */
export function VenueGuideEmpty({
  icon,
  title,
  hint,
  children,
}: {
  icon: InvoraIonName;
  title: string;
  hint?: string;
  children?: ReactNode;
}) {
  return (
    <View style={s.guide}>
      <View style={s.guideTop}>
        <View style={s.guideIcon}>
          <InvoraIon name={icon} size={16} color={LUX.gold} />
        </View>
        <View style={s.flex}>
          <Text style={s.guideTitle}>{title}</Text>
          {hint ? <Text style={s.guideHint}>{hint}</Text> : null}
        </View>
      </View>
      {children}
    </View>
  );
}

export function VenuePill({ label, tone }: { label: string; tone: 'ok' | 'wait' | 'off' }) {
  return (
    <View style={[s.pill, tone === 'ok' ? s.pillOk : tone === 'wait' ? s.pillWait : s.pillOff]}>
      <Text style={[s.pillTxt, { color: tone === 'ok' ? LUX.ok : tone === 'wait' ? colors.warning : LUX.muted }]}>
        {label}
      </Text>
    </View>
  );
}

export const venueText = createThemedStyles(() => ({
  kicker: { fontFamily: fonts.monoSemiBold, fontSize: 9.5, letterSpacing: 1.6, color: LUX.gold },
  link: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: LUX.gold },
  muted: { fontFamily: fonts.sans, fontSize: 12, color: LUX.muted },
}));

const s = createThemedStyles(() => ({
  body: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 40, gap: 12 },
  flex: { flex: 1, minWidth: 0 },

  head: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 2 },
  kickerRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  kicker: { fontFamily: fonts.monoSemiBold, fontSize: 9.5, letterSpacing: 1.6, color: LUX.gold },
  title: { fontFamily: fonts.displaySemiBold, fontSize: 21, lineHeight: 26, letterSpacing: -0.3, color: LUX.ivory, marginTop: 2 },
  meta: { fontFamily: fonts.sans, fontSize: 12, color: LUX.muted, marginTop: 1 },

  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, borderWidth: 1 },
  pillOk: { borderColor: colors.success, backgroundColor: colors.successSubtle },
  pillWait: { borderColor: colors.warning, backgroundColor: colors.warningSubtle },
  pillOff: { borderColor: LUX.border, backgroundColor: colors.surfaceElevated },
  dot: { width: 5, height: 5, borderRadius: 3 },
  pillTxt: { fontFamily: fonts.monoSemiBold, fontSize: 8.5, letterSpacing: 1.1, color: LUX.ivory },

  round: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: LUX.goldBright,
  },

  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between' },
  tile: {
    alignItems: 'center',
    gap: 4,
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 14,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.border,
  },
  tileIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSubtle,
  },
  tileLabel: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: LUX.ivory },
  tileValue: { fontFamily: fonts.monoSemiBold, fontSize: 10, color: LUX.muted },

  statLine: {
    flexDirection: 'row',
    borderRadius: 14,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.border,
    paddingVertical: 8,
  },
  statCell: { flex: 1, alignItems: 'center', paddingHorizontal: 6 },
  statSep: { borderLeftWidth: 1, borderLeftColor: colors.border },
  statValue: { fontFamily: fonts.displaySemiBold, fontSize: 16, color: LUX.ivory },
  statLabel: { fontFamily: fonts.sans, fontSize: 10.5, color: LUX.muted, marginTop: 1 },

  card: {
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.border,
  },
  cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardKicker: { fontFamily: fonts.monoSemiBold, fontSize: 9.5, letterSpacing: 1.6, color: LUX.gold },

  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9 },
  rowSep: { borderBottomWidth: 1, borderBottomColor: colors.border },
  rowIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSubtle,
  },
  rowTitle: { fontFamily: fonts.sansSemiBold, fontSize: 13.5, color: LUX.ivory },
  rowMeta: { fontFamily: fonts.sans, fontSize: 11.5, color: LUX.muted, marginTop: 1 },

  chip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.accentSubtle,
  },
  chipOn: { backgroundColor: LUX.goldBright, borderColor: LUX.goldBright },
  chipTxt: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: LUX.ivory },
  chipTxtOn: { color: LUX.onGold },

  guide: {
    gap: 10,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    backgroundColor: colors.accentSubtle,
  },
  guideTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  guideIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSubtle,
  },
  guideTitle: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: LUX.ivory },
  guideHint: { fontFamily: fonts.sans, fontSize: 12, color: LUX.muted, marginTop: 1 },
}));
