import { forwardRef, useImperativeHandle, useRef } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import {
  GlassPoster,
  glassPosterSize,
  type Format,
  type GlassEvent,
  type Moment,
} from '@/components/glass/GlassPoster';
import type { SocialPaletteId } from '@/lib/glass/social-palette';
import type { PosterStyleId } from '@/components/glass/AfficheTemplates';

export type GlassPosterHandle = {
  capture: () => Promise<string>;
};

type Props = {
  typeId: string;
  event: GlassEvent;
  format?: Format;
  moment?: Moment;
  maxHeight?: number;
  maxWidth?: number;
  paletteId?: SocialPaletteId;
  posterStyle?: PosterStyleId;
};

export function glassPosterFrame(format: Format, maxWidth: number, maxHeight: number) {
  const [srcW, srcH] = glassPosterSize(format);
  const scale = Math.min(maxHeight / srcH, maxWidth / srcW);
  return { width: srcW * scale, height: srcH * scale };
}

export const GlassPosterStage = forwardRef<GlassPosterHandle, Props>(function GlassPosterStage(
  { typeId, event, format = 'post', moment = 'annonce', maxHeight = 420, maxWidth, paletteId = 'auto', posterStyle },
  ref,
) {
  const inner = useRef<React.ComponentRef<typeof View>>(null);
  const { width: winW } = useWindowDimensions();
  const [srcW, srcH] = glassPosterSize(format);
  const capW = maxWidth ?? Math.max(240, winW - 40);
  const s = Math.min(maxHeight / srcH, capW / srcW);
  const boxW = srcW * s;
  const boxH = srcH * s;

  useImperativeHandle(ref, () => ({
    capture: () =>
      captureRef(inner, {
        format: 'png',
        quality: 1,
        width: srcW,
        height: srcH,
        result: 'tmpfile',
      }),
  }));

  return (
    <View style={{ width: boxW, height: boxH, overflow: 'hidden' }}>
      <View
        ref={inner}
        collapsable={false}
        style={{
          width: srcW,
          height: srcH,
          position: 'absolute',
          left: (srcW * (s - 1)) / 2,
          top: (srcH * (s - 1)) / 2,
          transform: [{ scale: s }],
        }}
      >
        <GlassPoster typeId={typeId} event={event} format={format} moment={moment} paletteId={paletteId} posterStyle={posterStyle} />
      </View>
    </View>
  );
});
