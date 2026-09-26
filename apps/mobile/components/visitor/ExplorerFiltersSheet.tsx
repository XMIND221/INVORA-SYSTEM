import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import {
  cloneAdvancedUiFilters,
  createDefaultAdvancedUiFilters,
  EXPLORER_RADIUS_KM_OPTIONS,
  EXPLORER_UI_SORT_OPTIONS,
  type ExplorerAdvancedUiFilters,
  type ExplorerLocationPreset,
  type ExplorerPricePreset,
  type ExplorerUiSort,
} from '@/lib/explorer-advanced-filters';
import {
  EXPLORER_DATE_PRESET_LABEL,
  toYmdLocal,
  type ExplorerDatePreset,
} from '@/lib/explorer-date-presets';
import {
  ESTABLISHMENT_TYPES,
  ESTABLISHMENT_TYPE_LABEL,
  type EstablishmentType,
} from '@/types/professional-application';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  visible: boolean;
  value: ExplorerAdvancedUiFilters;
  onClose: () => void;
  onApply: (next: ExplorerAdvancedUiFilters) => void;
  gpsReady: boolean;
  onRequestGps: () => void;
};

function OptionChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <PressableClean
      style={[styles.chip, active && styles.chipActive]}
      onPress={onPress}
      pressedOpacity={0.9}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={label}
    >
      <Text style={[styles.chipTxt, active && styles.chipTxtActive]}>{label}</Text>
    </PressableClean>
  );
}

export function ExplorerFiltersSheet({
  visible,
  value,
  onClose,
  onApply,
  gpsReady,
  onRequestGps,
}: Props) {
  useTheme();
  const insets = useSafeAreaInsets();
  const { height: screenH } = useWindowDimensions();
  const sheetH = Math.min(Math.round(screenH * 0.88), 720);
  const [draft, setDraft] = useState(() => cloneAdvancedUiFilters(value));
  const [androidDateField, setAndroidDateField] = useState<'start' | 'end' | null>(null);
  const backdrop = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(sheetH)).current;

  useEffect(() => {
    if (visible) {
      setDraft(cloneAdvancedUiFilters(value));
      Animated.parallel([
        Animated.timing(backdrop, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.spring(slide, {
          toValue: 0,
          damping: 22,
          stiffness: 220,
          mass: 0.9,
          useNativeDriver: true,
        }),
      ]).start();
      return;
    }
    Animated.parallel([
      Animated.timing(backdrop, { toValue: 0, duration: 180, useNativeDriver: true }),
      Animated.timing(slide, { toValue: sheetH, duration: 220, useNativeDriver: true }),
    ]).start();
  }, [visible, value, backdrop, slide, sheetH]);

  const datePresets = useMemo(
    () =>
      (['today', 'tomorrow', 'weekend', 'week', 'custom'] as Exclude<ExplorerDatePreset, 'none'>[]).map(
        (id) => ({ id, label: EXPLORER_DATE_PRESET_LABEL[id] }),
      ),
    [],
  );

  function setDatePreset(preset: ExplorerDatePreset) {
    setDraft((d) => ({
      ...d,
      datePreset: d.datePreset === preset ? 'none' : preset,
      customStartYmd: preset === 'custom' ? d.customStartYmd : null,
      customEndYmd: preset === 'custom' ? d.customEndYmd : null,
    }));
  }

  function setPricePreset(preset: ExplorerPricePreset) {
    setDraft((d) => {
      if (d.pricePreset === preset && preset !== 'none') {
        return { ...d, pricePreset: 'none', minPriceFcfa: null, maxPriceFcfa: null };
      }
      if (preset === 'free') {
        return { ...d, pricePreset: 'free', minPriceFcfa: 0, maxPriceFcfa: 0 };
      }
      if (preset === 'max') {
        return {
          ...d,
          pricePreset: 'max',
          minPriceFcfa: null,
          maxPriceFcfa: d.maxPriceFcfa ?? 10000,
        };
      }
      if (preset === 'range') {
        return {
          ...d,
          pricePreset: 'range',
          minPriceFcfa: d.minPriceFcfa ?? 0,
          maxPriceFcfa: d.maxPriceFcfa ?? 25000,
        };
      }
      return { ...d, pricePreset: 'none', minPriceFcfa: null, maxPriceFcfa: null };
    });
  }

  function setLocation(preset: ExplorerLocationPreset) {
    setDraft((d) => {
      const next = preset === 'nearby' && d.locationPreset === 'nearby' ? 'none' : preset;
      if (next === 'nearby' && !gpsReady) {
        onRequestGps();
      }
      return { ...d, locationPreset: next };
    });
  }

  function onAndroidDate(event: DateTimePickerEvent, date?: Date) {
    const field = androidDateField;
    setAndroidDateField(null);
    if (event.type === 'dismissed' || !date || !field) return;
    const ymd = toYmdLocal(date);
    setDraft((d) =>
      field === 'start' ? { ...d, customStartYmd: ymd } : { ...d, customEndYmd: ymd },
    );
  }

  function handleCancel() {
    setDraft(cloneAdvancedUiFilters(value));
    onClose();
  }

  function handleApply() {
    onApply(cloneAdvancedUiFilters(draft));
    onClose();
  }

  function handleResetDraft() {
    setDraft(createDefaultAdvancedUiFilters());
  }

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={handleCancel}>
      <View style={styles.root}>
        <Animated.View
          style={[
            styles.backdrop,
            { opacity: backdrop.interpolate({ inputRange: [0, 1], outputRange: [0, 0.55] }) },
          ]}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={handleCancel}
            accessibilityRole="button"
            accessibilityLabel="Fermer les filtres"
          />
        </Animated.View>

        <Animated.View
          style={[
            styles.sheet,
            {
              height: sheetH,
              paddingBottom: Math.max(insets.bottom, spacing.md),
              transform: [{ translateY: slide }],
            },
          ]}
          accessibilityViewIsModal
        >
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title}>Filtres</Text>
            <PressableClean
              onPress={handleResetDraft}
              pressedOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Réinitialiser les filtres brouillon"
            >
              <Text style={styles.resetDraft}>Tout effacer</Text>
            </PressableClean>
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollBody}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.section}>Catégorie</Text>
            <View style={styles.wrapChips}>
              <OptionChip
                label="Toutes"
                active={draft.establishmentType === 'all'}
                onPress={() => setDraft((d) => ({ ...d, establishmentType: 'all' }))}
              />
              {ESTABLISHMENT_TYPES.map((type) => (
                <OptionChip
                  key={type}
                  label={ESTABLISHMENT_TYPE_LABEL[type]}
                  active={draft.establishmentType === type}
                  onPress={() =>
                    setDraft((d) => ({
                      ...d,
                      establishmentType:
                        d.establishmentType === type ? 'all' : (type as EstablishmentType),
                    }))
                  }
                />
              ))}
            </View>

            <Text style={styles.section}>Ville</Text>
            <TextInput
              value={draft.city}
              onChangeText={(city) => setDraft((d) => ({ ...d, city }))}
              placeholder="Ex. Dakar"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
              autoCorrect={false}
              accessibilityLabel="Filtrer par ville"
            />

            <Text style={styles.section}>Date</Text>
            <View style={styles.wrapChips}>
              {datePresets.map((p) => (
                <OptionChip
                  key={p.id}
                  label={p.label}
                  active={draft.datePreset === p.id}
                  onPress={() => setDatePreset(p.id)}
                />
              ))}
            </View>
            {draft.datePreset === 'custom' ? (
              <View style={styles.customDates}>
                {Platform.OS === 'web' ? (
                  <>
                    <TextInput
                      value={draft.customStartYmd ?? ''}
                      onChangeText={(customStartYmd) =>
                        setDraft((d) => ({ ...d, customStartYmd: customStartYmd || null }))
                      }
                      placeholder="Début AAAA-MM-JJ"
                      placeholderTextColor={colors.textMuted}
                      style={[styles.input, styles.priceInput]}
                      accessibilityLabel="Date de début"
                    />
                    <TextInput
                      value={draft.customEndYmd ?? ''}
                      onChangeText={(customEndYmd) =>
                        setDraft((d) => ({ ...d, customEndYmd: customEndYmd || null }))
                      }
                      placeholder="Fin AAAA-MM-JJ"
                      placeholderTextColor={colors.textMuted}
                      style={[styles.input, styles.priceInput]}
                      accessibilityLabel="Date de fin"
                    />
                  </>
                ) : (
                  <>
                    <PressableClean
                      style={styles.dateField}
                      onPress={() => setAndroidDateField('start')}
                      accessibilityRole="button"
                      accessibilityLabel="Date de début"
                    >
                      <Text style={styles.dateFieldLabel}>Début</Text>
                      <Text style={styles.dateFieldValue}>{draft.customStartYmd ?? 'Choisir'}</Text>
                    </PressableClean>
                    <PressableClean
                      style={styles.dateField}
                      onPress={() => setAndroidDateField('end')}
                      accessibilityRole="button"
                      accessibilityLabel="Date de fin"
                    >
                      <Text style={styles.dateFieldLabel}>Fin</Text>
                      <Text style={styles.dateFieldValue}>{draft.customEndYmd ?? 'Optionnel'}</Text>
                    </PressableClean>
                  </>
                )}
              </View>
            ) : null}

            <Text style={styles.section}>Prix</Text>
            <View style={styles.wrapChips}>
              <OptionChip
                label="Gratuit"
                active={draft.pricePreset === 'free'}
                onPress={() => setPricePreset('free')}
              />
              <OptionChip
                label="Prix max"
                active={draft.pricePreset === 'max'}
                onPress={() => setPricePreset('max')}
              />
              <OptionChip
                label="Fourchette"
                active={draft.pricePreset === 'range'}
                onPress={() => setPricePreset('range')}
              />
            </View>
            {draft.pricePreset === 'max' || draft.pricePreset === 'range' ? (
              <View style={styles.priceRow}>
                {draft.pricePreset === 'range' ? (
                  <TextInput
                    value={draft.minPriceFcfa != null ? String(draft.minPriceFcfa) : ''}
                    onChangeText={(t) => {
                      const n = parseInt(t.replace(/\s/g, ''), 10);
                      setDraft((d) => ({
                        ...d,
                        minPriceFcfa: Number.isFinite(n) ? n : null,
                      }));
                    }}
                    keyboardType="number-pad"
                    placeholder="Min FCFA"
                    placeholderTextColor={colors.textMuted}
                    style={[styles.input, styles.priceInput]}
                    accessibilityLabel="Prix minimum en FCFA"
                  />
                ) : null}
                <TextInput
                  value={draft.maxPriceFcfa != null ? String(draft.maxPriceFcfa) : ''}
                  onChangeText={(t) => {
                    const n = parseInt(t.replace(/\s/g, ''), 10);
                    setDraft((d) => ({
                      ...d,
                      maxPriceFcfa: Number.isFinite(n) ? n : null,
                    }));
                  }}
                  keyboardType="number-pad"
                  placeholder="Max FCFA"
                  placeholderTextColor={colors.textMuted}
                  style={[styles.input, styles.priceInput]}
                  accessibilityLabel="Prix maximum en FCFA"
                />
              </View>
            ) : null}

            <Text style={styles.section}>Disponibilité</Text>
            <OptionChip
              label="Disponible uniquement"
              active={draft.availableOnly}
              onPress={() => setDraft((d) => ({ ...d, availableOnly: !d.availableOnly }))}
            />

            <Text style={styles.section}>Tri</Text>
            <View style={styles.wrapChips}>
              {EXPLORER_UI_SORT_OPTIONS.map((opt) => (
                <OptionChip
                  key={opt.id}
                  label={opt.label}
                  active={draft.sort === opt.id}
                  onPress={() => {
                    setDraft((d) => {
                      const next = { ...d, sort: opt.id as ExplorerUiSort };
                      if (opt.id === 'nearest') {
                        next.locationPreset = 'nearby';
                        if (!gpsReady) onRequestGps();
                      }
                      return next;
                    });
                  }}
                />
              ))}
            </View>

            <Text style={styles.section}>Localisation</Text>
            <View style={styles.wrapChips}>
              <OptionChip
                label="Sans filtre"
                active={draft.locationPreset === 'none'}
                onPress={() => setLocation('none')}
              />
              <OptionChip
                label="À proximité"
                active={draft.locationPreset === 'nearby'}
                onPress={() => setLocation('nearby')}
              />
            </View>
            {draft.locationPreset === 'nearby' ? (
              <>
                {!gpsReady ? (
                  <Text style={styles.gpsHint}>
                    La localisation est nécessaire pour ce filtre. Autorisez-la pour continuer —
                    Explorer reste utilisable sans GPS.
                  </Text>
                ) : null}
                <View style={styles.wrapChips}>
                  {EXPLORER_RADIUS_KM_OPTIONS.map((km) => (
                    <OptionChip
                      key={km}
                      label={`${km} km`}
                      active={draft.radiusKm === km}
                      onPress={() => setDraft((d) => ({ ...d, radiusKm: km }))}
                    />
                  ))}
                </View>
              </>
            ) : null}
          </ScrollView>

          <View style={styles.footer}>
            <CtaButton label="Annuler" variant="ghost" onPress={handleCancel} style={styles.footerBtn} />
            <CtaButton
              label="Appliquer les filtres"
              variant="braise"
              onPress={handleApply}
              style={styles.footerBtn}
            />
          </View>
        </Animated.View>
      </View>

      {androidDateField && Platform.OS !== 'web' ? (
        <DateTimePicker
          value={
            androidDateField === 'start' && draft.customStartYmd
              ? new Date(draft.customStartYmd + 'T12:00:00')
              : androidDateField === 'end' && draft.customEndYmd
                ? new Date(draft.customEndYmd + 'T12:00:00')
                : new Date()
          }
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onAndroidDate}
        />
      ) : null}
    </Modal>
  );
}

const styles = createThemedStyles(() => ({
  root: { flex: 1, justifyContent: 'flex-end' },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.borderStrong,
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
    minHeight: 44,
  },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 22,
    color: colors.textPrimary,
  },
  resetDraft: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.goldSoft,
  },
  scroll: { flex: 1 },
  scrollBody: { gap: spacing.sm, paddingBottom: spacing.lg },
  section: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textMuted,
    marginTop: spacing.sm,
  },
  wrapChips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    justifyContent: 'center',
  },
  chipActive: {
    borderColor: colors.gold,
    backgroundColor: `${colors.gold}22`,
  },
  chipTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textSecondary,
  },
  chipTxtActive: { color: colors.goldSoft },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.textPrimary,
    backgroundColor: colors.background,
  },
  customDates: { flexDirection: 'row', gap: spacing.sm },
  dateField: {
    flex: 1,
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    backgroundColor: colors.background,
    justifyContent: 'center',
  },
  dateFieldLabel: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.textMuted,
  },
  dateFieldValue: {
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    color: colors.textPrimary,
  },
  priceRow: { flexDirection: 'row', gap: spacing.sm },
  priceInput: { flex: 1 },
  gpsHint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingTop: spacing.sm,
  },
  footerBtn: { flex: 1 },
}));
