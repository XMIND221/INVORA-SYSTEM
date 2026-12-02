import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FadeInView } from '@/components/public/landing/FadeInView';
import { GuestSeatPicker } from '@/components/seating-plan/GuestSeatPicker';
import { SmartWalletCard } from '@/components/wallet/SmartWalletCard';
import { SmartWalletTimeline } from '@/components/wallet/SmartWalletTimeline';
import { WalletAccessActions } from '@/components/wallet/WalletAccessActions';
import { WalletHistoryList } from '@/components/wallet/WalletHistoryList';
import { getSmartWalletStatus } from '@/lib/wallet-premium';
import { buildWalletHistory } from '@/lib/wallet-engine';
import {
  fetchWalletTimeline,
  logWalletActivity,
  type WalletTimelineEntry,
} from '@/services/wallet-activity.service';
import type { WalletAccess } from '@/types/wallet';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
type Props = {
  access: WalletAccess;
  serverTimeline?: WalletTimelineEntry[];
};

export function WalletPassDetailExperience({ access, serverTimeline }: Props) {
  useTheme();
  const [timeline, setTimeline] = useState<WalletTimelineEntry[]>(serverTimeline ?? []);
  const smart = getSmartWalletStatus(access);
  const localHistory = buildWalletHistory([access]);
  const qrValue = access.qrCode || access.accessCode || access.accessId;

  useEffect(() => {
    void logWalletActivity({
      accessId: access.accessId,
      kind: 'opened',
      eventId: access.eventId,
    });
    if (!serverTimeline) {
      void fetchWalletTimeline(12).then(setTimeline);
    }
  }, [access.accessId, access.eventId, serverTimeline]);

  return (
    <FadeInView>
      <SmartWalletCard access={access} variant="full" />
      <GuestSeatPicker eventKey={access.eventId} accessCode={access.accessType} whatsapp={access.phone} />

      <View style={styles.infoGlass}>
        <Text style={styles.sectionEyebrow}>Votre accès</Text>
        <Text style={styles.instruction}>
          Présentez ce QR à l'entrée. Il se renouvelle : une photo ne reste valable qu’un quart d’heure. {smart.label === 'Dans 1 heure' || smart.label === 'Aujourd\'hui'
            ? 'Votre événement approche — gardez ce pass à portée de main.'
            : 'Ouvrez le pass en ligne pour afficher un QR frais.'}
        </Text>
        {access.instructions ? (
          <Text style={styles.instruction}>{access.instructions}</Text>
        ) : null}
        {access.organizerName ? (
          <Text style={styles.contact}>Contact organisateur · {access.organizerName}</Text>
        ) : null}
      </View>

      {qrValue ? <WalletAccessActions access={access} /> : null}

      {timeline.length > 0 ? (
        <>
          <Text style={styles.section}>Timeline personnelle</Text>
          <SmartWalletTimeline entries={timeline.slice(0, 6)} />
        </>
      ) : null}

      {localHistory.length > 0 ? (
        <>
          <Text style={styles.section}>Historique pass</Text>
          <WalletHistoryList entries={localHistory} />
        </>
      ) : null}
    </FadeInView>
  );
}

const styles = createThemedStyles(() => ({
  infoGlass: {
    marginTop: spacing.md,
    padding: spacing.lg,
    borderRadius: 16,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionEyebrow: {
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
  },
  instruction: {
    marginTop: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 21,
    color: colors.foreground,
  },
  contact: {
    marginTop: spacing.sm,
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.mutedForeground,
  },
  section: {
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
  },
}));
