import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { formatTicketDateShort } from '@/lib/ticket-type-visuals';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  saleStartsAt: string | null;
  saleEndsAt: string | null;
  onChangeStarts: (value: string | null) => void;
  onChangeEnds: (value: string | null) => void;
  readOnly?: boolean;
  embedded?: boolean;
  title?: string;
  startLabel?: string;
  endLabel?: string;
};

type PickerTarget = 'start' | 'end' | null;

function toDate(iso: string | null): Date {
  if (!iso) return new Date();
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? new Date() : d;
}

function toIso(date: Date): string {
  const d = new Date(date);
  d.setHours(12, 0, 0, 0);
  return d.toISOString();
}

export function TicketSalePeriodEditor({
  saleStartsAt,
  saleEndsAt,
  onChangeStarts,
  onChangeEnds,
  readOnly,
  embedded,
  title = 'Période de vente',
  startLabel = 'Début',
  endLabel = 'Fin',
}: Props) {
  useTheme();
  const [picker, setPicker] = useState<PickerTarget>(null);
  const [tempDate, setTempDate] = useState(new Date());

  function openPicker(target: PickerTarget) {
    if (readOnly || !target) return;
    setTempDate(toDate(target === 'start' ? saleStartsAt : saleEndsAt));
    setPicker(target);
  }

  function onPickerChange(event: DateTimePickerEvent, date?: Date) {
    if (Platform.OS === 'android') setPicker(null);
    if (event.type === 'dismissed' || !date) return;
    setTempDate(date);
    if (Platform.OS === 'android') {
      applyDate(date);
    }
  }

  function applyDate(date: Date) {
    const iso = toIso(date);
    if (picker === 'start') onChangeStarts(iso);
    if (picker === 'end') onChangeEnds(iso);
    setPicker(null);
  }

  function clearDate(target: 'start' | 'end') {
    if (readOnly) return;
    if (target === 'start') onChangeStarts(null);
    else onChangeEnds(null);
  }

  const wrapStyle = embedded ? undefined : styles.wrap;

  return (
    <View style={wrapStyle}>
      {!embedded ? <Text style={styles.title}>{title}</Text> : null}
      <View style={styles.row}>
        <DateField
          label={startLabel}
          value={formatTicketDateShort(saleStartsAt) || '—'}
          readOnly={readOnly}
          onPress={() => openPicker('start')}
          onClear={() => clearDate('start')}
        />
        <DateField
          label={endLabel}
          value={formatTicketDateShort(saleEndsAt) || '—'}
          readOnly={readOnly}
          onPress={() => openPicker('end')}
          onClear={() => clearDate('end')}
        />
      </View>

      {picker && Platform.OS === 'ios' ? (
        <Modal transparent animationType="slide">
          <View style={styles.modalBackdrop}>
            <View style={styles.modalSheet}>
              <DateTimePicker
                value={tempDate}
                mode="date"
                display="spinner"
                onChange={onPickerChange}
              />
              <View style={styles.modalActions}>
                <Pressable onPress={() => setPicker(null)}>
                  <Text style={styles.modalBtn}>Annuler</Text>
                </Pressable>
                <Pressable onPress={() => applyDate(tempDate)}>
                  <Text style={[styles.modalBtn, styles.modalBtnPrimary]}>OK</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      ) : null}

      {picker && Platform.OS === 'android' ? (
        <DateTimePicker value={tempDate} mode="date" display="default" onChange={onPickerChange} />
      ) : null}
    </View>
  );
}

function DateField({
  label,
  value,
  readOnly,
  onPress,
  onClear,
}: {
  label: string;
  value: string;
  readOnly?: boolean;
  onPress: () => void;
  onClear: () => void;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {readOnly ? (
        <Text style={styles.value}>{value}</Text>
      ) : (
        <View style={styles.fieldRow}>
          <Pressable style={styles.dateBtn} onPress={onPress}>
            <Text style={styles.dateBtnText}>{value === '—' ? 'Choisir' : value}</Text>
          </Pressable>
          {value !== '—' ? (
            <Pressable onPress={onClear}>
              <Text style={styles.clear}>Effacer</Text>
            </Pressable>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  title: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  row: { flexDirection: 'row', gap: spacing.sm },
  field: { flex: 1 },
  label: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground, marginBottom: 4 },
  value: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.foreground },
  fieldRow: { gap: spacing.xs },
  dateBtn: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.sm,
  },
  dateBtnText: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.foreground },
  clear: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalSheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.md,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  modalBtn: { fontFamily: fonts.sansMedium, fontSize: 16, color: colors.mutedForeground, padding: spacing.sm },
  modalBtnPrimary: { color: '#3B82F6' },
}));
