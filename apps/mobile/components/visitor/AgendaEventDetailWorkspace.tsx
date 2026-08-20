import { useQuery } from '@tanstack/react-query';
import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { VenueLocationSection } from '@/components/visitor/VenueLocationSection';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { Badge } from '@/components/ux/Badge';
import { CtaButton } from '@/components/ux/CtaButton';
import { FadingRule } from '@/components/ux/FadingRule';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { useCalendar } from '@/hooks/useCalendar';
import { useVisitorLocation } from '@/hooks/useVisitorLocation';
import {
  AGENDA_TYPE_LABEL,
  agendaTypeTone,
  formatAgendaDuration,
  formatAgendaEventDate,
  formatAgendaEventTime,
  formatAgendaReminder,
} from '@/lib/agenda-display';
import { calendarEventToExportPayload } from '@/lib/calendar-export';
import { feedback } from '@/lib/feedback';
import { addEventToDeviceCalendar } from '@/services/device-calendar.service';
import { getAgendaReminderPermission } from '@/services/agenda-reminders.service';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const AGENDA_INDEX = '/(tabs)/compte/agenda' as Href;

type Props = {
  eventId: string;
};

export function AgendaEventDetailWorkspace({ eventId }: Props) {
  useTheme();
  const router = useRouter();
  const { getEvent, deleteEvent, deleting, userId } = useCalendar();
  const { coords: visitorCoords } = useVisitorLocation({ autoRequest: false });
  const [exporting, setExporting] = useState(false);

  const detailQuery = useQuery({
    queryKey: ['calendar', 'detail', userId, eventId],
    queryFn: () => getEvent(eventId),
    enabled: !!userId && !!eventId,
  });

  const reminderPermQuery = useQuery({
    queryKey: ['agenda', 'reminder-permission'],
    queryFn: () => getAgendaReminderPermission(),
    staleTime: 60_000,
  });

  const event = detailQuery.data;

  function confirmDelete() {
    if (deleting) return;
    Alert.alert(
      'Supprimer cet événement ?',
      'Cette action est définitive.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              try {
                await deleteEvent(eventId);
                router.replace(AGENDA_INDEX);
              } catch {
                /* feedback via hook */
              }
            })();
          },
        },
      ],
      { cancelable: true },
    );
  }

  async function onExportCalendar() {
    if (!event || exporting) return;
    setExporting(true);
    try {
      const result = await addEventToDeviceCalendar(calendarEventToExportPayload(event));
      if (result.ok) {
        feedback.success(
          result.mode === 'native'
            ? 'Ajouté au calendrier du téléphone'
            : 'Ouverture de Google Calendar…',
        );
      } else if (result.reason === 'permission') {
        Alert.alert('Calendrier', result.message, [{ text: 'OK' }]);
      } else {
        feedback.error(result.message);
      }
    } finally {
      setExporting(false);
    }
  }

  if (detailQuery.isLoading) {
    return <LoadingState message="Chargement de l’événement…" />;
  }

  if (detailQuery.error) {
    return (
      <ErrorState
        message={
          detailQuery.error instanceof Error
            ? detailQuery.error.message
            : 'Impossible de charger cet événement.'
        }
        onRetry={() => void detailQuery.refetch()}
      />
    );
  }

  if (!event) {
    return (
      <EmptyState
        icon="calendar"
        title="Événement introuvable"
        description="Il a peut‑être été supprimé, ou vous n’y avez pas accès."
        actionLabel="Retour à l’agenda"
        onAction={() => router.replace(AGENDA_INDEX)}
      />
    );
  }

  const place =
    [event.locationName, event.locationAddress].filter(Boolean).join(' — ') || null;
  const duration = formatAgendaDuration(event);
  const hasLocation =
    !!event.locationName ||
    !!event.locationAddress ||
    (event.locationLat != null && event.locationLng != null);
  const reminderDenied =
    event.reminderMinutes != null && reminderPermQuery.data === 'denied';

  return (
    <View style={styles.root}>
      <View style={styles.badges}>
        <Badge label={AGENDA_TYPE_LABEL[event.type] ?? 'Événement'} tone={agendaTypeTone(event.type)} />
        {event.allDay ? <Badge label="Journée" tone="neutral" /> : null}
      </View>

      <Text style={styles.title} accessibilityRole="header">
        {event.title}
      </Text>

      <FadingRule />

      <SurfaceCard flat style={styles.card}>
        <DetailRow label="Date" value={formatAgendaEventDate(event)} />
        <DetailRow label="Heure" value={formatAgendaEventTime(event)} />
        {duration ? <DetailRow label="Durée" value={duration} /> : null}
        {place ? <DetailRow label="Lieu" value={place} /> : null}
        <DetailRow label="Rappel" value={formatAgendaReminder(event.reminderMinutes)} />
      </SurfaceCard>

      {reminderDenied ? (
        <Text style={styles.hint} accessibilityLiveRegion="polite">
          Les notifications sont désactivées : le rappel ne pourra pas sonner. Activez-les dans les
          réglages de l’appareil.
        </Text>
      ) : null}

      {event.notes ? (
        <View style={styles.block}>
          <SectionEyebrow mono>Notes</SectionEyebrow>
          <Text style={styles.notes}>{event.notes}</Text>
        </View>
      ) : null}

      {hasLocation ? (
        <VenueLocationSection
          title={event.locationName || event.title}
          address={event.locationAddress || event.locationName}
          locationLat={event.locationLat}
          locationLng={event.locationLng}
          visitorCoords={visitorCoords}
        />
      ) : null}

      <View style={styles.actions}>
        <CtaButton
          label="Ajouter au calendrier du téléphone"
          variant="secondary"
          onPress={() => void onExportCalendar()}
          loading={exporting}
          disabled={exporting}
        />
        <CtaButton
          label="Modifier"
          variant="secondary"
          onPress={() => router.push(`/(tabs)/compte/agenda/${event.id}/edit` as Href)}
        />
        <CtaButton
          label="Supprimer"
          variant="danger"
          onPress={confirmDelete}
          loading={deleting}
          disabled={deleting}
        />
      </View>
    </View>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  useTheme();
  return (
    <View style={styles.row} accessible accessibilityLabel={`${label} : ${value}`}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  root: {
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 28,
    lineHeight: 32,
    color: colors.textPrimary,
  },
  card: {
    gap: spacing.sm,
  },
  row: {
    gap: 2,
  },
  rowLabel: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  rowValue: {
    fontFamily: fonts.sansMedium,
    fontSize: 15,
    color: colors.textPrimary,
  },
  block: {
    gap: spacing.sm,
  },
  notes: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
}));
