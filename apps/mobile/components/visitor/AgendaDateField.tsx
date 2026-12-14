import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIon } from '@/components/invora/IconSymbol';
import { InvoraFieldLabel } from '@/components/ux/InvoraFieldLabel';
import {
  dateToIso,
  formatEssentielDateLabel,
  parseEssentielDate,
} from '@/lib/create-essentiel-smart';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  label: string;
  date: string;
  onChangeDate: (iso: string) => void;
  accessibilityLabel?: string;
};

/** Sélecteur date seule (all-day) — même pattern que CreateEssentielDateTimeFields. */
export function AgendaDateField({ label, date, onChangeDate, accessibilityLabel }: Props) {
  useTheme();
  const [open, setOpen] = useState(false);
  const [tempDate, setTempDate] = useState(() => parseEssentielDate(date));

  function openPicker() {
    setTempDate(parseEssentielDate(date));
    setOpen(true);
  }

  function onPickerChange(event: DateTimePickerEvent, value?: Date) {
    if (Platform.OS === 'android') setOpen(false);
    if (event.type === 'dismissed' || !value) return;
    setTempDate(value);
    if (Platform.OS === 'android') {
      onChangeDate(dateToIso(value));
    }
  }

  function apply() {
    onChangeDate(dateToIso(tempDate));
    setOpen(false);
  }

  return (
    <View>
      <PressableClean
        style={styles.field}
        onPress={openPicker}
        pressedOpacity={0.92}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
      >
        <InvoraIon name="calendar-outline" size={18} color={colors.mutedForeground} />
        <View style={styles.fieldBody}>
          <InvoraFieldLabel>{label}</InvoraFieldLabel>
          <Text style={styles.fieldValue}>{formatEssentielDateLabel(date)}</Text>
        </View>
        <InvoraIon name="chevron-down-outline" size={16} color={colors.mutedForeground} />
      </PressableClean>

      {open && Platform.OS === 'ios' ? (
        <Modal transparent animationType="slide" onRequestClose={() => setOpen(false)}>
          <View style={styles.modalBackdrop}>
            <Pressable style={StyleSheet.absoluteFill} onPress={() => setOpen(false)} />
            <View style={styles.modalSheet}>
              <DateTimePicker value={tempDate} mode="date" display="spinner" onChange={onPickerChange} />
              <View style={styles.modalActions}>
                <Pressable onPress={() => setOpen(false)} accessibilityRole="button">
                  <Text style={styles.modalBtn}>Annuler</Text>
                </Pressable>
                <Pressable onPress={apply} accessibilityRole="button">
                  <Text style={[styles.modalBtn, styles.modalBtnPrimary]}>OK</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      ) : null}

      {open && Platform.OS === 'android' ? (
        <DateTimePicker value={tempDate} mode="date" display="default" onChange={onPickerChange} />
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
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
