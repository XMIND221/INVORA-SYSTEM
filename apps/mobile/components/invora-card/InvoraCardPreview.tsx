import { useMemo, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import { OfficialAccessPass } from '@/components/access-identity/OfficialAccessPass';
import { OfficialInvoraCard } from '@/components/official-card/OfficialInvoraCard';
import { accessPassTypeFromLabel } from '@/lib/access-identity/from-pass';
import type { AccessPassLiveFields } from '@/lib/access-identity/types';
import type { InvoraCardProps } from '@/lib/invora-card/types';
import { INVORA_CARD_HEIGHT, INVORA_CARD_WIDTH } from '@/lib/invora-card/types';
import {
  prepareOfficialCardProps,
  type OfficialCardContext,
} from '@/lib/official-card/prepare-official-card';
import { colors, radius,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  card: InvoraCardProps;
  maxHeight?: number;
  officialContext?: OfficialCardContext;
};

const ACCESS_ASPECT = 340 / 580;
const ACCESS_DESIGN_W = 330;

/** Aperçu responsive — Mother Card officielle, ou Access Identity pour les passes. */
export function InvoraCardPreview({ card, maxHeight = 520, officialContext }: Props) {
  useTheme();
  const [boxW, setBoxW] = useState(0);

  const onLayout = (e: LayoutChangeEvent) => {
    setBoxW(e.nativeEvent.layout.width);
  };

  const prepared = useMemo(
    () => prepareOfficialCardProps(card, officialContext),
    [card, officialContext],
  );

  const isAccess = card.mode === 'access' && !!card.qrValue;

  const accessLive = useMemo<AccessPassLiveFields | null>(() => {
    if (!isAccess) return null;
    return {
      eventTitle: card.title,
      accessTypeLabel: card.accessRoleLabel || card.accessCode || 'Accès',
      holderName: card.guestName?.trim() || 'Titulaire',
      holderRole: card.accessRoleLabel || card.accessCode || 'Accès',
      reference: card.accessCode?.toUpperCase() || 'REF',
      dateLabel: card.dateLabel || '—',
      timeLabel: '',
      location: card.location || card.locationAddress || '',
      coverUri: card.coverUri,
      qrValue: card.qrValue,
    };
  }, [card, isAccess]);

  const accessType = useMemo(
    () =>
      isAccess
        ? accessPassTypeFromLabel(card.accessCode || card.accessRoleLabel || '')
        : 'invite',
    [card.accessCode, card.accessRoleLabel, isAccess],
  );

  const masterW = isAccess ? ACCESS_DESIGN_W : INVORA_CARD_WIDTH;
  const masterH = isAccess ? Math.round(ACCESS_DESIGN_W / ACCESS_ASPECT) : INVORA_CARD_HEIGHT;

  const size = useMemo(() => {
    if (boxW <= 0) return null;
    const aspect = masterW / masterH;
    let w = boxW;
    let h = w / aspect;
    if (h > maxHeight) {
      h = maxHeight;
      w = h * aspect;
    }
    return { width: w, height: h };
  }, [boxW, maxHeight, masterW, masterH]);

  return (
    <View style={styles.shell} onLayout={onLayout}>
      {size ? (
        <View style={[styles.clip, { width: size.width, height: size.height, borderRadius: radius.lg }]}>
          {isAccess && accessLive ? (
            <View style={{ width: size.width, height: size.height, overflow: 'hidden' }}>
              <View
                style={{
                  width: ACCESS_DESIGN_W,
                  height: Math.round(ACCESS_DESIGN_W / ACCESS_ASPECT),
                  transform: [{ scale: size.width / ACCESS_DESIGN_W }],
                  transformOrigin: 'top left' as const,
                }}
              >
                <OfficialAccessPass type={accessType} live={accessLive} size="lg" />
              </View>
            </View>
          ) : (
            <OfficialInvoraCard {...prepared.card} width={size.width} height={size.height} />
          )}
        </View>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  shell: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 12,
  },
  clip: { overflow: 'hidden' },
}));
