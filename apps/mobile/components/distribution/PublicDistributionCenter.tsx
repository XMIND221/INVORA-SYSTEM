import { InvoraIcon } from '@/components/ux/InvoraIcon';
import * as Clipboard from 'expo-clipboard';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { SmartDistributionPanel } from '@/components/event-os/SmartDistributionPanel';
import { CtaButton } from '@/components/ux/CtaButton';
import { env } from '@/lib/env';
import { hapticLight } from '@/lib/haptics';
import { buildDistributionPlan, distributionShareMessage } from '@/lib/smart-distribution-engine';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  eventTitle: string;
  slug?: string;
};

const ACCENT = '#3B82F6';

/** Distribution publique VENDRE — lien billetterie, QR, réseaux (sans app requise). */
export function PublicDistributionCenter({ eventId, eventTitle, slug }: Props) {
  useTheme();
  const publicUrl = `${env.appUrl}/e/${slug ?? eventId}`;
  const channels = buildDistributionPlan({
    eventId,
    title: eventTitle,
    slug,
    universe: 'vendre',
  });
  const shareMessage = distributionShareMessage({
    eventId,
    title: eventTitle,
    slug,
    universe: 'vendre',
  });

  async function copyLink() {
    hapticLight();
    await Clipboard.setStringAsync(publicUrl);
    Alert.alert('Lien copié', 'Page billetterie publique copiée.');
  }

  return (
    <>
      <View style={styles.mission}>
        <Text style={styles.eyebrow}>Billetterie publique</Text>
        <Text style={styles.title}>Faites acheter sans installer INVORA</Text>
        <Text style={styles.hint}>
          Partagez le lien ou le QR — l&apos;acheteur choisit son billet, paie et reçoit son QR
          d&apos;entrée.
        </Text>
      </View>

      <View style={styles.linkCard}>
        <Text style={styles.linkLabel}>Page de vente</Text>
        <Text style={styles.linkUrl} selectable>
          {publicUrl}
        </Text>
        <CtaButton label="Copier le lien public" variant="secondary" onPress={() => void copyLink()} />
      </View>

      <SmartDistributionPanel
        channels={channels}
        eventTitle={eventTitle}
        eventId={eventId}
        slug={slug}
        universe="vendre"
      />

      <View style={styles.preview}>
        <View style={styles.previewHead}>
          <InvoraIcon name="chatbubble" size={16} color={colors.mutedForeground} />
          <Text style={styles.previewTitle}>Aperçu message</Text>
        </View>
        <Text style={styles.previewBody}>{shareMessage}</Text>
      </View>
    </>
  );
}

const styles = createThemedStyles(() => ({
  mission: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
  eyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: ACCENT,
  },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.foreground,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.mutedForeground,
  },
  linkCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: `${ACCENT}44`,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  linkLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  linkUrl: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.foreground,
    lineHeight: 18,
  },
  preview: {
    backgroundColor: colors.surface2,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  previewHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  previewTitle: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  previewBody: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 19,
    color: colors.foreground,
  },
}));
