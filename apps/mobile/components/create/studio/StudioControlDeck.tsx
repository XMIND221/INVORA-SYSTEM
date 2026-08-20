import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { ColorPackPreview } from '@/components/create/studio/ColorPackPreview';
import { hapticLight } from '@/lib/haptics';
import {
  STUDIO_TUNE_DEFAULT,
  isStudioTuneDefault,
  studioPacksForCategory,
  type StudioColorPackId,
  type StudioTune,
} from '@/lib/studio/studio-tune';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { ExperienceUniverse } from '@/types/experience-create';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type TabId = 'typo' | 'ambiance';

type TypoPreset = { id: string; label: string; textScale: number; metaScale: number };

const TITLE_PRESETS: TypoPreset[] = [
  { id: 's', label: 'S', textScale: 0.82, metaScale: 0.88 },
  { id: 'm', label: 'M', textScale: 1, metaScale: 1 },
  { id: 'l', label: 'L', textScale: 1.12, metaScale: 1.08 },
  { id: 'xl', label: 'XL', textScale: 1.24, metaScale: 1.14 },
];

type Props = {
  tune: StudioTune;
  categorySlug: CreativeCategorySlug;
  universe?: ExperienceUniverse;
  onChange: (patch: Partial<StudioTune>) => void;
  onBackToKits?: () => void;
};

const TABS: { id: TabId; label: string }[] = [
  { id: 'typo', label: 'Typo' },
  { id: 'ambiance', label: 'Ambiance' },
];

function nearestTitlePreset(tune: StudioTune): string {
  let best = TITLE_PRESETS[1]!;
  let dist = Infinity;
  for (const p of TITLE_PRESETS) {
    const d = Math.abs(p.textScale - tune.textScale) + Math.abs(p.metaScale - tune.metaScale) * 0.5;
    if (d < dist) {
      dist = d;
      best = p;
    }
  }
  return best.id;
}

export function StudioControlDeck({ tune, categorySlug, universe, onChange, onBackToKits }: Props) {
  useTheme();
  const [tab, setTab] = useState<TabId>('typo');
  const canReset = !isStudioTuneDefault(tune);
  const packs = studioPacksForCategory(categorySlug, universe);
  const activePreset = nearestTitlePreset(tune);

  return (
    <View style={styles.deck}>
      <View style={styles.tabRow}>
        {TABS.map((t) => (
          <PressableClean
            key={t.id}
            style={[styles.tab, tab === t.id && styles.tabActive]}
            onPress={() => {
              hapticLight();
              setTab(t.id);
            }}
          >
            <Text style={[styles.tabTxt, tab === t.id && styles.tabTxtActive]}>{t.label}</Text>
          </PressableClean>
        ))}
        {onBackToKits ? (
          <PressableClean style={styles.kitsBtn} onPress={onBackToKits}>
            <Text style={styles.kitsBtnTxt}>← Kits</Text>
          </PressableClean>
        ) : null}
        {canReset ? (
          <PressableClean
            style={styles.resetBtn}
            onPress={() => {
              hapticLight();
              onChange(STUDIO_TUNE_DEFAULT);
            }}
          >
            <Text style={styles.resetTxt}>Reset</Text>
          </PressableClean>
        ) : (
          !onBackToKits ? <View style={styles.flex} /> : null
        )}
      </View>

      {tab === 'typo' ? (
        <View style={styles.panel}>
          <Text style={styles.sectionLabel}>Taille titre</Text>
          <View style={styles.presetRow}>
            {TITLE_PRESETS.map((p) => {
              const active = activePreset === p.id;
              return (
                <PressableClean
                  key={p.id}
                  style={[styles.presetChip, active && styles.presetChipActive]}
                  onPress={() => {
                    hapticLight();
                    onChange({ textScale: p.textScale, metaScale: p.metaScale });
                  }}
                >
                  <Text style={[styles.presetLabel, active && styles.presetLabelActive]}>{p.label}</Text>
                  <Text style={styles.presetSub}>
                    {p.id === 's' ? 'Compact' : p.id === 'm' ? 'Standard' : p.id === 'l' ? 'Affiche' : 'Impact'}
                  </Text>
                </PressableClean>
              );
            })}
          </View>
          <Text style={styles.typoHint}>
            S · M · L · XL — recadrage automatique sur tous les canaux
          </Text>
        </View>
      ) : null}

      {tab === 'ambiance' ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.packRow}
          decelerationRate="fast"
        >
          {packs.map((pack) => {
            const active = tune.colorPackId === pack.id;
            return (
              <PressableClean
                key={pack.id}
                style={[styles.packChip, active && styles.packChipActive]}
                onPress={() => {
                  hapticLight();
                  onChange({ colorPackId: pack.id as StudioColorPackId });
                }}
              >
                <ColorPackPreview pack={pack} />
                <Text style={[styles.packLabel, active && styles.packLabelActive]} numberOfLines={1}>
                  {pack.label}
                </Text>
                <Text style={styles.packSub} numberOfLines={1}>
                  {pack.subtitle}
                </Text>
              </PressableClean>
            );
          })}
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  deck: { flexShrink: 0, gap: spacing.sm, paddingTop: 4 },
  tabRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  tab: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  tabActive: { backgroundColor: colors.foreground, borderColor: colors.foreground },
  tabTxt: { fontFamily: fonts.sansMedium, fontSize: 10, color: colors.mutedForeground },
  tabTxtActive: { color: colors.primaryForeground },
  kitsBtn: { marginLeft: 'auto', paddingHorizontal: 8, paddingVertical: 5 },
  kitsBtnTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    color: colors.foreground,
  },
  resetBtn: { paddingHorizontal: 8, paddingVertical: 5 },
  resetTxt: {
    fontFamily: fonts.sans,
    fontSize: 10,
    color: colors.mutedForeground,
    textDecorationLine: 'underline',
  },
  flex: { flex: 1 },
  panel: { gap: spacing.sm },
  sectionLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    color: colors.foreground,
    letterSpacing: 0.4,
  },
  presetRow: { flexDirection: 'row', gap: 8 },
  presetChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  presetChipActive: {
    borderColor: colors.foreground,
    backgroundColor: `${colors.foreground}12`,
  },
  presetLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: colors.mutedForeground,
  },
  presetLabelActive: { color: colors.foreground },
  presetSub: {
    marginTop: 2,
    fontFamily: fonts.sans,
    fontSize: 7,
    color: colors.mutedForeground,
  },
  typoHint: {
    fontFamily: fonts.sans,
    fontSize: 8,
    letterSpacing: 0.5,
    color: colors.mutedForeground,
  },
  packRow: { gap: 8, paddingVertical: 2 },
  packChip: {
    width: 82,
    alignItems: 'center',
    gap: 3,
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  packChipActive: {
    borderColor: colors.foreground,
    backgroundColor: `${colors.foreground}12`,
  },
  packLabel: {
    fontFamily: fonts.sans,
    fontSize: 9,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
  packLabelActive: { fontFamily: fonts.sansMedium, color: colors.foreground },
  packSub: {
    fontFamily: fonts.sans,
    fontSize: 7,
    color: colors.mutedForeground,
    textAlign: 'center',
    opacity: 0.85,
  },
}));
