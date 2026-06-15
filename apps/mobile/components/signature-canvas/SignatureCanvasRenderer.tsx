import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { renderMariageTemplate } from '@/components/signature-canvas/templates/MariageTemplates';
import { SignaturePhotoRequired } from '@/components/signature-canvas/SignaturePhotoRequired';
import {
  artDirectionForKit,
  composeSignature,
  hasUploadedPhoto,
  type SignatureComposerInput,
} from '@/lib/signature-canvas';
import type { StyleKit } from '@/lib/style-kits/types';
import { formatForKind } from '@/lib/support-formats';

type Props = SignatureComposerInput & {
  kit: StyleKit;
  studioScale?: number;
};

/** Rendu INVORA Signature Canvas — photo obligatoire, 10 templates uniques */
export function SignatureCanvasRenderer({ kit, studioScale = 1, ...input }: Props) {
  const artDirection = useMemo(() => artDirectionForKit(kit), [kit]);
  const composed = useMemo(
    () => (artDirection ? composeSignature(input, artDirection) : null),
    [input, artDirection],
  );

  const kind = kit.primarySupportKind ?? artDirection?.primarySupportKind ?? 'affiche';
  const fmt = formatForKind(kind);
  const scale = Math.max(0.08, Math.min(1, studioScale));
  const scaledW = fmt.width * scale;
  const scaledH = fmt.height * scale;

  if (!artDirection) return null;

  if (!hasUploadedPhoto(input) || !composed) {
    return (
      <View style={styles.wrap}>
        <SignaturePhotoRequired kind={kind} studioScale={studioScale} />
      </View>
    );
  }

  const canvas = renderMariageTemplate(artDirection.templateId, {
    artDirection,
    composed,
    width: fmt.width,
    height: fmt.height,
  });

  return (
    <View style={styles.wrap}>
      <View style={[styles.clip, { width: scaledW, height: scaledH }]}>
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: fmt.width,
            height: fmt.height,
            transform: [{ scale }],
            transformOrigin: 'top left',
          }}
        >
          {canvas}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  clip: { overflow: 'hidden', position: 'relative' },
});
