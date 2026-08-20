import { StyleSheet, Text, View } from 'react-native';
import type { RefObject } from 'react';
import { InviterDistributionShareActions } from '@/components/distribution/InviterDistributionShareActions';
import { InvoraCardPreview } from '@/components/invora-card/InvoraCardPreview';
import {
  MotherCardShareCapture,
  type MotherCardShareCaptureHandle,
} from '@/components/distribution/MotherCardShareCapture';
import { CtaButton } from '@/components/ux/CtaButton';
import { communicationCardTagline } from '@/lib/communication-card';
import type { InvoraCardProps } from '@/lib/invora-card/types';
import type { OfficialCardContext } from '@/lib/official-card/prepare-official-card';
import { OFFICIAL_INVORA_CARD } from '@/lib/invora-supports';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  card: InvoraCardProps;
  publicUrl: string;
  claimUrl: string;
  claimSecret?: string | null;
  shareMessage: string;
  resolveImageUri: () => Promise<string>;
  captureRef?: RefObject<MotherCardShareCaptureHandle | null>;
  onDownload?: () => void;
  downloading?: boolean;
  officialContext?: OfficialCardContext;
  onEditCover?: () => void;
};

export function CommunicationStudioPanel({
  card,
  publicUrl,
  claimUrl,
  claimSecret,
  shareMessage,
  resolveImageUri,
  captureRef,
  onDownload,
  downloading,
  officialContext,
  onEditCover,
}: Props) {
  useTheme();
  const isInviter = card.universe !== 'vendre';
  const missingCover = !card.coverUri;

  return (
    <View style={styles.wrap}>
      <View style={styles.hero}>
        <Text style={styles.title}>{OFFICIAL_INVORA_CARD.title}</Text>
        <Text style={styles.tagline}>{communicationCardTagline(card.universe ?? 'inviter')}</Text>
      </View>

      {isInviter ? (
        <MotherCardShareCapture
          ref={captureRef}
          variant="inline"
          card={card}
          officialContext={officialContext}
        />
      ) : (
        <InvoraCardPreview card={card} maxHeight={460} officialContext={officialContext} />
      )}

      {missingCover ? (
        <View style={styles.coverMissing}>
          <Text style={styles.coverMissingTxt}>
            Aucune photo de couverture enregistrée pour cet événement.
          </Text>
          {onEditCover ? (
            <CtaButton label="Ajouter une photo de couverture" variant="secondary" onPress={onEditCover} />
          ) : null}
        </View>
      ) : null}

      {isInviter ? (
        <InviterDistributionShareActions
          claimUrl={claimUrl}
          claimSecret={claimSecret}
          message={shareMessage}
          resolveImageUri={resolveImageUri}
          title={`Mother Card — ${card.title}`}
        />
      ) : null}

      {onDownload ? (
        <CtaButton
          label={downloading ? 'Export HD…' : 'Exporter HD (studio)'}
          variant="secondary"
          onPress={onDownload}
          disabled={downloading}
        />
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.md, marginBottom: spacing.lg },
  hero: { gap: 4, marginBottom: spacing.xs },
  title: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.foreground },
  tagline: { fontFamily: fonts.sans, fontSize: 13, color: colors.gold },
  coverMissing: { gap: spacing.sm, alignItems: 'stretch' },
  coverMissingTxt: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 18,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
}));
