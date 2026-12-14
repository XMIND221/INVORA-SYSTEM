import { Link, useRouter, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { InvoraBrandMark } from '@/components/ux/InvoraBrandMark';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { InvoraGotoButton } from '@/components/wayfinder/InvoraGotoButton';
import { InvoraWayfinderTrail } from '@/components/wayfinder/InvoraWayfinderTrail';
import { useWayfinderGoto } from '@/contexts/WayfinderContext';
import { useInvoraWayfinder } from '@/hooks/useInvoraWayfinder';
import { hapticSelection } from '@/lib/haptics';
import { colors, fonts, spacing, isLightCanvas, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

/**
 * Header stack au langage Accueil.
 * Retour : `onBackPress` d’abord ; sinon le parent `back`/`close` (replace).
 * L’historique Expo n’est utilisé que s’il n’y a pas de parent explicite.
 */
export function ScreenHeader({
  title,
  back,
  close,
  right,
  transparent,
  eyebrow,
  tone = 'default',
  onBackPress,
  brand,
}: {
  title?: string;
  back?: Href;
  close?: Href;
  right?: ReactNode;
  transparent?: boolean;
  eyebrow?: string;
  /** Icônes claires sur hero / fonds sombres. */
  tone?: 'default' | 'light';
  /** Si true, le retour écran n’est pas déclenché. */
  onBackPress?: () => boolean;
  /** Logo INVORA fixe au centre (fiche lieu — ne part pas avec le scroll). */
  brand?: boolean;
}) {
  useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const goto = useWayfinderGoto();
  const { homeHref, crumbs } = useInvoraWayfinder();
  const fallback = back ?? close;
  const iconColor = tone === 'light' ? colors.warmForeground : colors.foreground;
  const btnBorder =
    tone === 'light'
      ? 'rgba(157,136,230,0.42)'
      : isLightCanvas()
        ? colors.borderStrong
        : 'rgba(157,136,230,0.32)';
  const btnBg =
    tone === 'light'
      ? 'rgba(11,14,19,0.45)'
      : isLightCanvas()
        ? colors.surfaceElevated
        : 'rgba(255,255,255,0.04)';

  function onBack() {
    hapticSelection();
    if (onBackPress?.()) return;
    if (fallback) {
      router.replace(fallback);
      return;
    }
    if (router.canGoBack()) {
      router.back();
    }
  }

  function onBrand() {
    hapticSelection();
    const atHome = crumbs.some((c) => c.id === 'here' && (c.label === 'Accueil' || c.label === 'Accès'));
    if (atHome && goto) {
      goto.openGoto();
      return;
    }
    router.replace(homeHref as Href);
  }

  return (
    <View
      style={[
        styles.header,
        { paddingTop: insets.top + spacing.xs },
        !transparent && styles.headerSolid,
      ]}
    >
      <View style={styles.navRow}>
        {fallback ? (
          <PressableClean
            style={[styles.iconBtn, { borderColor: btnBorder, backgroundColor: btnBg }]}
            accessibilityLabel="Retour"
            onPress={onBack}
            pressedOpacity={0.86}
          >
            <InvoraIcon name="chevron-back" size={18} color={iconColor} />
          </PressableClean>
        ) : (
          <View style={styles.spacer} />
        )}
        <View style={styles.navCenter}>
          {eyebrow ? (
            <SectionEyebrow mono style={styles.eyebrow}>
              {eyebrow}
            </SectionEyebrow>
          ) : null}
          {title ? (
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
          ) : brand ? (
            <PressableClean onPress={onBrand} pressedOpacity={0.88} accessibilityLabel="Accueil INVORA">
              <InvoraBrandMark variant="symbole" height={28} luminous chroma={tone !== 'light'} />
            </PressableClean>
          ) : (
            <InvoraWayfinderTrail />
          )}
        </View>
        <View style={styles.right}>
          <InvoraGotoButton />
          {right}
          {close ? (
            <Link href={close} asChild>
              <PressableClean
                style={[styles.iconBtn, { borderColor: btnBorder, backgroundColor: btnBg }]}
                accessibilityLabel="Fermer"
                pressedOpacity={0.86}
              >
                <InvoraIcon name="close" size={18} color={iconColor} />
              </PressableClean>
            </Link>
          ) : !right ? (
            <View style={styles.spacer} />
          ) : null}
        </View>
      </View>
      {title || brand ? (
        <View style={styles.trail}>
          <InvoraWayfinderTrail />
        </View>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  header: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  headerSolid: {
    backgroundColor: colors.bgBase,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(157,136,230,0.28)',
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 40,
    gap: spacing.sm,
  },
  navCenter: { flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'center' },
  eyebrow: { marginBottom: 0, textAlign: 'center' },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.32)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  spacer: { width: 40, height: 40 },
  right: { flexDirection: 'row', alignItems: 'center', gap: 8, minWidth: 40, justifyContent: 'flex-end' },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: -0.2,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  trail: {
    marginTop: 6,
    alignItems: 'center',
  },
}));
