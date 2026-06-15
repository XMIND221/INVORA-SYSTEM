import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { SignatureCanvasRenderer } from '@/components/signature-canvas/SignatureCanvasRenderer';
import { StyleKitRenderer } from '@/components/creative/StyleKitRenderer';
import type { VariantPreset } from '@/lib/creative-variants';
import { artDirectionForKit, hasSignatureCanvas } from '@/lib/signature-canvas';
import { formatForKind } from '@/lib/support-formats';
import type { StyleKit } from '@/lib/style-kits/types';
import type { SupportKind } from '@/lib/support-formats';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type PreviewProps = {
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
};

type Props = PreviewProps & {
  kit: StyleKit;
  variant: VariantPreset;
  subStyleId?: string;
  previewKind: SupportKind;
  supportLabels: Record<SupportKind, string>;
  isRecommended?: boolean;
  formatLabel?: string;
  fontPair?: string;
  layoutLabel?: string;
  onPrev: () => void;
  onNext: () => void;
};

type Size = { width: number; height: number };

function fitPreviewSize(containerW: number, containerH: number, aspectRatio: number): Size | null {
  if (containerW <= 0 || containerH <= 0) return null;
  const widthAtFullHeight = containerH * aspectRatio;
  if (widthAtFullHeight <= containerW) {
    return { width: widthAtFullHeight, height: containerH };
  }
  return { width: containerW, height: containerW / aspectRatio };
}

export function StudioLiveCanvas({
  kit,
  variant,
  subStyleId,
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
  const fade = useRef(new Animated.Value(1)).current;
  const kitKey = kit.invoraKitId ?? kit.signatureMasterId ?? kit.id;
  const signatureMode = hasSignatureCanvas(kit);
  const artDirection = useMemo(() => artDirectionForKit(kit), [kit]);
  const effectiveKind = signatureMode
    ? (kit.primarySupportKind ?? artDirection?.primarySupportKind ?? previewKind)
    : previewKind;
  const fmt = formatForKind(effectiveKind);
  const aspect = fmt.aspectRatio;
  const [canvasSize, setCanvasSize] = useState<Size>({ width: 0, height: 0 });
  const previewSize = fitPreviewSize(canvasSize.width, canvasSize.height, aspect);
  const studioScale = previewSize ? previewSize.width / fmt.width : 1;

  const onCanvasLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setCanvasSize((prev) =>
      prev.width === width && prev.height === height ? prev : { width, height },
    );
  };

  useEffect(() => {
    fade.setValue(0.72);
    Animated.timing(fade, {
      toValue: 1,
      duration: 160,
      useNativeDriver: true,
    }).start();
  }, [kitKey, effectiveKind, fade]);

  const displayFormat =
    formatLabel ??
    (effectiveKind === 'story'
      ? 'Story'
      : effectiveKind === 'invitation'
        ? 'Invitation'
        : effectiveKind === 'digital'
          ? 'Pass'
          : effectiveKind === 'affiche'
            ? 'Affiche'
            : effectiveKind);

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
          <Text style={styles.formatChipTxt}>{displayFormat}</Text>
        </View>
      </View>

      <View style={styles.canvasFrame}>
        <View style={styles.canvasInner} onLayout={onCanvasLayout}>
          {previewSize ? (
            <Animated.View style={[styles.previewShell, { opacity: fade }]}>
              {signatureMode && artDirection ? (
                <SignatureCanvasRenderer
                  key={`${kitKey}-sig`}
                  kit={kit}
                  studioScale={studioScale}
                  title={title}
                  subtitle={subtitle}
                  dateLabel={dateLabel}
                  location={location}
                  locationAddress={locationAddress}
                  coverUri={coverUri}
                  organizer={organizer}
                />
              ) : (
                <StyleKitRenderer
                  key={`${kitKey}-${effectiveKind}`}
                  kind={effectiveKind}
                  styleKit={kit}
                  variant={variant}
                  subStyleId={subStyleId}
                  studioPreview
                  studioScale={studioScale}
                  title={title}
                  subtitle={subtitle}
                  dateLabel={dateLabel}
                  location={location}
                  locationAddress={locationAddress}
                  coverUri={coverUri}
                  organizer={organizer}
                />
              )}
            </Animated.View>
          ) : null}
        </View>

        <PressableClean
          style={[styles.navOverlay, styles.navLeft]}
          onPress={onPrev}
          accessibilityLabel="Kit précédent"
        >
          <View style={styles.navBtn}>
            <Ionicons name="chevron-back" size={18} color={colors.foreground} />
          </View>
        </PressableClean>

        <PressableClean
          style={[styles.navOverlay, styles.navRight]}
          onPress={onNext}
          accessibilityLabel="Kit suivant"
        >
          <View style={styles.navBtn}>
            <Ionicons name="chevron-forward" size={18} color={colors.foreground} />
          </View>
        </PressableClean>
      </View>

      <View style={styles.footer}>
        {artDirection ? (
          <>
            <View style={styles.kitRow}>
              <Text style={styles.kitIndex}>
                KIT {String(artDirection.kitIndex).padStart(2, '0')}
              </Text>
              <View style={styles.swatches}>
                {[artDirection.palette.primary, artDirection.palette.accent, artDirection.palette.surface, artDirection.palette.text].map(
                  (c) => (
                    <View key={c} style={[styles.swatch, { backgroundColor: c, borderColor: `${colors.border}` }]} />
                  ),
                )}
              </View>
            </View>
            <Text style={styles.kitName} numberOfLines={1}>
              {artDirection.label}
            </Text>
            <Text style={styles.kitTags} numberOfLines={1}>
              {artDirection.tags.join(' · ')}
            </Text>
          </>
        ) : (
          <>
            <Text style={styles.kitName} numberOfLines={1}>
              {kit.label}
            </Text>
            <Text style={styles.brief} numberOfLines={2}>
              {kit.brief}
            </Text>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
  canvasFrame: {
    flex: 1,
    minHeight: 300,
    position: 'relative',
  },
  canvasInner: {
    flex: 1,
    minHeight: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewShell: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navOverlay: {
    position: 'absolute',
    top: '50%',
    marginTop: -18,
    zIndex: 2,
  },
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
  footer: {
    marginTop: 4,
    gap: 2,
    flexShrink: 0,
    minHeight: 44,
  },
  kitRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kitIndex: {
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 1.5,
    color: '#D4AF37',
    textTransform: 'uppercase',
  },
  swatches: { flexDirection: 'row', gap: 4 },
  swatch: { width: 10, height: 10, borderRadius: 5, borderWidth: 1 },
  kitName: {
    fontFamily: fonts.serif,
    fontSize: 16,
    color: colors.foreground,
  },
  kitTags: {
    fontFamily: fonts.sans,
    fontSize: 9,
    color: colors.mutedForeground,
  },
  brief: {
    fontFamily: fonts.sans,
    fontSize: 9,
    color: colors.mutedForeground,
  },
});
