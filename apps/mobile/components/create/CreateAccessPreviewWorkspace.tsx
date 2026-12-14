import { useState } from 'react';
import { ScrollView, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { AccessPassCard, PASS_ASPECT } from '@/components/create/AccessPassCard';
import { InvoraAccessSheet } from '@/components/create/InvoraAccessSheet';
import { type PassPreview, type PassTier } from '@/components/create/InvoraPassCard';
import { officialAccessByCode, type AccessType } from '@/lib/access-catalog/accessTheme';
import type { AccessTypeItem } from '@/lib/access-types';
import { hapticSelection } from '@/lib/haptics';
import type { ExperienceCreateDraft } from '@/types/experience-create';
import { colors, fonts, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  draft: ExperienceCreateDraft;
  enabledGuestTypes: AccessTypeItem[];
  totalAccess: number;
  enabledTeamTypes?: AccessTypeItem[];
  /** Déjà calculé par l’app, par ex. « 22 accès · 19 800 FCFA. » */
  summary?: string;
  /** Ajoute la phrase de paiement sous le résumé. */
  paymentAtDistribution?: boolean;
  /** Appelé dès que l’organisateur ouvre au moins une carte pour vérifier les infos. */
  onCardOpened?: () => void;
};

function tierOf(card: AccessTypeItem): PassTier {
  const code = card.code.toLowerCase();
  if (code === 'vip' || code === 'vvip') return 'vip';
  if (code === 'famille' || code.includes('famil')) return 'famille';
  if (card.group === 'team') return 'staff';
  return 'invite';
}

const TILE_ASPECT = PASS_ASPECT;

/**
 * Pile : la carte de devant reste entière ; celles de derrière ne montrent
 * que leur en-tête (42 px mini). Les cartes rétrécissent un peu si besoin,
 * jamais sous 270 px de large ; au-delà, la pile défile.
 */
function fitStack(count: number, boxW: number, boxH: number) {
  const maxW = Math.min(boxW, 420);
  if (count <= 1) return { cardW: maxW, cardH: maxW / TILE_ASPECT, peek: 0 };
  const PEEK_MIN = 42;
  const PEEK_MAX = 72;
  let cardW = maxW;
  let cardH = cardW / TILE_ASPECT;
  let peek = Math.min(PEEK_MAX, (boxH - cardH) / (count - 1));
  if (peek < PEEK_MIN) {
    peek = PEEK_MIN;
    const fitH = boxH - (count - 1) * PEEK_MIN;
    cardW = Math.max(Math.min(maxW, 270), Math.min(maxW, fitH * TILE_ASPECT));
    cardH = cardW / TILE_ASPECT;
  }
  return { cardW, cardH, peek };
}

/**
 * Étape 6 — pile de passes. Un appui ouvre la fenêtre, la pile reste derrière.
 */
export function CreateAccessPreviewWorkspace({
  draft,
  enabledGuestTypes,
  totalAccess,
  enabledTeamTypes = [],
  summary,
  paymentAtDistribution = false,
  onCardOpened,
}: Props) {
  useTheme();
  const { width: winW, height: winH } = useWindowDimensions();
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [opened, setOpened] = useState<number | null>(null);
  const cards = [...enabledGuestTypes, ...enabledTeamTypes];

  const passes: Array<PassPreview & { official: AccessType | null }> = cards.map((card) => {
    const official = officialAccessByCode(card.code) ?? null;
    const role = card;
    const name = role.code?.startsWith('custom_') ? card.label : (official?.name ?? card.label);
    const unit =
      card.group === 'team'
        ? card.quantity > 1
          ? 'badges'
          : 'badge'
        : card.quantity > 1
          ? 'places'
          : 'place';
    return {
      key: card.code,
      code: card.code,
      official,
      tier: tierOf(card),
      name,
      quantity: card.quantity,
      unit,
      eyebrow: official?.name,
      title: official?.label,
      description: official?.description,
      zones: official?.zones,
      perks: official?.perks,
    };
  });

  const availW = box.w || Math.max(160, winW - 8);
  const availH = box.h || Math.round(winH * 0.46);
  const stack = fitStack(Math.max(passes.length, 1), availW, Math.max(140, availH));

  function select(index: number) {
    const clamped = Math.max(0, Math.min(passes.length - 1, index));
    hapticSelection();
    setOpened(clamped);
    onCardOpened?.();
  }

  if (!passes.length) {
    return (
      <View style={styles.wrap}>
        <Text style={styles.title}>Aperçu</Text>
        <Text style={styles.summary}>Aucun type configuré. Revenez à Accès pour activer au moins un type.</Text>
      </View>
    );
  }

  const line =
    summary ??
    `${totalAccess} accès`;

  return (
    <View style={styles.wrap}>
      <Text style={styles.kicker}>APERÇU</Text>
      <Text style={styles.title}>Vos accès</Text>
      <Text style={styles.summary}>
        <Text style={styles.summaryStrong}>{line}</Text>
        {paymentAtDistribution ? ' Le paiement se fait à la distribution.' : ''}
      </Text>

      <View
        style={styles.stage}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          setBox((prev) => (prev.w === width && prev.h === height ? prev : { w: width, h: height }));
        }}
      >
        <ScrollView
          style={{ alignSelf: 'stretch' }}
          contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 6 }}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled
        >
        <View
          accessibilityLabel="Accès choisis"
          style={[
            styles.accessList,
            { height: stack.cardH + Math.max(0, passes.length - 1) * stack.peek, width: stack.cardW },
          ]}
        >
          {passes.map((pass, i) => (
            <View key={pass.key} style={{ position: 'absolute', left: 0, right: 0, top: i * stack.peek, zIndex: i, width: stack.cardW }}>
              <AccessPassCard
                type={pass.official}
                name={pass.name}
                count={pass.quantity}
                unit={pass.unit}
                eventTitle={draft.title?.trim() || draft.categoryLabel || undefined}
                eventDate={draft.date}
                eventTime={draft.time}
                eventPlace={draft.location}
                index={i}
                onPress={() => select(i)}
              />
            </View>
          ))}
        </View>
        </ScrollView>
      </View>

      <Text style={styles.hint}>Aperçu de ce que l’invité reçoit</Text>
      <View style={styles.noteRow}>
        <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
          <Rect x={3} y={3} width={7} height={7} rx={1.5} stroke="#98A1AF" strokeWidth={1.8} />
          <Rect x={14} y={3} width={7} height={7} rx={1.5} stroke="#98A1AF" strokeWidth={1.8} />
          <Rect x={3} y={14} width={7} height={7} rx={1.5} stroke="#98A1AF" strokeWidth={1.8} />
          <Path d="M14 14h3v3M21 14v7h-7" stroke="#98A1AF" strokeWidth={1.8} strokeLinecap="round" />
        </Svg>
        <Text style={styles.note}>Touchez une carte pour l’ouvrir.</Text>
      </View>

      <InvoraAccessSheet
        access={opened == null ? null : passes[opened] ?? null}
        draft={draft}
        onClose={() => setOpened(null)}
      />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    flex: 1,
    minHeight: 0,
  },
  kicker: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 10.5,
    letterSpacing: 2.4,
    color: '#98A1AF',
    textAlign: 'right',
  },
  title: {
    marginTop: 8,
    fontFamily: fonts.displayMedium,
    fontSize: 32,
    lineHeight: 38,
    color: colors.textPrimary,
  },
  summary: {
    marginTop: 8,
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 21,
    color: colors.textSecondary,
  },
  summaryStrong: {
    fontFamily: fonts.sansSemiBold,
    color: colors.textPrimary,
  },
  stage: {
    flex: 1,
    minHeight: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accessList: {
    position: 'relative',
  },
  hint: {
    marginTop: 16,
    textAlign: 'center',
    fontFamily: fonts.sans,
    fontSize: 12.5,
    color: colors.textSecondary,
  },
  noteRow: {
    marginTop: 6,
    marginBottom: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  note: {
    fontFamily: fonts.sans,
    fontSize: 11.5,
    color: colors.textMuted,
  },
}));
