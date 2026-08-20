import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { OfficialInvoraCard } from '@/components/official-card/OfficialInvoraCard';
import type { VariantPreset } from '@/lib/creative-variants';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { invoraCardPropsFromLive } from '@/lib/invora-card/build-props-from-live';
import { INVORA_CARD_HEIGHT, INVORA_CARD_WIDTH } from '@/lib/invora-card/types';
import {
  prepareOfficialCardProps,
  type OfficialCardContext,
} from '@/lib/official-card/prepare-official-card';
import type { SupportKind } from '@/lib/support-formats';
import type { StyleKit } from '@/lib/style-kits/types';
import type { StudioTune } from '@/lib/studio/studio-tune';
import { colors, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export type { SupportKind };

type Props = {
  kind: SupportKind;
  variant: VariantPreset;
  styleKit?: StyleKit;
  categorySlug?: CreativeCategorySlug;
  categoryLabel?: string;
  subStyleId?: string | null;
  title: string;
  subtitle?: string;
  dateLabel?: string;
  location?: string;
  locationAddress?: string;
  lat?: number | null;
  lng?: number | null;
  mapsUrl?: string;
  coverUri?: string | null;
  roleLabel?: string;
  roleCode?: string;
  organizer?: string;
  compact?: boolean;
  studioPreview?: boolean;
  studioScale?: number;
  studioTune?: StudioTune;
  universe?: 'inviter' | 'vendre';
  mode?: 'communication' | 'access' | 'publish';
  guestName?: string;
  qrValue?: string;
  purchaseUrl?: string;
  priceLabel?: string;
  eventSlug?: string;
  eventId?: string;
  description?: string | null;
  selectedVariant?: string | null;
};

export type LiveSupportRenderProps = Props;

/** Carte Officielle INVORA — signature kit + module QR premium */
export function LiveSupportRender(props: Props) {
  useTheme();
  if (!props.title && !props.coverUri) return null;

  const isAccess = props.mode === 'access' || !!(props.roleLabel || props.guestName);
  const card = invoraCardPropsFromLive({
    title: props.title,
    subtitle: props.subtitle,
    dateLabel: props.dateLabel,
    location: props.location,
    locationAddress: props.locationAddress,
    coverUri: props.coverUri,
    organizer: props.organizer,
    categorySlug: props.categorySlug,
    universe: props.universe,
    mode: isAccess ? 'access' : 'communication',
    accessRoleLabel: props.roleLabel,
    accessCode: props.roleCode,
    guestName: props.guestName,
    qrValue: isAccess ? props.qrValue : undefined,
    purchaseUrl: props.purchaseUrl,
    priceLabel: props.priceLabel,
    eventSlug: props.eventSlug,
    eventId: props.eventId,
  });

  const officialContext: OfficialCardContext = {
    categorySlug: props.categorySlug,
    universe: props.universe,
    description: props.description ?? props.subtitle,
    selectedVariant: props.selectedVariant ?? props.variant?.name,
    styleKit: props.styleKit,
  };

  const prepared = prepareOfficialCardProps(card, officialContext);

  const scale = props.studioScale ?? (props.compact ? 0.14 : props.studioPreview ? 0.22 : 0.42);
  const scaledW = INVORA_CARD_WIDTH * scale;
  const scaledH = INVORA_CARD_HEIGHT * scale;

  return (
    <View style={[styles.wrap, props.compact && styles.wrapCompact]}>
      <View style={[styles.clip, { width: scaledW, height: scaledH }]}>
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: INVORA_CARD_WIDTH,
            height: INVORA_CARD_HEIGHT,
            transform: [{ scale }],
            transformOrigin: 'top left',
          }}
        >
          <OfficialInvoraCard {...prepared.card} />
        </View>
      </View>
    </View>
  );
}

/** @deprecated stub compat */
export function LiveSupportFrame({ children }: { children: ReactNode }) {
  useTheme();
  return <>{children}</>;
}

const styles = createThemedStyles(() => ({
  wrap: { width: '100%', alignItems: 'center', justifyContent: 'center', gap: spacing.xs },
  wrapCompact: { transform: [{ scale: 0.98 }] },
  clip: { overflow: 'hidden', borderRadius: 8, backgroundColor: colors.background },
}));
