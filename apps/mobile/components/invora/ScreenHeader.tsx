import { Link, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

/**
 * Header stack au langage Accueil (remplace l'ancien chrome "admin").
 * API inchangée pour ne pas casser les routes existantes.
 */
export function ScreenHeader({
  title,
  back,
  close,
  right,
  transparent,
  eyebrow,
}: {
  title?: string;
  back?: Href;
  close?: Href;
  right?: ReactNode;
  transparent?: boolean;
  eyebrow?: string;
}) {
  useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.header,
        { paddingTop: insets.top + spacing.xs },
        !transparent && styles.headerSolid,
      ]}
    >
      <View style={styles.navRow}>
        {back ? (
          <Link href={back} asChild>
            <Pressable style={styles.iconBtn} accessibilityLabel="Retour">
              <InvoraIcon name="chevron-back" size={18} color={colors.foreground} />
            </Pressable>
          </Link>
        ) : (
          <View style={styles.spacer} />
        )}
        <View style={styles.navCenter} />
        <View style={styles.right}>
          {right}
          {close ? (
            <Link href={close} asChild>
              <Pressable style={styles.iconBtn} accessibilityLabel="Fermer">
                <InvoraIcon name="close" size={18} color={colors.foreground} />
              </Pressable>
            </Link>
          ) : !right ? (
            <View style={styles.spacer} />
          ) : null}
        </View>
      </View>
      {title || eyebrow ? (
        <View style={styles.titleBlock}>
          {eyebrow ? <SectionEyebrow>{eyebrow}</SectionEyebrow> : null}
          {title ? (
            <Text style={styles.title} numberOfLines={2}>
              {title}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  header: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  headerSolid: {
    backgroundColor: colors.bgBase,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 40,
  },
  navCenter: { flex: 1 },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  spacer: { width: 36, height: 36 },
  right: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  titleBlock: { gap: 2, paddingBottom: spacing.xs },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 22,
    lineHeight: 26,
    letterSpacing: -0.25,
    color: colors.textPrimary,
  },
}));
