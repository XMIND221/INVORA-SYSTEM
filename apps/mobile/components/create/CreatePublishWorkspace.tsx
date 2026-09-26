import { useMemo } from 'react';
import { Text, useWindowDimensions, View } from 'react-native';
import { CreateDraftOfficialCard } from '@/components/create/CreateDraftOfficialCard';
import { PackMotherCard } from '@/components/mother-cards/PackMotherCard';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { formatEssentielTimeLabel } from '@/lib/create-essentiel-smart';
import type { AccessTypeItem } from '@/lib/access-types';
import { officialMotherCardByLabel } from '@/lib/mother-cards';
import { motherLiveFromDraft } from '@/lib/mother-cards/mother-live-from-draft';
import type { ExperienceCreateDraft } from '@/types/experience-create';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  draft: ExperienceCreateDraft;
  previewDraft: ExperienceCreateDraft;
  enabledGuestTypes: AccessTypeItem[];
  totalAccess: number;
  enabledTeamTypes?: AccessTypeItem[];
};

/** Aperçu Mother Card — taille lisible, page scrollable via le shell. */
const PREVIEW_MAX_H = 420;

function shortDateLabel(iso: string): string {
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

function MetaRow({ label, value }: { label: string; value: string }) {
  useTheme();
  return (
    <View style={styles.metaRow}>
      <Text style={styles.metaLabel}>{label}</Text>
      <Text style={styles.metaValue} numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}

/**
 * Étape Publier — Mother Card en aperçu + résumé en liste.
 * Le scroll est géré par CreateStudioShell (plus de page figée).
 */
export function CreatePublishWorkspace({
  draft,
  previewDraft,
  enabledGuestTypes,
  totalAccess,
  enabledTeamTypes = [],
}: Props) {
  useTheme();
  const { height: winH } = useWindowDimensions();
  const cardMaxH = Math.min(PREVIEW_MAX_H, Math.round(winH * 0.42));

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

  const themeColor = packMeta?.palette[0]?.value || draft.packThemeColor?.trim() || null;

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
        <Text style={styles.stepTitle}>{title}</Text>
        <Text style={styles.stepSub}>
          {draft.categoryLabel || 'Événement'} · {managementLabel}
        </Text>
      </View>

      <View style={styles.stage}>
        {packMeta ? (
          <PackMotherCard
            card={packMeta}
            imageUri={coverUri}
            size="lg"
            maxHeight={cardMaxH}
            createUnifiedDesign
            themeColor={themeColor}
            live={motherLiveFromDraft(draft)}
          />
        ) : (
          <CreateDraftOfficialCard draft={previewDraft} size="md" />
        )}
      </View>

      <View style={styles.facts}>
        <MetaRow label="Quand" value={when} />
        <View style={styles.factsDivider} />
        <MetaRow label="Où" value={where} />
        <View style={styles.factsDivider} />
        <MetaRow
          label={draft.universe === 'vendre' ? 'Billets' : 'Accès'}
          value={accessSummary}
        />
        {enabledTeamTypes.length > 0 ? (
          <>
            <View style={styles.factsDivider} />
            <MetaRow
              label="Équipe"
              value={`${enabledTeamTypes.reduce((s, r) => s + r.quantity, 0)} badge${enabledTeamTypes.reduce((s, r) => s + r.quantity, 0) > 1 ? 's' : ''} · ${enabledTeamTypes.length} rôle${enabledTeamTypes.length > 1 ? 's' : ''}`}
            />
          </>
        ) : null}
        {draft.organizer?.trim() ? (
          <>
            <View style={styles.factsDivider} />
            <MetaRow label="Organisateur" value={draft.organizer.trim()} />
          </>
        ) : null}
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    gap: spacing.md,
    paddingBottom: spacing.md,
  },
  head: {
    gap: 4,
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
  },
  stepTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.3,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  stepSub: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  stage: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  facts: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  metaLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textMuted,
    width: 96,
  },
  metaValue: {
    flex: 1,
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textPrimary,
    textAlign: 'right',
  },
  factsDivider: {
    height: 1,
    backgroundColor: colors.border,
  },
}));
