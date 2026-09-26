import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { OfficialInvoraCard } from '@/components/official-card/OfficialInvoraCard';
import { invoraCardPropsFromLive } from '@/lib/invora-card/build-props-from-live';
import { INVORA_CARD_HEIGHT, INVORA_CARD_WIDTH } from '@/lib/invora-card/types';
import { prepareOfficialCardProps } from '@/lib/official-card/prepare-official-card';
import type { ExperienceCreateDraft } from '@/types/experience-create';
import { colors, radius,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const CARD_ASPECT = INVORA_CARD_HEIGHT / INVORA_CARD_WIDTH;
const HORIZONTAL_PAD = 40;

const MAX_HEIGHT = { xs: 200, sm: 300, md: 400, lg: 520 } as const;

type Props = {
  draft: ExperienceCreateDraft;
  size?: keyof typeof MAX_HEIGHT;
};

function draftCoverUri(draft: ExperienceCreateDraft): string {
  return draft.coverUri?.trim() || draft.coverUrl?.trim() || '';
}

function draftDateLabel(draft: ExperienceCreateDraft): string | undefined {
  if (!draft.date?.trim()) return undefined;
  return draft.time?.trim() ? `${draft.date} ${draft.time}` : draft.date;
}

function cardDimensions(screenWidth: number, size: keyof typeof MAX_HEIGHT) {
  const maxWidth = Math.max(240, screenWidth - HORIZONTAL_PAD);
  let width = maxWidth;
  let height = width * CARD_ASPECT;
  const cap = MAX_HEIGHT[size];
  if (height > cap) {
    height = cap;
    width = height / CARD_ASPECT;
  }
  return { width, height };
}

/** Aperçu Mother Card officielle — identité Essence par sous-catégorie. */
export function CreateDraftOfficialCard({ draft, size = 'md' }: Props) {
  useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const { width, height } = cardDimensions(screenWidth, size);
  const universe = draft.universe ?? 'inviter';
  const coverUri = draftCoverUri(draft);
  const slug = draft.categorySlug ?? '';

  if (!slug || !coverUri) {
    return (
      <View
        style={[
          styles.placeholder,
          { width, height, alignSelf: 'center' },
        ]}
      />
    );
  }

  const card = invoraCardPropsFromLive({
    title: draft.title?.trim() || draft.categoryLabel || 'Mon invitation',
    subtitle: draft.subtitle,
    dateLabel: draftDateLabel(draft),
    location: draft.location || draft.locationCity,
    locationAddress: draft.locationAddress,
    coverUri,
    organizer: draft.organizer,
    categorySlug: slug,
    categoryLabel: draft.categoryLabel,
    universe,
    mode: 'communication',
  });

  const { card: prepared } = prepareOfficialCardProps(card, {
    categorySlug: slug,
    universe,
  });

  return (
    <View style={[styles.wrap, { height }]}>
      <View style={[styles.clip, { width, height }]}>
        <OfficialInvoraCard
          {...prepared}
          width={width}
          height={height}
          animated={false}
        />
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { alignItems: 'center', justifyContent: 'center', width: '100%' },
  clip: { overflow: 'hidden', borderRadius: radius.lg, backgroundColor: colors.background },
  placeholder: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface2,
    borderWidth: 1,
    borderColor: colors.border,
  },
}));
