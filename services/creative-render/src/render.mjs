import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

const DIMENSIONS = {
  affiche: { width: 794, height: 1123 },
  story: { width: 1080, height: 1920 },
  invitation: { width: 595, height: 842 },
};

export async function renderCreativePng(payload) {
  const kind = payload.supportKind ?? 'affiche';
  const dims = DIMENSIONS[kind] ?? DIMENSIONS.affiche;
  const width = payload.width ?? dims.width;
  const height = payload.height ?? dims.height;
  const kit = payload.styleKit ?? {};
  const palette = kit.palette ?? { primary: '#0C0A09', accent: '#D4AF37', text: '#FAFAF9' };
  const title = payload.metadata?.title ?? 'INVORA';
  const subtitle = payload.metadata?.subtitle ?? '';
  const dateLabel = payload.metadata?.dateLabel ?? '';

  const element = {
    type: 'div',
    props: {
      style: {
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        padding: 48,
        background: `linear-gradient(135deg, ${palette.primary}, ${palette.accent}44)`,
        color: palette.text,
        fontFamily: 'sans-serif',
      },
      children: [
        {
          type: 'div',
          props: {
            style: { fontSize: 12, letterSpacing: 4, textTransform: 'uppercase', color: palette.accent },
            children: kit.label ?? 'INVORA',
          },
        },
        {
          type: 'div',
          props: {
            style: { fontSize: 56, fontWeight: 700, marginTop: 16, lineHeight: 1.1 },
            children: title,
          },
        },
        subtitle
          ? {
              type: 'div',
              props: { style: { fontSize: 22, marginTop: 12, opacity: 0.9 }, children: subtitle },
            }
          : null,
        dateLabel
          ? {
              type: 'div',
              props: { style: { fontSize: 16, marginTop: 24, opacity: 0.85 }, children: dateLabel },
            }
          : null,
      ].filter(Boolean),
    },
  };

  const svg = await satori(element, { width, height, fonts: [] });
  const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: width } });
  return resvg.render().asPng();
}
