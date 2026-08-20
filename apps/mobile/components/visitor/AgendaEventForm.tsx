import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CreateEssentielDateTimeFields } from '@/components/create/CreateEssentielDateTimeFields';
import { PressableClean } from '@/components/PressableClean';
import { AgendaDateField } from '@/components/visitor/AgendaDateField';
import { CtaButton } from '@/components/ux/CtaButton';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { TextField } from '@/components/ux/TextField';
import {
  AGENDA_CREATABLE_TYPES,
  AGENDA_REMINDER_OPTIONS,
  AGENDA_TYPE_LABEL,
  combineLocalDateTime,
  splitLocalDateTime,
} from '@/lib/agenda-display';
import type {
  CalendarEvent,
  CalendarEventType,
  CreateCalendarEventInput,
} from '@/lib/calendar-types';
import { dateToIso } from '@/lib/create-essentiel-smart';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export type AgendaEventFormValues = {
  title: string;
  type: Exclude<CalendarEventType, 'invora_event'> | 'invora_event';
  allDay: boolean;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  locationName: string;
  locationAddress: string;
  notes: string;
  reminderMinutes: number | null;
  /** Conservés si déjà présents (pas de géocodage). */
  locationLat: number | null;
  locationLng: number | null;
};

type Props = {
  mode: 'create' | 'edit';
  initialEvent?: CalendarEvent | null;
  submitting?: boolean;
  onSubmit: (input: CreateCalendarEventInput) => Promise<void> | void;
  submitLabel?: string;
};

function defaultsFromEvent(event?: CalendarEvent | null): AgendaEventFormValues {
  const today = dateToIso(new Date());
  if (!event) {
    return {
      title: '',
      type: 'appointment',
      allDay: false,
      startDate: today,
      startTime: '09:00',
      endDate: today,
      endTime: '10:00',
      locationName: '',
      locationAddress: '',
      notes: '',
      reminderMinutes: null,
      locationLat: null,
      locationLng: null,
    };
  }

  if (event.allDay) {
    const startDate = event.startDate ?? today;
    return {
      title: event.title,
      type: event.type,
      allDay: true,
      startDate,
      startTime: '09:00',
      endDate: event.endDate ?? startDate,
      endTime: '10:00',
      locationName: event.locationName ?? '',
      locationAddress: event.locationAddress ?? '',
      notes: event.notes ?? '',
      reminderMinutes: event.reminderMinutes,
      locationLat: event.locationLat,
      locationLng: event.locationLng,
    };
  }

  const start = event.startAt ? splitLocalDateTime(event.startAt) : { date: today, time: '09:00' };
  const end = event.endAt ? splitLocalDateTime(event.endAt) : { date: start.date, time: '10:00' };
  return {
    title: event.title,
    type: event.type,
    allDay: false,
    startDate: start.date,
    startTime: start.time,
    endDate: end.date,
    endTime: end.time,
    locationName: event.locationName ?? '',
    locationAddress: event.locationAddress ?? '',
    notes: event.notes ?? '',
    reminderMinutes: event.reminderMinutes,
    locationLat: event.locationLat,
    locationLng: event.locationLng,
  };
}

function buildPayload(values: AgendaEventFormValues): CreateCalendarEventInput {
  const title = values.title.trim();
  if (!title) throw new Error('Le titre est obligatoire.');

  const type = values.type;
  if (type !== 'invora_event' && !AGENDA_CREATABLE_TYPES.includes(type)) {
    throw new Error('Type d’événement invalide.');
  }

  const locationName = values.locationName.trim() || null;
  const locationAddress = values.locationAddress.trim() || null;
  const notes = values.notes.trim() || null;
  const reminderMinutes = values.reminderMinutes;
  const locationLat = values.locationLat;
  const locationLng = values.locationLng;

  if (values.allDay) {
    const startDate = values.startDate.trim();
    const endDate = values.endDate.trim() || startDate;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
      throw new Error('Date invalide.');
    }
    if (endDate < startDate) {
      throw new Error('La date de fin doit être après la date de début.');
    }
    return {
      title,
      type,
      allDay: true,
      startDate,
      endDate,
      startAt: null,
      endAt: null,
      locationName,
      locationAddress,
      locationLat,
      locationLng,
      notes,
      reminderMinutes,
    };
  }

  const startAt = combineLocalDateTime(values.startDate, values.startTime);
  const endAt = combineLocalDateTime(values.endDate, values.endTime);
  if (endAt < startAt) {
    throw new Error('La fin doit être après le début.');
  }
  return {
    title,
    type,
    allDay: false,
    startAt,
    endAt,
    startDate: null,
    endDate: null,
    locationName,
    locationAddress,
    locationLat,
    locationLng,
    notes,
    reminderMinutes,
  };
}

export function AgendaEventForm({
  mode,
  initialEvent,
  submitting = false,
  onSubmit,
  submitLabel,
}: Props) {
  useTheme();
  const [values, setValues] = useState<AgendaEventFormValues>(() => defaultsFromEvent(initialEvent));
  const [formError, setFormError] = useState<string | null>(null);
  const [titleError, setTitleError] = useState<string | null>(null);

  const lockedInvora = initialEvent?.type === 'invora_event';
  const typeOptions = useMemo(
    () =>
      lockedInvora
        ? (['invora_event'] as const)
        : AGENDA_CREATABLE_TYPES,
    [lockedInvora],
  );

  function patch(partial: Partial<AgendaEventFormValues>) {
    setValues((prev) => ({ ...prev, ...partial }));
    setFormError(null);
  }

  async function handleSubmit() {
    if (submitting) return;
    setTitleError(null);
    setFormError(null);
    try {
      if (!values.title.trim()) {
        setTitleError('Le titre est obligatoire.');
        return;
      }
      const payload = buildPayload(values);
      await onSubmit(payload);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Enregistrement impossible.';
      setFormError(message);
    }
  }

  return (
    <View style={styles.root}>
      <SectionHeader
        eyebrow={mode === 'create' ? 'Nouvel événement' : 'Modifier'}
        title={mode === 'create' ? 'Créer un événement' : 'Modifier l’événement'}
        description="Agenda personnel — dates et heures selon votre fuseau."
      />

      <TextField
        label="Titre"
        value={values.title}
        onChangeText={(title) => {
          patch({ title });
          if (titleError) setTitleError(null);
        }}
        placeholder="Ex. Réunion équipe"
        error={titleError ?? undefined}
        accessibilityLabel="Titre de l’événement"
        maxLength={200}
      />

      <View style={styles.block}>
        <SectionEyebrow mono>Type</SectionEyebrow>
        <View style={styles.chipRow}>
          {typeOptions.map((type) => {
            const selected = values.type === type;
            return (
              <PressableClean
                key={type}
                style={[styles.chip, selected && styles.chipActive]}
                onPress={() => {
                  if (lockedInvora) return;
                  patch({ type });
                }}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`Type ${AGENDA_TYPE_LABEL[type]}`}
              >
                <Text style={[styles.chipTxt, selected && styles.chipTxtActive]}>
                  {AGENDA_TYPE_LABEL[type]}
                </Text>
              </PressableClean>
            );
          })}
        </View>
      </View>

      <View style={styles.block}>
        <SectionEyebrow mono>Planification</SectionEyebrow>
        <PressableClean
          style={[styles.allDayRow, values.allDay && styles.allDayRowActive]}
          onPress={() => patch({ allDay: !values.allDay })}
          accessibilityRole="switch"
          accessibilityState={{ checked: values.allDay }}
          accessibilityLabel="Toute la journée"
        >
          <Text style={styles.allDayLabel}>Toute la journée</Text>
          <Text style={styles.allDayValue}>{values.allDay ? 'Oui' : 'Non'}</Text>
        </PressableClean>

        {values.allDay ? (
          <View style={styles.scheduleStack}>
            <AgendaDateField
              label="Date de début"
              date={values.startDate}
              onChangeDate={(startDate) => {
                const endDate = values.endDate < startDate ? startDate : values.endDate;
                patch({ startDate, endDate });
              }}
              accessibilityLabel="Date de début"
            />
            <AgendaDateField
              label="Date de fin"
              date={values.endDate}
              onChangeDate={(endDate) => patch({ endDate })}
              accessibilityLabel="Date de fin"
            />
          </View>
        ) : (
          <View style={styles.scheduleStack}>
            <Text style={styles.subLabel}>Début</Text>
            <CreateEssentielDateTimeFields
              date={values.startDate}
              time={values.startTime}
              onChangeDate={(startDate) => patch({ startDate })}
              onChangeTime={(startTime) => patch({ startTime })}
            />
            <Text style={styles.subLabel}>Fin</Text>
            <CreateEssentielDateTimeFields
              date={values.endDate}
              time={values.endTime}
              onChangeDate={(endDate) => patch({ endDate })}
              onChangeTime={(endTime) => patch({ endTime })}
            />
          </View>
        )}
      </View>

      <View style={styles.block}>
        <SectionEyebrow mono>Lieu (optionnel)</SectionEyebrow>
        <TextField
          label="Nom du lieu"
          value={values.locationName}
          onChangeText={(locationName) => patch({ locationName })}
          placeholder="Ex. Café des Arts"
          accessibilityLabel="Nom du lieu"
        />
        <TextField
          label="Adresse"
          value={values.locationAddress}
          onChangeText={(locationAddress) => patch({ locationAddress })}
          placeholder="Ex. Plateau, Dakar"
          accessibilityLabel="Adresse du lieu"
        />
      </View>

      <View style={styles.block}>
        <SectionEyebrow mono>Notes (optionnel)</SectionEyebrow>
        <TextField
          label="Notes"
          value={values.notes}
          onChangeText={(notes) => patch({ notes })}
          placeholder="Apporter les documents de la réunion."
          multiline
          numberOfLines={4}
          style={styles.notesInput}
          accessibilityLabel="Notes"
        />
      </View>

      <View style={styles.block}>
        <SectionEyebrow mono>Rappel</SectionEyebrow>
        <View style={styles.chipRow}>
          {AGENDA_REMINDER_OPTIONS.map((opt) => {
            const selected = values.reminderMinutes === opt.minutes;
            return (
              <PressableClean
                key={opt.label}
                style={[styles.chip, selected && styles.chipActive]}
                onPress={() => patch({ reminderMinutes: opt.minutes })}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`Rappel ${opt.label}`}
              >
                <Text style={[styles.chipTxt, selected && styles.chipTxtActive]}>{opt.label}</Text>
              </PressableClean>
            );
          })}
        </View>
        <Text style={styles.hint}>
          {values.reminderMinutes == null
            ? 'Aucun rappel local.'
            : 'Un rappel local sera programmé si les notifications sont autorisées. L’événement reste enregistré même si elles sont refusées.'}
        </Text>
      </View>

      {formError ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {formError}
        </Text>
      ) : null}

          <CtaButton
            label={submitLabel ?? (mode === 'create' ? 'Créer l’événement' : 'Enregistrer')}
            onPress={() => void handleSubmit()}
            loading={submitting}
            disabled={submitting}
          />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  root: {
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  block: {
    gap: spacing.sm,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    justifyContent: 'center',
  },
  chipActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSubtle,
  },
  chipTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.textMuted,
  },
  chipTxtActive: {
    color: colors.accentText,
  },
  allDayRow: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  allDayRowActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSubtle,
  },
  allDayLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    color: colors.textPrimary,
  },
  allDayValue: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: colors.textSecondary,
  },
  scheduleStack: {
    gap: spacing.sm,
  },
  subLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    color: colors.textSecondary,
  },
  notesInput: {
    minHeight: 110,
    textAlignVertical: 'top',
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
  },
  error: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.danger,
  },
}));
