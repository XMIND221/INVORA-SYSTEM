import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import * as Clipboard from 'expo-clipboard';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import {
  findPinnedInvoraEvent,
  pinInvoraEventToAgenda,
  unpinInvoraEventFromAgenda,
} from '@/lib/agenda-pin';
import { openGoogleCalendarExport } from '@/lib/calendar-export';
import { feedback } from '@/lib/feedback';
import { shareEventPublic } from '@/lib/visitor-share';
import { requestAccessCancellation } from '@/services/access-cancellation.service';
import {
  logWalletActivity,
  logWalletShare,
} from '@/services/wallet-activity.service';
import type { WalletAccess } from '@/types/wallet';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

function ActionBtn({
  icon,
  label,
  onPress,
  disabled,
  accessibilityLabel,
}: {
  icon: InvoraIconName;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
}) {
  return (
    <PressableClean
      style={[styles.btn, disabled && styles.btnDisabled]}
      onPress={onPress}
      pressedOpacity={0.88}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
    >
      <InvoraIcon name={icon} size={18} color={colors.foreground} />
      <Text style={styles.btnLabel}>{label}</Text>
    </PressableClean>
  );
}

export function WalletAccessActions({ access }: { access: WalletAccess }) {
  useTheme();
  const queryClient = useQueryClient();
  const [pinBusy, setPinBusy] = useState(false);
  const [cancelBusy, setCancelBusy] = useState(false);
  const canAskCancel =
    access.passKind === 'ticket' &&
    !['used', 'scanned', 'cancelled', 'refunded'].includes(access.status) &&
    !!access.eventDate &&
    new Date(access.eventDate).getTime() - Date.now() > 48 * 60 * 60 * 1000;

  const pinQuery = useQuery({
    queryKey: ['calendar', 'pin', access.eventId],
    queryFn: () => findPinnedInvoraEvent(access.eventId),
    enabled: !!access.eventId,
    staleTime: 15_000,
  });

  const pinned = !!pinQuery.data;

  async function onShare() {
    const result = await shareEventPublic(
      {
        eventId: access.eventId,
        title: access.eventTitle,
        location: access.eventLocation ?? null,
        startsAt: access.eventDate,
      },
      [access.accessCode, access.qrCode, access.secureLink, access.publicToken],
    );
    if (result === 'blocked') {
      Alert.alert('Partage bloqué', 'Données privées détectées.');
      return;
    }
    if (result === 'unavailable') {
      Alert.alert('Partage', 'Partage indisponible sur cet appareil.');
      return;
    }
    if (result === 'shared') {
      void logWalletShare(access.accessId);
    }
  }

  async function onCopyRef() {
    await Clipboard.setStringAsync(access.accessCode);
    void logWalletActivity({
      accessId: access.accessId,
      kind: 'shared',
      eventId: access.eventId,
      metadata: { action: 'copy_ref' },
    });
    Alert.alert('Copié', 'Référence copiée dans le presse-papiers.');
  }

  async function onCalendar() {
    if (!access.eventDate) {
      Alert.alert('Date indisponible', "Impossible d'ajouter au calendrier.");
      return;
    }
    const result = await openGoogleCalendarExport({
      title: access.eventTitle,
      startAt: access.eventDate,
      endAt: null,
      allDay: false,
      startDate: null,
      endDate: null,
      location: access.eventLocation ?? null,
      notes: null,
    });
    if (!result.opened) {
      Alert.alert('Calendrier', result.error ?? 'Export impossible.');
      return;
    }
    void logWalletActivity({
      accessId: access.accessId,
      kind: 'calendar_added',
      eventId: access.eventId,
    });
  }

  function onQrStaysInApp() {
    Alert.alert(
      'QR dans l’app',
      'Présentez le QR à l’entrée. Il change tout seul : une photo expire au bout d’un quart d’heure, et un second passage est refusé.',
    );
  }

  async function onToggleAgendaPin() {
    if (pinBusy || !access.eventId) return;
    setPinBusy(true);
    try {
      if (pinned) {
        await unpinInvoraEventFromAgenda(access.eventId);
        feedback.success('Retiré de mon agenda');
      } else {
        await pinInvoraEventToAgenda(access.eventId);
        feedback.success('Ajouté à mon agenda');
      }
      await queryClient.invalidateQueries({ queryKey: ['calendar'] });
      await pinQuery.refetch();
    } catch (err) {
      feedback.error(err instanceof Error ? err.message : 'Action impossible');
    } finally {
      setPinBusy(false);
    }
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Actions</Text>
      <View style={styles.row}>
        <ActionBtn icon="share" label="Partager" onPress={() => void onShare()} />
        <ActionBtn icon="copy-link" label="Copier réf." onPress={() => void onCopyRef()} />
      </View>
      <View style={styles.row}>
        <ActionBtn
          icon="calendar"
          label="Calendrier"
          onPress={() => void onCalendar()}
          accessibilityLabel="Ajouter au calendrier Google"
        />
        <ActionBtn
          icon="qr-code"
          label="QR dans l’app"
          onPress={onQrStaysInApp}
          accessibilityLabel="Le QR reste dans l’application"
        />
      </View>
      <Text style={styles.shareHint}>
        Partage l’événement public uniquement — jamais votre billet ni votre QR.
      </Text>
      {canAskCancel ? (
        <PressableClean
          onPress={() => {
            Alert.alert(
              'Demander l’annulation',
              'L’organisateur décide. S’il accepte, l’entrée est fermée. L’argent n’est pas renvoyé automatiquement.',
              [
                { text: 'Retour', style: 'cancel' },
                {
                  text: 'Envoyer',
                  onPress: () => {
                    if (cancelBusy) return;
                    setCancelBusy(true);
                    void requestAccessCancellation(access.accessId)
                      .then((message) => feedback.success(message))
                      .catch((err: unknown) => {
                        feedback.error(err instanceof Error ? err.message : 'Demande impossible');
                      })
                      .finally(() => setCancelBusy(false));
                  },
                },
              ],
            );
          }}
          disabled={cancelBusy}
          accessibilityRole="button"
          accessibilityLabel="Demander l’annulation du billet"
          style={styles.unpinLink}
        >
          <Text style={styles.unpinTxt}>Demander l’annulation</Text>
        </PressableClean>
      ) : null}
      <View style={styles.row}>
        <ActionBtn
          icon="star"
          label={pinned ? 'Déjà dans mon agenda' : 'Ajouter à mon agenda'}
          onPress={() => {
            if (pinned) return;
            void onToggleAgendaPin();
          }}
          disabled={pinBusy || pinQuery.isLoading || pinned}
          accessibilityLabel={
            pinned ? 'Déjà dans mon agenda' : 'Ajouter à mon agenda'
          }
        />
      </View>
      {pinned ? (
        <PressableClean
          onPress={() => void onToggleAgendaPin()}
          disabled={pinBusy}
          accessibilityRole="button"
          accessibilityLabel="Retirer de mon agenda"
          style={styles.unpinLink}
        >
          <Text style={styles.unpinTxt}>Retirer de mon agenda</Text>
        </PressableClean>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { marginTop: spacing.md },
  title: {
    marginBottom: spacing.sm,
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  row: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  btn: {
    flex: 1,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  btnDisabled: { opacity: 0.55 },
  btnLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.foreground,
    flexShrink: 1,
    textAlign: 'center',
  },
  unpinLink: {
    minHeight: 44,
    justifyContent: 'center',
    paddingVertical: spacing.xs,
  },
  unpinTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.accentText,
    textAlign: 'center',
  },
  shareHint: {
    marginBottom: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 18,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
}));
