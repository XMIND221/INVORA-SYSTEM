import { useEffect, useRef, useState } from 'react';
import { Animated, LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { LiveSupportRender } from '@/components/create/LiveSupportRender';
import type { VariantPreset } from '@/lib/creative-variants';
import { INVORA_CARD_VARIANT } from '@/lib/invora-card/default-variant';
import { INVORA_CARD_HEIGHT, INVORA_CARD_WIDTH } from '@/lib/invora-card/types';
import { invoraLightTheme } from '@/lib/invora-card/palette';
import type { StyleKit } from '@/lib/style-kits/types';
import type { SupportKind } from '@/lib/support-formats';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { InvoraIcon } from '@/components/ux/InvoraIcon';

type PreviewProps = {
  title: string;
  subtitle?: string;
  dateLabel?: string;
  location?: string;
  locationAddress?: string;
  coverUri?: string | null;
  organizer?: string;
};

type Props = PreviewProps & {
  kit: StyleKit;
  variant: VariantPreset;
  previewKind: SupportKind;
  isRecommended?: boolean;
  formatLabel?: string;
  onPrev: () => void;
  onNext: () => void;
};

type Size = { width: number; height: number };
const ASPECT = INVORA_CARD_WIDTH / INVORA_CARD_HEIGHT;

function fitPreviewSize(containerW: number, containerH: number): Size | null {
  if (containerW <= 0 || containerH <= 0) return null;
  const widthAtFullHeight = containerH * ASPECT;
  if (widthAtFullHeight <= containerW) {
    return { width: widthAtFullHeight, height: containerH };
  }
  return { width: containerW, height: containerW / ASPECT };
}

/** Aperçu studio — INVORA LIGHT CARD uniquement */
export function StudioLiveCanvas({
  kit,
  variant,
  previewKind,
  isRecommended,
  formatLabel,
  onPrev,
  onNext,
  title,
  subtitle,
  dateLabel,
  location,
  locationAddress,
  coverUri,
  organizer,
}: Props) {
  useTheme();
  const fade = useRef(new Animated.Value(1)).current;
  const theme = invoraLightTheme(kit.categorySlug, 'inviter');
  const [canvasSize, setCanvasSize] = useState<Size>({ width: 0, height: 0 });
  const previewSize = fitPreviewSize(canvasSize.width, canvasSize.height);
  const studioScale = previewSize ? previewSize.width / INVORA_CARD_WIDTH : 0.2;

  const onCanvasLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setCanvasSize((prev) =>
      prev.width === width && prev.height === height ? prev : { width, height },
    );
  };

  useEffect(() => {
    fade.setValue(0.72);
    Animated.timing(fade, { toValue: 1, duration: 160, useNativeDriver: true }).start();
  }, [kit.id, fade, title, coverUri]);

  return (
    <View style={styles.stage}>
      <View style={styles.metaRow}>
        {isRecommended ? (
          <View style={styles.reco}>
            <Text style={styles.recoTxt}>★ Pour vous</Text>
          </View>
        ) : (
          <View style={styles.flex} />
        )}
        <View style={styles.formatChip}>
          <Text style={styles.formatChipTxt}>{formatLabel ?? 'Mother Card officielle'}</Text>
        </View>
      </View>

      <View style={styles.canvasFrame}>
        <View style={styles.canvasInner} onLayout={onCanvasLayout}>
          {previewSize ? (
            <Animated.View style={[styles.previewShell, { opacity: fade }]}>
              <LiveSupportRender
                kind={previewKind}
                variant={variant ?? INVORA_CARD_VARIANT}
                categorySlug={kit.categorySlug}
                categoryLabel={kit.label}
                title={title}
                subtitle={subtitle}
                dateLabel={dateLabel}
                location={location}
                locationAddress={locationAddress}
                coverUri={coverUri}
                organizer={organizer}
                studioPreview
                studioScale={studioScale}
              />
            </Animated.View>
          ) : null}
        </View>

        <PressableClean style={[styles.navOverlay, styles.navLeft]} onPress={onPrev} accessibilityLabel="Précédent">
          <View style={styles.navBtn}>
            <InvoraIcon name="chevron-back" size={18} color={colors.foreground} />
          </View>
        </PressableClean>

        <PressableClean style={[styles.navOverlay, styles.navRight]} onPress={onNext} accessibilityLabel="Suivant">
          <View style={styles.navBtn}>
            <InvoraIcon name="chevron-forward" size={18} color={colors.foreground} />
          </View>
        </PressableClean>
      </View>

      <View style={styles.footer}>
        <Text style={[styles.kitIndex, { color: theme.accent }]}>CARTE OFFICIELLE</Text>
        <Text style={styles.kitName} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.kitTags} numberOfLines={1}>
          {theme.ambianceLabel}
        </Text>
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  stage: {
    flex: 1,
    minHeight: 0,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    overflow: 'hidden',
    padding: spacing.sm,
  },
  flex: { flex: 1 },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 24,
    marginBottom: 4,
  },
  reco: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.foreground,
  },
  recoTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 8,
    letterSpacing: 0.4,
    color: colors.primaryForeground,
  },
  formatChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  formatChipTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 9,
    color: colors.foreground,
  },
  canvasFrame: { flex: 1, minHeight: 300, position: 'relative' },
  canvasInner: { flex: 1, minHeight: 0, alignItems: 'center', justifyContent: 'center' },
  previewShell: { flex: 1, width: '100%', alignItems: 'center', justifyContent: 'center' },
  navOverlay: { position: 'absolute', top: '50%', marginTop: -18, zIndex: 2 },
  navLeft: { left: 2 },
  navRight: { right: 2 },
  navBtn: {
    width: 28,
    height: 36,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: `${colors.background}CC`,
    borderWidth: 1,
    borderColor: colors.border,
  },
  footer: { marginTop: 4, gap: 2, flexShrink: 0, minHeight: 44 },
  kitIndex: {
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  kitName: { fontFamily: fonts.serif, fontSize: 16, color: colors.foreground },
  kitTags: { fontFamily: fonts.sans, fontSize: 9, color: colors.mutedForeground },
}));
