import { Text, type TextProps, type TextStyle } from 'react-native';
import { colors, fonts, typeScale, typography } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Variant =
  | 'display'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'body'
  | 'bodySmall'
  | 'label'
  | 'caption'
  | 'overline'
  | 'price'
  | 'kpi'
  | 'accessCode'
  | 'eyebrow'
  | 'sectionTitle';

const VARIANT_STYLE: Record<Variant, TextStyle> = {
  display: typeScale.display as TextStyle,
  h1: typeScale.h1 as TextStyle,
  h2: typeScale.h2 as TextStyle,
  h3: typeScale.h3 as TextStyle,
  body: typeScale.body as TextStyle,
  bodySmall: typeScale.bodySmall as TextStyle,
  label: typeScale.label as TextStyle,
  caption: typography.caption as TextStyle,
  overline: typeScale.overline as TextStyle,
  price: typeScale.price as TextStyle,
  kpi: typeScale.kpi as TextStyle,
  accessCode: typeScale.accessCode as TextStyle,
  eyebrow: typography.eyebrow as TextStyle,
  sectionTitle: typography.sectionTitle as TextStyle,
};

type Props = TextProps & {
  variant?: Variant;
  muted?: boolean;
  color?: string;
};

/** Texte sémantique Braise — Manrope / Space Grotesk / Plex selon variant. */
export function BraiseText({
  variant = 'body',
  muted,
  color,
  style,
  children,
  ...rest
}: Props) {
  useTheme();
  return (
    <Text
      {...rest}
      style={[
        VARIANT_STYLE[variant],
        muted ? { color: colors.textMuted } : null,
        color ? { color } : null,
        style,
      ]}
    >
      {children}
    </Text>
  );
}

/** Utilitaire export pour écrans qui veulent les familles sans wrapper */
export const braiseFontFamilies = {
  ui: fonts.ui,
  display: fonts.display,
  mono: fonts.mono,
} as const;
