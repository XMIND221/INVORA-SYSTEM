import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { InvoraCardPreview } from '@/components/invora-card/InvoraCardPreview';
import { FadeInView } from '@/components/public/landing/FadeInView';
import type { ExperienceCreateDraft } from '@/types/experience-create';
import { participantTotals } from '@/lib/access-types';
import { communicationCardTagline } from '@/lib/communication-card';
import { invoraCardPropsFromDraft } from '@/lib/invora-card/build-props';
import { invoraLightTheme } from '@/lib/invora-card/palette';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  draft: ExperienceCreateDraft;
  amountLabel?: string;
  compact?: boolean;
};

/** Publication — carte de communication unique (sans QR inviter) */
export function MotherCardVisual({ draft, amountLabel, compact }: Props) {
  useTheme();
  const totals = participantTotals(draft.participantRoles);
  const card = useMemo(() => invoraCardPropsFromDraft(draft), [draft]);
  const theme = invoraLightTheme(draft.categorySlug, draft.universe ?? 'inviter');
  const showStats = totals.total > 0;
  const isInviter = draft.universe !== 'vendre';

  return (
    <FadeInView>
      <View style={styles.shell}>
        {!compact ? (
          <>
            <Text style={styles.sectionLabel}>Mother Card officielle</Text>
            <Text style={styles.sectionHint}>{communicationCardTagline(draft.universe ?? 'inviter')}</Text>
          </>
        ) : null}
        <InvoraCardPreview card={card} maxHeight={compact ? 300 : 340} />

        <View style={[styles.hub, compact && styles.hubCompact, { borderColor: `${theme.accent}33` }]}>
          <Text style={[styles.hubEyebrow, { color: theme.accent }]}>MOTHER CARD · HUB</Text>
          <Text style={[styles.hubTitle, compact && styles.hubTitleCompact]} numberOfLines={2}>
            {draft.title || 'Votre événement'}
          </Text>
          {showStats ? (
            <Text style={styles.hubMeta}>
              {totals.guestTotal} invités · {totals.teamTotal} équipe
              {amountLabel ? ` · ${amountLabel}` : ''}
            </Text>
          ) : (
            <Text style={styles.hubMeta}>Hub prêt après publication</Text>
          )}
          {!compact ? (
            <Text style={styles.hubNote}>
              {isInviter
                ? 'Vous distribuez cette Mother Card — lien sécurisé & code secret. Les cartes d\'accès sont générées après réclamation.'
                : 'QR Achat sur la Mother Card → billetterie → billet numérique unique par acheteur.'}
            </Text>
          ) : null}
        </View>
      </View>
    </FadeInView>
  );
}

const styles = createThemedStyles(() => ({
  shell: { gap: spacing.sm, marginBottom: spacing.md },
  sectionLabel: {
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
  },
  sectionHint: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground, marginBottom: spacing.xs },
  hub: {
    borderRadius: radius.lg,
    borderWidth: 1,
    backgroundColor: colors.card,
    padding: spacing.md,
    gap: spacing.xs,
  },
  hubCompact: { padding: spacing.sm },
  hubEyebrow: { fontSize: 9, letterSpacing: 2, fontFamily: fonts.sansMedium },
  hubTitle: { fontFamily: fonts.serif, fontSize: 20, color: colors.foreground },
  hubTitleCompact: { fontSize: 17, lineHeight: 22 },
  hubMeta: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  hubNote: { fontFamily: fonts.sans, fontSize: 11, lineHeight: 16, color: colors.mutedForeground, marginTop: spacing.xs },
}));
