import { useRef, useState } from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { AccessDetailSheet } from '@/components/access-catalog/AccessDetailSheet';
import { AccessPreviewBoard } from '@/components/access-catalog/AccessPreviewBoard';
import { AccessQR } from '@/components/access-catalog/AccessQR';
import { QR_SIZE } from '@/components/access-catalog/AccessPass';
import {
  ACCESS_PASS_WIDTH,
  OfficialAccessPass,
  type OfficialAccessPassSize,
} from '@/components/access-identity/OfficialAccessPass';
import { officialAccessByCode, type AccessType } from '@/lib/access-catalog/accessTheme';
import { storyInputFromDraft } from '@/lib/access-catalog/from-live';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import {
  accessPassLiveFromDraft,
  accessPassTypeFromLabel,
} from '@/lib/access-identity/from-pass';
import type { AccessTypeItem } from '@/lib/access-types';
import { hapticSelection } from '@/lib/haptics';
import type { ExperienceCreateDraft } from '@/types/experience-create';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const PASS_ASPECT = 340 / 580;

function holderInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '—';
  return parts
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('');
}

type Props = {
  draft: ExperienceCreateDraft;
  enabledGuestTypes: AccessTypeItem[];
  totalAccess: number;
  enabledTeamTypes?: AccessTypeItem[];
};

/**
 * Étape 6 — une carte par écran, glisser pour les autres.
 */
export function CreateAccessPreviewWorkspace({
  draft,
  enabledGuestTypes,
  totalAccess,
  enabledTeamTypes = [],
}: Props) {
  useTheme();
  const { width: winW } = useWindowDimensions();
  const trackRef = useRef<ScrollView>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [detailIndex, setDetailIndex] = useState<number | null>(null);
  const previewCards = [...enabledGuestTypes, ...enabledTeamTypes];
  const teamQty = enabledTeamTypes.reduce((s, r) => s + r.quantity, 0);
  const officialTypes = previewCards
    .map((role) => officialAccessByCode(role.code))
    .filter((type): type is AccessType => Boolean(type));

  const passSize: OfficialAccessPassSize = winW < 340 ? 'md' : 'lg';
  const nativeW = ACCESS_PASS_WIDTH[passSize];
  const nativeH = Math.round(nativeW / PASS_ASPECT);
  const cardW = Math.min(winW - 16, Math.max(nativeW, Math.round(winW * 0.94)));
  const scale = cardW / nativeW;
  const cardH = Math.round(nativeH * scale);
  const gap = 16;
  const snap = cardW + gap;
  const side = Math.max(8, Math.round((winW - cardW) / 2));

  const focusRole = previewCards[activeIndex] ?? previewCards[0] ?? null;

  function goTo(index: number) {
    const clamped = Math.max(0, Math.min(previewCards.length - 1, index));
    trackRef.current?.scrollTo({ x: clamped * snap, animated: true });
    if (clamped !== activeIndex) {
      hapticSelection();
      setActiveIndex(clamped);
    }
  }

  function onMomentumEnd(e: NativeSyntheticEvent<NativeScrollEvent>) {
    const next = Math.round(e.nativeEvent.contentOffset.x / snap);
    const clamped = Math.max(0, Math.min(previewCards.length - 1, next));
    if (clamped !== activeIndex) {
      hapticSelection();
      setActiveIndex(clamped);
    }
  }

  if (!previewCards.length || !focusRole) {
    return (
      <View style={styles.wrap}>
        <Text style={styles.stepTitle}>Aperçu</Text>
        <Text style={styles.stepSub}>
          Aucun type configuré. Revenez à Accès pour activer au moins un type.
        </Text>
      </View>
    );
  }

  const focusQty = focusRole.quantity;
  const focusKind = focusRole.group === 'team' ? (focusQty > 1 ? 'badges' : 'badge') : focusQty > 1 ? 'places' : 'place';
  const focusOfficial = officialAccessByCode(focusRole.code);
  const hasMore = previewCards.length > 1;
  const canPrev = hasMore && activeIndex > 0;
  const canNext = hasMore && activeIndex < previewCards.length - 1;
  const sheetOpen =
    detailIndex == null
      ? null
      : officialTypes.findIndex((type) => type === officialAccessByCode(previewCards[detailIndex]?.code ?? ''));
  const sheetIndex = sheetOpen != null && sheetOpen >= 0 ? sheetOpen : null;
  const detailOpen = sheetIndex != null;

  const detailPane = (
    <AccessDetailSheet
      presentation="page"
      types={officialTypes}
      index={sheetIndex}
      onIndexChange={(next) => {
        const type = officialTypes[next];
        if (!type) return;
        const cardAt = previewCards.findIndex((role) => officialAccessByCode(role.code)?.key === type.key);
        if (cardAt >= 0) {
          setDetailIndex(cardAt);
          goTo(cardAt);
        }
      }}
      onClose={() => setDetailIndex(null)}
      story={storyInputFromDraft(draft, focusOfficial?.name ?? focusRole.label)}
      getPassData={(type) => {
        const name = draft.organizer?.trim() || '—';
        return {
          eventTitle: draft.title?.trim() || '—',
          eventWhen: draft.date?.trim() || '—',
          holderName: name,
          holderInitials: holderInitials(name),
          serial: type.num,
          status: 'active',
          qr: <AccessQR value={`INVORA:PREVIEW:${type.key}`} size={QR_SIZE} />,
        };
      }}
    />
  );

  if (detailOpen) {
    return <View style={styles.wrap}>{detailPane}</View>;
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.head}>
        <Text style={styles.stepTitle}>Aperçu</Text>
        <Text style={styles.stepSub} numberOfLines={2}>
          {focusRole.label} · {focusQty} {focusKind}
          {hasMore ? ` · ${activeIndex + 1} / ${previewCards.length}` : ''}
          {totalAccess > 0 ? ` · ${totalAccess} place${totalAccess > 1 ? 's' : ''}` : ''}
          {teamQty > 0 ? ` · ${teamQty} badge${teamQty > 1 ? 's' : ''}` : ''}
        </Text>
      </View>

      <View style={styles.carouselShell}>
        <ScrollView
          ref={trackRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          snapToInterval={snap}
          snapToAlignment="start"
          disableIntervalMomentum
          nestedScrollEnabled
          directionalLockEnabled
          bounces
          contentContainerStyle={[styles.track, { paddingHorizontal: side }]}
          onMomentumScrollEnd={onMomentumEnd}
        >
          {previewCards.map((role, i) => {
            const official = officialAccessByCode(role.code);
            const passType = accessPassTypeFromLabel(
              role.code?.startsWith('custom_')
                ? `${role.label} ${role.code}`
                : role.code || role.label,
            );
            const live = accessPassLiveFromDraft(draft, {
              name: role.label,
              code: role.code || passType,
            });

            return (
              <View
                key={`${role.code}-${i}`}
                style={[
                  styles.slide,
                  {
                    width: cardW,
                    marginRight: i === previewCards.length - 1 ? 0 : gap,
                  },
                ]}
              >
                {official ? (
                  <AccessPreviewBoard
                    type={official}
                    index={i}
                    eventTitle={draft.title?.trim() || '—'}
                    eventWhen={[draft.date, draft.time].filter(Boolean).join(' · ')}
                    eventWhere={draft.location?.trim() || draft.locationCity?.trim() || ''}
                    quantity={role.quantity}
                    quantityKind={role.group === 'team' ? (role.quantity > 1 ? 'badges' : 'badge') : role.quantity > 1 ? 'places' : 'place'}
                    coverUrl={draft.coverUri?.trim() || draft.coverUrl?.trim() || null}
                    onPress={() => setDetailIndex(i)}
                  />
                ) : (
                  <View style={[styles.passFrame, { width: cardW, height: cardH }]}>
                    <View
                      collapsable={false}
                      style={{
                        width: nativeW,
                        height: nativeH,
                        transform: [{ scale }],
                        position: 'absolute',
                        left: (cardW - nativeW) / 2,
                        top: (cardH - nativeH) / 2,
                      }}
                    >
                      <OfficialAccessPass type={passType} live={live} size={passSize} />
                    </View>
                  </View>
                )}
              </View>
            );
          })}
        </ScrollView>
        {canPrev ? (
          <PressableClean
            style={[styles.peekBtn, styles.peekLeft]}
            onPress={() => goTo(activeIndex - 1)}
            accessibilityLabel="Accès précédent"
            pressedOpacity={0.85}
          >
            <InvoraIcon name="chevron-back" size={16} color={colors.goldSoft} />
          </PressableClean>
        ) : null}
        {canNext ? (
          <PressableClean
            style={[styles.peekBtn, styles.peekRight]}
            onPress={() => goTo(activeIndex + 1)}
            accessibilityLabel="Accès suivant"
            pressedOpacity={0.85}
          >
            <InvoraIcon name="chevron-forward" size={16} color={colors.goldSoft} />
          </PressableClean>
        ) : null}
      </View>

      {hasMore ? (
        <View style={styles.swipeHint} accessibilityLabel="Glisser pour voir les autres accès">
          <InvoraIcon name="chevron-back" size={12} color={colors.textMuted} />
          <Text style={styles.swipeHintTxt}>
            Glisser · {activeIndex + 1} / {previewCards.length}
          </Text>
          <InvoraIcon name="chevron-forward" size={12} color={colors.textMuted} />
        </View>
      ) : null}

      {focusOfficial ? null : (
        <Text style={styles.disclaimer}>QR d’aperçu — non scannable à l’entrée.</Text>
      )}

      {previewCards.length > 1 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {previewCards.map((role, i) => {
            const on = i === activeIndex;
            return (
              <PressableClean
                key={`${role.code}-chip-${i}`}
                style={[styles.chip, on && styles.chipOn]}
                onPress={() => goTo(i)}
                pressedOpacity={0.9}
              >
                <Text style={[styles.chipTxt, on && styles.chipTxtOn]} numberOfLines={1}>
                  {role.label}
                </Text>
                <Text style={[styles.chipQty, on && styles.chipQtyOn]}>{String(role.quantity)}</Text>
              </PressableClean>
            );
          })}
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    gap: spacing.sm,
  },
  head: {
    gap: 4,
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
  carouselShell: {
    marginHorizontal: -spacing.screenGutter,
    overflow: 'visible',
    position: 'relative',
  },
  peekBtn: {
    position: 'absolute',
    top: '50%',
    marginTop: -20,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: `${colors.gold}55`,
    backgroundColor: colors.surface,
    zIndex: 4,
  },
  peekLeft: {
    left: 6,
  },
  peekRight: {
    right: 6,
  },
  swipeHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  swipeHintTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
  },
  track: {
    alignItems: 'flex-start',
    paddingVertical: 4,
  },
  slide: {
    alignItems: 'center',
    overflow: 'visible',
  },
  passFrame: {
    overflow: 'visible',
  },
  disclaimer: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
    textAlign: 'center',
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipOn: {
    borderColor: `${colors.gold}66`,
    backgroundColor: colors.accentSubtle,
  },
  chipTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textSecondary,
    maxWidth: 140,
  },
  chipTxtOn: {
    fontFamily: fonts.sansSemiBold,
    color: colors.foreground,
  },
  chipQty: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    color: colors.textMuted,
  },
  chipQtyOn: {
    color: colors.goldSoft,
  },
}));
