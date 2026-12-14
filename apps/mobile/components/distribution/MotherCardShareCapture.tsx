import { forwardRef, useImperativeHandle, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import ViewShot, { captureRef } from 'react-native-view-shot';
import { normalizeShareableFileUri } from '@/lib/share-file-uri';
import { InvoraCardPreview } from '@/components/invora-card/InvoraCardPreview';
import { OfficialInvoraCard } from '@/components/official-card/OfficialInvoraCard';
import { prepareOfficialCardProps, type OfficialCardContext } from '@/lib/official-card/prepare-official-card';
import type { InvoraCardProps } from '@/lib/invora-card/types';
import { INVORA_CARD_HEIGHT, INVORA_CARD_WIDTH } from '@/lib/invora-card/types';

const CAPTURE_WIDTH = INVORA_CARD_WIDTH / 3;
const CAPTURE_HEIGHT = INVORA_CARD_HEIGHT / 3;

export type MotherCardShareCaptureHandle = {
  capture: () => Promise<string>;
};

type Props = {
  card: InvoraCardProps;
  officialContext?: OfficialCardContext;
  /** inline = carte visible à l'écran (capture fiable iOS) ; hidden = source offscreen */
  variant?: 'inline' | 'hidden';
  maxHeight?: number;
};

export const MotherCardShareCapture = forwardRef<MotherCardShareCaptureHandle, Props>(
  function MotherCardShareCapture(
    { card, officialContext, variant = 'hidden', maxHeight = 460 },
    ref,
  ) {
    const shotRef = useRef<React.ComponentRef<typeof ViewShot>>(null);
    const prepared = prepareOfficialCardProps(card, officialContext).card;

    useImperativeHandle(ref, () => ({
      capture: async () => {
        if (!shotRef.current) throw new Error('Capture Mother Card indisponible.');
        await new Promise((resolve) => setTimeout(resolve, 350));
        const capture = shotRef.current.capture;
        const raw =
          typeof capture === 'function'
            ? await capture.call(shotRef.current)
            : await captureRef(shotRef, { format: 'png', quality: 1, result: 'tmpfile' });
        const uri = normalizeShareableFileUri(String(raw));
        if (!uri.startsWith('file://') && !uri.startsWith('content://')) {
          throw new Error('Capture Mother Card échouée.');
        }
        return uri;
      },
    }));

    if (variant === 'inline') {
      return (
        <View style={styles.inlineShell} collapsable={false}>
          <ViewShot ref={shotRef} style={styles.inlineShot} options={{ format: 'png', quality: 1, result: 'tmpfile' }}>
            <InvoraCardPreview card={card} maxHeight={maxHeight} officialContext={officialContext} />
          </ViewShot>
        </View>
      );
    }

    return (
      <View style={styles.hiddenShell} pointerEvents="none" collapsable={false}>
        <ViewShot ref={shotRef} options={{ format: 'png', quality: 1, result: 'tmpfile' }}>
          <OfficialInvoraCard {...prepared} width={CAPTURE_WIDTH} height={CAPTURE_HEIGHT} />
        </ViewShot>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  inlineShell: {
    width: '100%',
  },
  inlineShot: {
    width: '100%',
  },
  hiddenShell: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: CAPTURE_WIDTH,
    height: CAPTURE_HEIGHT,
    opacity: 0.01,
    zIndex: -1,
  },
});
