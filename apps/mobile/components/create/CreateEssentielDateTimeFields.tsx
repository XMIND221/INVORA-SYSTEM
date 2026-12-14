import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraFieldLabel } from '@/components/ux/InvoraFieldLabel';
import { InvoraIon } from '@/components/invora/IconSymbol';
import {
  dateToIso,
  formatEssentielDateLabel,
  formatEssentielTimeLabel,
  parseEssentielDate,
  parseEssentielTime,
  timeToHHMM,
} from '@/lib/create-essentiel-smart';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type PickerMode = 'date' | 'time' | null;

type Props = {
  date: string;
  time: string;
  onChangeDate: (iso: string) => void;
  onChangeTime: (hhmm: string) => void;
};

export function CreateEssentielDateTimeFields({ date, time, onChangeDate, onChangeTime }: Props) {
  useTheme();
  const [picker, setPicker] = useState<PickerMode>(null);
  const [tempDate, setTempDate] = useState(new Date());

  function openDate() {
    setTempDate(parseEssentielDate(date));
    setPicker('date');
  }

  function openTime() {
    setTempDate(parseEssentielTime(time));
    setPicker('time');
  }

  function onPickerChange(event: DateTimePickerEvent, value?: Date) {
    if (Platform.OS === 'android') setPicker(null);
    if (event.type === 'dismissed' || !value) return;
    setTempDate(value);
    if (Platform.OS === 'android') applyPicker(value);
  }

  function applyPicker(value: Date) {
    if (picker === 'date') onChangeDate(dateToIso(value));
    if (picker === 'time') onChangeTime(timeToHHMM(value));
    setPicker(null);
  }

  return (
    <View style={styles.wrap}>
      <PressableClean style={styles.field} onPress={openDate} pressedOpacity={0.92}>
        <InvoraIon name="calendar-outline" size={18} color={colors.mutedForeground} />
        <View style={styles.fieldBody}>
          <InvoraFieldLabel>Date</InvoraFieldLabel>
          <Text style={styles.fieldValue}>{formatEssentielDateLabel(date)}</Text>
        </View>
        <InvoraIon name="chevron-down-outline" size={16} color={colors.mutedForeground} />
      </PressableClean>

      <PressableClean style={styles.field} onPress={openTime} pressedOpacity={0.92}>
        <InvoraIon name="time-outline" size={18} color={colors.mutedForeground} />
        <View style={styles.fieldBody}>
          <InvoraFieldLabel>Heure</InvoraFieldLabel>
          <Text style={styles.fieldValue}>{formatEssentielTimeLabel(time)}</Text>
        </View>
        <InvoraIon name="chevron-down-outline" size={16} color={colors.mutedForeground} />
      </PressableClean>

      {picker && Platform.OS === 'ios' ? (
        <Modal transparent animationType="slide" onRequestClose={() => setPicker(null)}>
          <View style={styles.modalBackdrop}>
            <Pressable style={StyleSheet.absoluteFill} onPress={() => setPicker(null)} />
            <View style={styles.modalSheet}>
              <DateTimePicker
                value={tempDate}
                mode={picker}
                display="spinner"
                minimumDate={picker === 'date' ? new Date() : undefined}
                onChange={onPickerChange}
              />
              <View style={styles.modalActions}>
                <Pressable onPress={() => setPicker(null)}>
                  <Text style={styles.modalBtn}>Annuler</Text>
                </Pressable>
                <Pressable onPress={() => applyPicker(tempDate)}>
                  <Text style={[styles.modalBtn, styles.modalBtnPrimary]}>OK</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      ) : null}

      {picker && Platform.OS === 'android' ? (
        <DateTimePicker
          value={tempDate}
          mode={picker}
          display="default"
          minimumDate={picker === 'date' ? new Date() : undefined}
          onChange={onPickerChange}
        />
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.sm },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  fieldBody: { flex: 1, gap: 2 },
  fieldLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.1,
    color: colors.textPrimary,
    textAlign: 'left',
  },
  fieldValue: {
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    color: colors.foreground,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  modalSheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingBottom: spacing.lg,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  modalBtn: {
    fontFamily: fonts.sansMedium,
    fontSize: 16,
    color: colors.mutedForeground,
    padding: spacing.sm,
  },
  modalBtnPrimary: { color: colors.gold },
}));
