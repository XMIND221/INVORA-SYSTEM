import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { CreateDraftOfficialCard } from '@/components/create/CreateDraftOfficialCard';
import { PackMotherCard } from '@/components/mother-cards/PackMotherCard';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { formatEssentielTimeLabel } from '@/lib/create-essentiel-smart';
import type { AccessTypeItem } from '@/lib/access-types';
import { hapticSelection } from '@/lib/haptics';
import { officialMotherCardByLabel } from '@/lib/mother-cards';
import type { ExperienceCreateDraft } from '@/types/experience-create';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type Props = {
  draft: ExperienceCreateDraft;
  previewDraft: ExperienceCreateDraft;
  enabledGuestTypes: AccessTypeItem[];
  totalAccess: number;
  onSelectTheme: (color: string, name: string) => void;
};

/** Hauteur max de l'aperçu — évite une carte qui mange tout l'écran. */
const PREVIEW_MAX_H = 340;

function shortDateLabel(iso: string): string {
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

function MetaCell({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metaCell}>
      <Text style={styles.metaLabel}>{label}</Text>
      <Text style={styles.metaValue} numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}

export function CreatePublishWorkspace({
  draft,
  previewDraft,
  enabledGuestTypes,
  totalAccess,
  onSelectTheme,
}: Props) {
  const { height: winH } = useWindowDimensions();
  const cardMaxH = Math.min(PREVIEW_MAX_H, Math.round(winH * 0.38));

  const when = draft.date?.trim()
    ? `${shortDateLabel(draft.date)}${draft.time?.trim() ? ` · ${formatEssentielTimeLabel(draft.time)}` : ''}`
    : 'Date à confirmer';
  const where =
    draft.location?.trim() || draft.locationAddress?.trim() || 'Lieu à confirmer';
  const title = draft.title?.trim() || draft.categoryLabel || 'Sans titre';
  const managementLabel = draft.managementMode === 'collaborative' ? 'Collaboratif' : 'Solo';

  const packMeta = useMemo(
    () => (draft.categoryLabel ? officialMotherCardByLabel(draft.categoryLabel) : undefined),
    [draft.categoryLabel],
  );
  const coverUri =
    previewDraft.coverUri?.trim() || previewDraft.coverUrl?.trim() || '';

  const themeColor = draft.packThemeColor?.trim() || packMeta?.palette[0]?.value || null;
  const themeName =
    draft.packThemeName?.trim() ||
    packMeta?.palette.find((p) => p.value.toLowerCase() === (themeColor ?? '').toLowerCase())
      ?.name ||
    packMeta?.palette[0]?.name ||
    'Thème';

  const accessSummary =
    totalAccess > 0
      ? `${totalAccess} place${totalAccess > 1 ? 's' : ''} · ${enabledGuestTypes.length} type${enabledGuestTypes.length > 1 ? 's' : ''}`
      : 'Accès à configurer';

  return (
    <View style={styles.wrap}>
      <View style={styles.head}>
        <SectionEyebrow>
          {packMeta ? `${packMeta.serial} · Aperçu` : 'Aperçu'}
        </SectionEyebrow>
        <Text style={styles.stepTitle} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.stepSub} numberOfLines={1}>
          {draft.categoryLabel || 'Événement'} · {managementLabel}
        </Text>
      </View>

      <View style={[styles.stage, { maxHeight: cardMaxH + 8 }]}>
        {packMeta ? (
          <PackMotherCard
            card={packMeta}
            imageUri={coverUri}
            size="md"
            maxHeight={cardMaxH}
            themeColor={themeColor}
            themeSelectable
            onSelectTheme={onSelectTheme}
            live={{
              title,
              dateLabel: when,
              location: where,
              organizer: draft.organizer?.trim() || null,
            }}
          />
        ) : (
          <CreateDraftOfficialCard draft={previewDraft} size="md" />
        )}
      </View>

      {packMeta ? (
        <View style={styles.themeStrip}>
          <Text style={styles.themeHint}>Thème · {themeName}</Text>
          <View style={styles.themeSwatches}>
            {packMeta.palette.map((p) => {
              const active = p.value.toLowerCase() === (themeColor ?? '').toLowerCase();
              return (
                <Pressable
                  key={p.name}
                  accessibilityRole="button"
                  accessibilityLabel={`Thème ${p.name}`}
                  accessibilityState={{ selected: active }}
                  hitSlop={8}
                  onPress={() => {
                    hapticSelection();
                    onSelectTheme(p.value, p.name);
                  }}
                  style={({ pressed }) => [
                    styles.themeSwatch,
                    { backgroundColor: p.value },
                    active && styles.themeSwatchActive,
                    pressed && { opacity: 0.85, transform: [{ scale: 0.94 }] },
                  ]}
                />
              );
            })}
          </View>
        </View>
      ) : null}

      <View style={styles.facts}>
        <MetaCell label="Quand" value={when} />
        <View style={styles.factsDivider} />
        <MetaCell label="Où" value={where} />
        <View style={styles.factsDivider} />
        <MetaCell
          label={draft.universe === 'vendre' ? 'Billets' : 'Accès'}
          value={accessSummary}
        />
      </View>

      {draft.organizer?.trim() ? (
        <Text style={styles.organizerLine} numberOfLines={1}>
          Organisé par {draft.organizer.trim()}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    minHeight: 0,
    gap: spacing.sm,
  },
  head: {
    gap: 2,
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
  },
  eyebrow: {
    marginBottom: 0,
  },
  stepTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: -0.35,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  stepSub: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  stage: {
    alignItems: 'center',
    justifyContent: 'center',
    flexGrow: 0,
    flexShrink: 1,
  },
  themeStrip: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 2,
  },
  themeHint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    textAlign: 'center',
    color: colors.textSecondary,
  },
  themeSwatches: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  themeSwatch: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  themeSwatchActive: {
    borderColor: colors.accent,
    transform: [{ scale: 1.1 }],
  },
  facts: {
    flexDirection: 'row',
    alignItems: 'stretch',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  metaCell: {
    flex: 1,
    gap: 3,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  metaLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  metaValue: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    lineHeight: 15,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  factsDivider: {
    width: 1,
    backgroundColor: colors.border,
    marginVertical: 2,
  },
  organizerLine: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
