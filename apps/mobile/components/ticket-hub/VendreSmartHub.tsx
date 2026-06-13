import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { EventMissionProgress } from '@/components/event-hub/EventMissionProgress';
import { CtaButton } from '@/components/ux/CtaButton';
import { buildVendreMission } from '@/lib/vendre-module-intelligence';
import type { HubBilletsData } from '@/types/hub-operations';
import { colors, fonts, radius, spacing } from '@/constants/theme';

const ACCENT = '#3B82F6';

type Props = {
  eventId: string;
  data: HubBilletsData | null | undefined;
  eventPublished: boolean;
  eventOnSale: boolean;
  onCreateTicket: () => void;
};

export function VendreSmartHub({
  eventId,
  data,
  eventPublished,
  eventOnSale,
  onCreateTicket,
}: Props) {
  const router = useRouter();

  const mission = useMemo(
    () => buildVendreMission({ data, eventPublished, eventOnSale }),
    [data, eventPublished, eventOnSale],
  );

  function onMissionCta() {
    switch (mission.phase) {
      case 'configure':
      case 'price_stock':
        onCreateTicket();
        break;
      case 'publish':
        router.push(`/(tabs)/evenements/${eventId}/parametres` as never);
        break;
      case 'track':
        if ((data?.totalSold ?? 0) > 0) {
          router.push(`/(tabs)/evenements/${eventId}/statistiques` as never);
        } else {
          router.push(`/(tabs)/evenements/${eventId}/pass-digitaux` as never);
        }
        break;
    }
  }

  return (
    <>
      <View style={styles.mission}>
        <Text style={styles.step}>
          Étape {mission.stepNumber}/{mission.stepTotal} · {mission.stepLabel}
        </Text>
        <Text style={styles.headline}>{mission.headline}</Text>
        <Text style={styles.hint}>{mission.hint}</Text>

        <EventMissionProgress
          label={mission.progressLabel}
          line={mission.progressLine}
          pct={mission.progressPct}
          accent={ACCENT}
        />

        <CtaButton
          label={mission.ctaLabel}
          variant="primary"
          onPress={onMissionCta}
          style={{ marginTop: spacing.xs }}
        />

        {mission.typesSummary ? (
          <Text style={styles.summary}>{mission.typesSummary}</Text>
        ) : null}
      </View>

      {mission.phase === 'publish' || (mission.phase === 'track' && (data?.totalSold ?? 0) === 0) ? (
        <Pressable
          onPress={() =>
            router.push(`/(tabs)/evenements/${eventId}/pass-digitaux` as never)
          }
          style={styles.linkRow}
        >
          <Text style={styles.linkText}>Distribution → partager le lien public</Text>
        </Pressable>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  mission: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  step: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  headline: {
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
  summary: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
    marginTop: spacing.xs,
  },
  linkRow: { marginBottom: spacing.md, paddingHorizontal: spacing.xs },
  linkText: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: ACCENT,
    textDecorationLine: 'underline',
  },
});
