/**
 * Supports — galerie Access Identity + enregistrement par type.
 */
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { PressableClean } from '@/components/PressableClean';
import { prefetchAccessCover } from '@/components/access-identity/AccessCoverImage';
import { SupportPreviewSheet } from '@/components/supports/SupportPreviewSheet';
import { SupportRegisterSheet } from '@/components/supports/SupportRegisterSheet';
import { SupportTypeCard } from '@/components/supports/SupportTypeCard';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import {
  buildSupportPreviewCard,
  invoraSupportsForUniverse,
  type InvoraSupportSpec,
  type SupportDocumentKind,
} from '@/lib/invora-support-catalog';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { SectionHeader } from '@/components/ux/SectionHeader';
import type { InvoraSupportDocumentProps } from '@/components/invora-card/InvoraSupportDocument';
import { hapticLight } from '@/lib/haptics';
import { resolveEventCoverUri } from '@/lib/resolve-event-cover';
import { UNIVERSE_ACCENT } from '@/lib/universe-journey-copy';
import { listEventGuests, listGuestAccessTypes } from '@/services/inviter-guest.service';
import type { ExperienceUniverse } from '@/types/experience-create';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const RAIL_ITEM_W = 88;

type EventLike = {
  id: string;
  slug?: string;
  title: string;
  description?: string | null;
  startsAt?: string | null;
  location?: string;
  locationAddress?: string;
  coverUrl?: string | null;
  categorySlug?: string;
};

type FilterId = 'all' | SupportDocumentKind;

type Props = {
  event: EventLike;
  coverUri?: string | null;
  universe: ExperienceUniverse;
  organizer?: string;
  dateLabel?: string;
  categorySlug: CreativeCategorySlug;
  embedded?: boolean;
};

function filterDefs(universe: ExperienceUniverse): { id: FilterId; label: string }[] {
  if (universe === 'vendre') {
    return [
      { id: 'all', label: 'Tous' },
      { id: 'ticket', label: 'Billets' },
      { id: 'team_badge', label: 'Badges' },
    ];
  }
  return [
    { id: 'all', label: 'Tous' },
    { id: 'access_card', label: 'Accès' },
    { id: 'team_badge', label: 'Badges' },
  ];
}

function shortName(label: string): string {
  return label
    .replace(/^Carte\s+/i, '')
    .replace(/^Billet\s+/i, '')
    .replace(/^Badge\s+/i, '');
}

export function SupportGenerationCenter({
  event,
  coverUri,
  universe,
  organizer,
  dateLabel,
  categorySlug,
  embedded,
}: Props) {
  useTheme();
  const router = useRouter();
  const accent = UNIVERSE_ACCENT[universe];
  const supports = useMemo(() => invoraSupportsForUniverse(universe), [universe]);
  const [filter, setFilter] = useState<FilterId>('all');
  const [focusId, setFocusId] = useState<string | null>(null);
  const [sheetSupport, setSheetSupport] = useState<InvoraSupportSpec | null>(null);
  const [registerSupport, setRegisterSupport] = useState<InvoraSupportSpec | null>(null);
  const [regenTick, setRegenTick] = useState(0);
  const railRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const eventCover = resolveEventCoverUri(coverUri, event.coverUrl);

  useEffect(() => {
    prefetchAccessCover(eventCover);
  }, [eventCover]);

  const typesQuery = useQuery({
    queryKey: ['support-access-types', event.id],
    queryFn: () => listGuestAccessTypes(event.id),
    enabled: !!event.id && universe === 'inviter',
    staleTime: 30_000,
  });

  const guestsQuery = useQuery({
    queryKey: ['event-guests', event.id],
    queryFn: () => listEventGuests(event.id),
    enabled: !!event.id && universe === 'inviter',
    staleTime: 20_000,
  });

  const issuedByCode = useMemo(() => {
    const map: Record<string, number> = {};
    for (const t of typesQuery.data ?? []) {
      map[t.code] = t.issued;
    }
    for (const g of guestsQuery.data ?? []) {
      const code = g.accessTypeCode.toLowerCase();
      if (map[code] == null) map[code] = 0;
    }
    return map;
  }, [typesQuery.data, guestsQuery.data]);

  const remainingByCode = useMemo(() => {
    const map: Record<string, number> = {};
    for (const t of typesQuery.data ?? []) {
      map[t.code] = t.remaining;
    }
    return map;
  }, [typesQuery.data]);

  const cards = useMemo(() => {
    void regenTick;
    return supports.map((support) => ({
      support,
      document: buildSupportPreviewCard({
        support,
        eventId: event.id,
        eventSlug: event.slug,
        title: event.title,
        subtitle: event.description ?? undefined,
        dateLabel,
        location: event.location,
        locationAddress: event.locationAddress,
        coverUri: eventCover,
        organizer,
        categorySlug,
        universe,
      }),
    }));
  }, [supports, event, eventCover, dateLabel, organizer, categorySlug, universe, regenTick]);

  const filtered = useMemo(() => {
    if (filter === 'all') return cards;
    return cards.filter((c) => c.support.documentKind === filter);
  }, [cards, filter]);

  useEffect(() => {
    if (filtered.length === 0) {
      setFocusId(null);
      return;
    }
    if (!focusId || !filtered.some((c) => c.support.id === focusId)) {
      setFocusId(filtered[0]!.support.id);
    }
  }, [filtered, focusId]);

  const focusIndex = useMemo(() => {
    if (!focusId) return 0;
    const idx = filtered.findIndex((c) => c.support.id === focusId);
    return idx >= 0 ? idx : 0;
  }, [filtered, focusId]);

  const focused = filtered[focusIndex] ?? null;
  const canPrev = filtered.length > 1 && focusIndex > 0;
  const canNext = filtered.length > 1 && focusIndex < filtered.length - 1;

  useEffect(() => {
    if (filtered.length <= 1) return;
    railRef.current?.scrollTo({
      x: Math.max(0, focusIndex * RAIL_ITEM_W - RAIL_ITEM_W),
      animated: true,
    });
  }, [focusIndex, filtered.length]);

  const sheetDocument = useMemo<InvoraSupportDocumentProps | null>(() => {
    if (!sheetSupport) return null;
    return cards.find((c) => c.support.id === sheetSupport.id)?.document ?? null;
  }, [sheetSupport, cards]);

  const filters = filterDefs(universe);

  function goToIndex(next: number) {
    const clamped = Math.max(0, Math.min(filtered.length - 1, next));
    const target = filtered[clamped];
    if (!target) return;
    hapticLight();
    setFocusId(target.support.id);
  }

  function handleRegenerate(support: InvoraSupportSpec) {
    hapticLight();
    setRegenTick((n) => n + 1);
    Alert.alert('Modèle synchronisé', `${support.label} actualisé depuis votre Mother Card.`);
  }

  function openStudio() {
    hapticLight();
    router.push(`/(tabs)/evenements/${event.id}/studio` as never);
  }

  function openRegister(support: InvoraSupportSpec) {
    hapticLight();
    if (support.documentKind === 'team_badge') {
      router.push(`/(tabs)/evenements/${event.id}/equipe` as never);
      return;
    }
    setRegisterSupport(support);
  }

  const focusedCode = focused?.support.accessCode?.toLowerCase() ?? '';
  const focusedIssued = issuedByCode[focusedCode] ?? 0;
  const focusedRemaining = remainingByCode[focusedCode];
  const canRegister =
    universe === 'inviter' &&
    focused &&
    (focused.support.documentKind === 'access_card' ||
      focused.support.documentKind === 'ticket' ||
      focused.support.documentKind === 'team_badge');

  return (
    <View style={[styles.wrap, embedded && styles.wrapEmbedded]}>
      {/* Ligne identité + filtres — pas de second titre */}
      <View style={styles.topBar}>
        <View style={styles.topCopy}>
          <SectionHeader eyebrow="Access Identity" title={event.title} />
        </View>
        {!embedded ? (
          <PressableClean style={styles.studioChip} onPress={openStudio} pressedOpacity={0.88}>
            <InvoraIcon name="sparkles" size={12} color={colors.mutedForeground} />
            <Text style={styles.studioChipTxt}>Studio</Text>
          </PressableClean>
        ) : null}
      </View>

      <View style={styles.segment}>
        {filters.map((f) => {
          const active = filter === f.id;
          return (
            <PressableClean
              key={f.id}
              style={[styles.segmentItem, active && { backgroundColor: `${accent}22` }]}
              onPress={() => {
                hapticLight();
                setFilter(f.id);
              }}
              pressedOpacity={0.9}
            >
              <Text style={[styles.segmentTxt, active && { color: accent }]}>{f.label}</Text>
            </PressableClean>
          );
        })}
      </View>

      {/* Scène : flèches uniquement ici */}
      {focused ? (
        <View style={styles.stage}>
          <View style={styles.stageRow}>
            <NavArrow
              direction="prev"
              accent={accent}
              disabled={!canPrev}
              onPress={() => goToIndex(focusIndex - 1)}
            />
            <View style={styles.stageCard}>
              <SupportTypeCard
                support={focused.support}
                document={focused.document}
                accent={accent}
                variant="stage"
                compactMeta
                onView={() => setSheetSupport(focused.support)}
                onRegister={canRegister ? () => openRegister(focused.support) : undefined}
                issuedCount={
                  focused.support.documentKind !== 'team_badge' ? focusedIssued : undefined
                }
              />
            </View>
            <NavArrow
              direction="next"
              accent={accent}
              disabled={!canNext}
              onPress={() => goToIndex(focusIndex + 1)}
            />
          </View>

          <View style={styles.stageFooter}>
            <Text style={styles.stageFooterTxt} numberOfLines={1}>
              {shortName(focused.support.label)}
              {filtered.length > 1 ? ` · ${focusIndex + 1}/${filtered.length}` : ''}
              {universe === 'inviter' && focused.support.documentKind !== 'team_badge'
                ? ` · ${focusedIssued} inscrit${focusedIssued !== 1 ? 's' : ''}`
                : ''}
              {focusedRemaining != null &&
              focused.support.documentKind !== 'team_badge' &&
              universe === 'inviter'
                ? ` · ${focusedRemaining} rest.`
                : ''}
            </Text>
            <PressableClean
              onPress={() => {
                hapticLight();
                setSheetSupport(focused.support);
              }}
              pressedOpacity={0.85}
            >
              <Text style={[styles.previewLink, { color: accent }]}>Aperçu</Text>
            </PressableClean>
          </View>
        </View>
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyTxt}>Aucun format dans ce filtre</Text>
        </View>
      )}

      {/* Rail — sélection tactile, sans 2e paire de flèches */}
      {filtered.length > 1 ? (
        <View style={styles.railBlock}>
          <SectionHeader eyebrow="Access Identity" title="Formats" />
          <ScrollView
            ref={railRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.rail}
          >
            {filtered.map(({ support, document }) => (
              <SupportTypeCard
                key={support.id}
                support={support}
                document={document}
                accent={accent}
                variant="rail"
                selected={support.id === focused?.support.id}
                onView={() => {
                  hapticLight();
                  setFocusId(support.id);
                }}
              />
            ))}
          </ScrollView>
        </View>
      ) : null}

      <SupportPreviewSheet
        visible={!!sheetSupport}
        support={sheetSupport}
        document={sheetDocument}
        onClose={() => setSheetSupport(null)}
        onRegenerate={() => sheetSupport && handleRegenerate(sheetSupport)}
        onRegister={
          sheetSupport && sheetSupport.documentKind !== 'team_badge'
            ? () => {
                setSheetSupport(null);
                openRegister(sheetSupport);
              }
            : undefined
        }
      />

      <SupportRegisterSheet
        visible={!!registerSupport}
        eventId={event.id}
        support={registerSupport}
        accent={accent}
        onClose={() => setRegisterSupport(null)}
        onRegistered={() => {
          void typesQuery.refetch();
          void guestsQuery.refetch();
        }}
      />
    </View>
  );
}

function NavArrow({
  direction,
  accent,
  disabled,
  onPress,
}: {
  direction: 'prev' | 'next';
  accent: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <PressableClean
      accessibilityRole="button"
      accessibilityLabel={direction === 'prev' ? 'Format précédent' : 'Format suivant'}
      disabled={disabled}
      onPress={onPress}
      pressedOpacity={0.85}
      style={[
        styles.navArrow,
        {
          borderColor: disabled ? colors.border : `${accent}55`,
          backgroundColor: disabled ? colors.card : `${accent}14`,
          opacity: disabled ? 0.35 : 1,
        },
      ]}
    >
      <InvoraIcon
        name={direction === 'prev' ? 'chevron-back' : 'chevron-forward'}
        size={18}
        color={disabled ? colors.mutedForeground : accent}
      />
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    gap: spacing.md,
    paddingBottom: spacing.lg,
  },
  wrapEmbedded: {
    paddingBottom: 0,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  topCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  studioChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  studioChipTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  segment: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    padding: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    gap: 2,
  },
  segmentItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: radius.pill,
  },
  segmentTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.mutedForeground,
  },
  stage: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  stageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    gap: spacing.xs,
  },
  stageCard: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
  },
  stageFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: spacing.sm,
    gap: spacing.sm,
  },
  stageFooterTxt: {
    flex: 1,
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.mutedForeground,
  },
  previewLink: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
  },
  navArrow: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  empty: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
  emptyTxt: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.mutedForeground,
  },
  railBlock: {
    gap: spacing.sm,
  },
  rail: {
    paddingHorizontal: 2,
    gap: 4,
    paddingBottom: 2,
  },
}));
