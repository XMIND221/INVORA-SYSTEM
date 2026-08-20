import { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  uris: string[];
  venueTitle: string;
};

/**
 * Galerie publique — URLs réelles uniquement (jamais de visuel fictif).
 * Aperçu horizontal + plein écran web-safe (Modal RN).
 */
export function PublicVenueGallery({ uris, venueTitle }: Props) {
  useTheme();
  const { width, height } = useWindowDimensions();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (uris.length === 0) return null;

  const current = openIndex != null ? uris[openIndex] : null;
  const canPrev = openIndex != null && openIndex > 0;
  const canNext = openIndex != null && openIndex < uris.length - 1;

  return (
    <View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {uris.map((uri, index) => (
          <PressableClean
            key={`${uri}-${index}`}
            onPress={() => setOpenIndex(index)}
            pressedOpacity={0.9}
            accessibilityRole="button"
            accessibilityLabel={`Photo ${index + 1} sur ${uris.length} de ${venueTitle}. Ouvrir en plein écran.`}
            style={styles.thumbWrap}
          >
            <Image
              source={{ uri }}
              style={styles.thumb}
              contentFit="cover"
              recyclingKey={`${venueTitle}-${index}`}
              transition={200}
            />
          </PressableClean>
        ))}
      </ScrollView>

      <Modal
        visible={openIndex != null}
        transparent
        animationType="fade"
        onRequestClose={() => setOpenIndex(null)}
      >
        <View style={styles.modal} accessibilityViewIsModal>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setOpenIndex(null)}
            accessibilityRole="button"
            accessibilityLabel="Fermer la galerie"
          />
          {current ? (
            <Image
              source={{ uri: current }}
              style={{ width, height: Math.min(height * 0.72, 560) }}
              contentFit="contain"
              accessibilityLabel={`Photo ${((openIndex ?? 0) + 1)} de ${venueTitle}`}
            />
          ) : null}
          <View style={styles.modalBar} pointerEvents="box-none">
            <PressableClean
              style={styles.iconBtn}
              onPress={() => setOpenIndex(null)}
              accessibilityRole="button"
              accessibilityLabel="Fermer"
            >
              <InvoraIcon name="close" size={20} color={colors.textPrimary} />
            </PressableClean>
            <Text style={styles.counter}>
              {(openIndex ?? 0) + 1} / {uris.length}
            </Text>
            <View style={styles.nav}>
              <PressableClean
                style={[styles.iconBtn, !canPrev && styles.iconDisabled]}
                onPress={() => canPrev && setOpenIndex((openIndex ?? 1) - 1)}
                disabled={!canPrev}
                accessibilityRole="button"
                accessibilityLabel="Photo précédente"
                accessibilityState={{ disabled: !canPrev }}
              >
                <InvoraIcon name="chevron-back" size={20} color={colors.textPrimary} />
              </PressableClean>
              <PressableClean
                style={[styles.iconBtn, !canNext && styles.iconDisabled]}
                onPress={() => canNext && setOpenIndex((openIndex ?? 0) + 1)}
                disabled={!canNext}
                accessibilityRole="button"
                accessibilityLabel="Photo suivante"
                accessibilityState={{ disabled: !canNext }}
              >
                <InvoraIcon name="chevron-forward" size={20} color={colors.textPrimary} />
              </PressableClean>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  row: { gap: spacing.sm, paddingVertical: 2 },
  thumbWrap: {
    width: 148,
    height: 110,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumb: { width: '100%', height: '100%', backgroundColor: colors.surfaceElevated },
  modal: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBar: {
    position: 'absolute',
    top: 48,
    left: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  nav: { flexDirection: 'row', gap: spacing.xs },
  iconBtn: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconDisabled: { opacity: 0.35 },
  counter: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fonts.monoMedium,
    fontSize: 13,
    color: colors.textPrimary,
  },
}));
