import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraFieldLabel } from '@/components/ux/InvoraFieldLabel';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { feedback } from '@/lib/feedback';
import { hapticLight, hapticSelection } from '@/lib/haptics';
import { pickOneDeviceContact, type DeviceContact } from '@/lib/device-contacts';
import { parseGuestListText } from '@/lib/guest-list-import';
import {
  addEventGuest,
  listGuestAccessTypes,
  type GuestAccessTypeOption,
} from '@/services/inviter-guest.service';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Sheet = 'manual' | 'paste' | null;

type Props = {
  eventId: string;
  defaultAccessCode?: string | null;
  disabled?: boolean;
  initiallyOpen?: boolean;
  onAdded?: () => void;
};

export function GuestAddActions({
  eventId,
  defaultAccessCode,
  disabled = false,
  initiallyOpen = false,
  onAdded,
}: Props) {
  useTheme();
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  const [menuOpen, setMenuOpen] = useState(initiallyOpen && !disabled);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [types, setTypes] = useState<GuestAccessTypeOption[]>([]);
  const [typeIndex, setTypeIndex] = useState(0);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [listText, setListText] = useState('');
  const [busy, setBusy] = useState(false);
  const [importBusy, setImportBusy] = useState(false);
  const [pickerContacts, setPickerContacts] = useState<DeviceContact[] | null>(null);
  const [pickerQuery, setPickerQuery] = useState('');
  const openedIntent = useRef(false);
  const firstNameRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const lastNameRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const phoneRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const emailRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  useEffect(() => {
    void listGuestAccessTypes(eventId)
      .then((list) => {
        setTypes(list);
        if (defaultAccessCode) {
          const idx = list.findIndex((t) => t.code === defaultAccessCode);
          if (idx >= 0) setTypeIndex(idx);
        }
      })
      .catch(() => setTypes([]));
  }, [eventId, defaultAccessCode]);

  useEffect(() => {
    if (!openedIntent.current && initiallyOpen && !disabled) {
      openedIntent.current = true;
      setMenuOpen(true);
    }
  }, [initiallyOpen, disabled]);

  const selected = types[typeIndex] ?? types[0];
  const quotaFull = Boolean(selected && selected.configured > 0 && selected.remaining <= 0);

  function invalidateGuests() {
    void queryClient.invalidateQueries({ queryKey: ['hub-invitations', eventId] });
    void queryClient.invalidateQueries({ queryKey: ['hub-participants', eventId] });
    void queryClient.invalidateQueries({ queryKey: ['event-guests', eventId] });
    void queryClient.invalidateQueries({ queryKey: ['distribution-queue', eventId] });
    void listGuestAccessTypes(eventId).then(setTypes);
  }
  const locked = disabled || types.length === 0 || quotaFull;

  function resetForm() {
    setFirstName('');
    setLastName('');
    setPhone('');
    setEmail('');
  }

  function closeSheet() {
    setSheet(null);
    setListText('');
  }

  function openManual(prefill?: DeviceContact) {
    if (prefill) {
      setFirstName(prefill.firstName);
      setLastName(prefill.lastName);
      setPhone(prefill.phone);
      setEmail(prefill.email ?? '');
    } else {
      resetForm();
    }
    setMenuOpen(false);
    setSheet('manual');
  }

  async function onImportContact() {
    if (importBusy || locked) return;
    setImportBusy(true);
    hapticLight();
    try {
      const result = await pickOneDeviceContact();
      if (result.ok) {
        openManual(result.contact);
        return;
      }
      if (result.reason === 'cancelled') return;
      if (result.reason === 'needs_list' && result.contacts?.length) {
        setPickerContacts(result.contacts);
        setPickerQuery('');
        return;
      }
      if (result.reason === 'denied') {
        Alert.alert(
          'Contacts',
          'Autorisez l’accès aux contacts dans les réglages pour importer un invité.',
        );
        return;
      }
      Alert.alert(
        'Contacts',
        'Aucun contact utilisable (prénom + téléphone) trouvé sur cet appareil.',
      );
    } catch {
      Alert.alert('Contacts', 'Import impossible pour le moment.');
    } finally {
      setImportBusy(false);
    }
  }

  async function onSubmitManual() {
    if (!selected) {
      Alert.alert('Type d’accès', 'Configurez d’abord les types d’accès.');
      return;
    }
    setBusy(true);
    try {
      const result = await addEventGuest(eventId, {
        firstName,
        lastName,
        phone,
        email: email.trim() || undefined,
        accessTypeCode: selected.code,
      });
      if (result.errors?.length) {
        Alert.alert('Invitation', result.errors[0]);
        return;
      }
      const guestName = result.guest?.guestName ?? 'Invité';
      feedback.success(`${guestName} · ${selected.label}`);
      resetForm();
      closeSheet();
      invalidateGuests();
      onAdded?.();
    } catch (e) {
      Alert.alert('Erreur', e instanceof Error ? e.message : 'Ajout impossible');
    } finally {
      setBusy(false);
    }
  }

  async function onSubmitList() {
    if (!selected) {
      Alert.alert('Type d’accès', 'Configurez d’abord les types d’accès.');
      return;
    }
    const rows = parseGuestListText(listText);
    if (rows.length === 0) {
      Alert.alert(
        'Liste',
        'Aucune ligne reconnue. Format : Fatou Diop, +221 77 123 45 67 (une personne par ligne).',
      );
      return;
    }
    setBusy(true);
    let ok = 0;
    let fail = 0;
    try {
      for (const row of rows) {
        const result = await addEventGuest(eventId, {
          firstName: row.firstName,
          lastName: row.lastName,
          phone: row.phone,
          accessTypeCode: selected.code,
        });
        if (result.errors?.length) fail += 1;
        else ok += 1;
      }
      closeSheet();
      invalidateGuests();
      onAdded?.();
      if (fail > 0 && ok === 0) {
        Alert.alert('Liste', 'Aucun invité ajouté. Vérifiez les numéros et la capacité.');
      } else if (fail > 0) {
        feedback.success(`${ok} ajouté${ok > 1 ? 's' : ''} · ${fail} ignoré${fail > 1 ? 's' : ''}`);
      } else {
        feedback.success(`${ok} invité${ok > 1 ? 's' : ''} ajouté${ok > 1 ? 's' : ''}`);
      }
    } catch (e) {
      Alert.alert('Liste', e instanceof Error ? e.message : 'Import impossible');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.wrap}>
      <PressableClean
        style={[styles.trigger, menuOpen && styles.triggerOn]}
        onPress={() => {
          if (disabled) return;
          hapticSelection();
          setMenuOpen((v) => !v);
        }}
        disabled={disabled}
        pressedOpacity={0.88}
        accessibilityRole="button"
        accessibilityLabel="Ajouter contact"
      >
        <InvoraIcon name="person-add" size={18} color={colors.accentText} />
        <Text style={styles.triggerTxt}>Ajouter contact</Text>
        <Text style={styles.chevron}>{menuOpen ? '▴' : '▾'}</Text>
      </PressableClean>

      {menuOpen ? (
        <View style={styles.menu}>
          <PressableClean
            style={styles.menuRow}
            onPress={() => {
              if (locked) {
                Alert.alert(
                  'Types d’accès',
                  types.length === 0
                    ? 'Configurez d’abord un type d’accès.'
                    : `Plus de place pour ${selected?.label ?? 'ce type'}.`,
                );
                return;
              }
              hapticLight();
              openManual();
            }}
            pressedOpacity={0.88}
          >
            <InvoraIcon name="person-add" size={16} color={colors.textPrimary} />
            <Text style={styles.menuTxt}>Ajouter contact</Text>
          </PressableClean>
          <PressableClean
            style={styles.menuRow}
            onPress={() => void onImportContact()}
            disabled={importBusy || locked}
            pressedOpacity={0.88}
          >
            <InvoraIcon name="people" size={16} color={colors.textPrimary} />
            <Text style={styles.menuTxt}>
              {importBusy ? 'Ouverture…' : 'Importer depuis contact'}
            </Text>
          </PressableClean>
          <PressableClean
            style={styles.menuRow}
            onPress={() => {
              if (locked) {
                Alert.alert(
                  'Types d’accès',
                  types.length === 0
                    ? 'Configurez d’abord un type d’accès.'
                    : `Plus de place pour ${selected?.label ?? 'ce type'}.`,
                );
                return;
              }
              hapticLight();
              setMenuOpen(false);
              setSheet('paste');
            }}
            pressedOpacity={0.88}
          >
            <InvoraIcon name="layers" size={16} color={colors.textPrimary} />
            <Text style={styles.menuTxt}>Coller une liste de contact</Text>
          </PressableClean>
        </View>
      ) : null}

      <Modal
        visible={sheet != null}
        animationType="slide"
        transparent
        onRequestClose={closeSheet}
      >
        <KeyboardAvoidingView
          style={styles.modalRoot}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <Pressable style={styles.modalBackdrop} onPress={closeSheet} />
          <View style={[styles.modalSheet, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
            <Text style={styles.modalTitle}>
              {sheet === 'paste' ? 'Coller une liste' : 'Nouveau contact'}
            </Text>

            {types.length > 1 ? (
              <View style={styles.typeRow}>
                {types.map((t, idx) => (
                  <Pressable
                    key={t.code}
                    style={[styles.typeChip, idx === typeIndex && styles.typeChipOn]}
                    onPress={() => setTypeIndex(idx)}
                  >
                    <Text style={[styles.typeLabel, idx === typeIndex && styles.typeLabelOn]}>
                      {t.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : null}

            {sheet === 'manual' ? (
              <ScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.form}
              >
                <InvoraFieldLabel>Nom</InvoraFieldLabel>
                <TextInput
                  ref={lastNameRef}
                  style={styles.input}
                  placeholder="Diop"
                  placeholderTextColor={colors.textMuted}
                  value={lastName}
                  onChangeText={setLastName}
                  autoCapitalize="words"
                  autoCorrect={false}
                  returnKeyType="next"
                  onSubmitEditing={() => firstNameRef.current?.focus()}
                />
                <InvoraFieldLabel>Prénom</InvoraFieldLabel>
                <TextInput
                  ref={firstNameRef}
                  style={styles.input}
                  placeholder="Fatou"
                  placeholderTextColor={colors.textMuted}
                  value={firstName}
                  onChangeText={setFirstName}
                  autoCapitalize="words"
                  autoCorrect={false}
                  returnKeyType="next"
                  onSubmitEditing={() => phoneRef.current?.focus()}
                />
                <InvoraFieldLabel>Numéro</InvoraFieldLabel>
                <TextInput
                  ref={phoneRef}
                  style={styles.input}
                  placeholder="+221 77 000 00 00"
                  placeholderTextColor={colors.textMuted}
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  autoComplete="tel"
                  returnKeyType="next"
                  onSubmitEditing={() => emailRef.current?.focus()}
                />
                <InvoraFieldLabel>Mail</InvoraFieldLabel>
                <TextInput
                  ref={emailRef}
                  style={styles.input}
                  placeholder="fatou@email.com"
                  placeholderTextColor={colors.textMuted}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  returnKeyType="done"
                  onSubmitEditing={() => void onSubmitManual()}
                />
                <CtaButton
                  label={busy ? 'Enregistrement…' : 'Enregistrer'}
                  onPress={() => void onSubmitManual()}
                  disabled={busy || quotaFull || types.length === 0}
                />
                <PressableClean onPress={closeSheet} pressedOpacity={0.85}>
                  <Text style={styles.cancelTxt}>Annuler</Text>
                </PressableClean>
              </ScrollView>
            ) : (
              <View style={styles.form}>
                <InvoraFieldLabel>Une personne par ligne</InvoraFieldLabel>
                <Text style={styles.hint}>Fatou Diop, +221 77 123 45 67</Text>
                <TextInput
                  style={[styles.input, styles.listInput]}
                  placeholder={'Fatou Diop, +221771234567\nMoussa Ndiaye, 781112233'}
                  placeholderTextColor={colors.textMuted}
                  value={listText}
                  onChangeText={setListText}
                  multiline
                  textAlignVertical="top"
                  autoCorrect={false}
                />
                <CtaButton
                  label={busy ? 'Enregistrement…' : 'Enregistrer la liste'}
                  onPress={() => void onSubmitList()}
                  disabled={busy || quotaFull || types.length === 0}
                  loading={busy}
                />
                <PressableClean onPress={closeSheet} pressedOpacity={0.85}>
                  <Text style={styles.cancelTxt}>Annuler</Text>
                </PressableClean>
              </View>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal
        visible={pickerContacts != null}
        animationType="slide"
        transparent
        onRequestClose={() => {
          setPickerContacts(null);
          setPickerQuery('');
        }}
      >
        <View style={styles.pickerRoot}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Choisir un contact</Text>
            <TextInput
              style={styles.input}
              placeholder="Rechercher…"
              placeholderTextColor={colors.textMuted}
              value={pickerQuery}
              onChangeText={setPickerQuery}
              autoCorrect={false}
            />
            <FlatList
              data={(pickerContacts ?? []).filter((c) => {
                const q = pickerQuery.trim().toLowerCase();
                if (!q) return true;
                return `${c.firstName} ${c.lastName} ${c.phone} ${c.email ?? ''}`
                  .toLowerCase()
                  .includes(q);
              })}
              keyExtractor={(item) => item.id}
              keyboardShouldPersistTaps="handled"
              style={styles.pickerList}
              ListEmptyComponent={<Text style={styles.hint}>Aucun contact trouvé.</Text>}
              renderItem={({ item }) => (
                <Pressable
                  style={styles.contactRow}
                  onPress={() => {
                    setPickerContacts(null);
                    setPickerQuery('');
                    openManual(item);
                  }}
                >
                  <Text style={styles.contactName} numberOfLines={1}>
                    {item.firstName} {item.lastName}
                  </Text>
                  <Text style={styles.hint} numberOfLines={1}>
                    {item.phone}
                  </Text>
                </Pressable>
              )}
            />
            <PressableClean
              onPress={() => {
                setPickerContacts(null);
                setPickerQuery('');
              }}
              pressedOpacity={0.85}
            >
              <Text style={styles.cancelTxt}>Annuler</Text>
            </PressableClean>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.xs },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceElevated,
  },
  triggerOn: {
    borderColor: colors.accentText,
  },
  triggerTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.textPrimary,
  },
  chevron: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textSecondary,
  },
  menu: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  menuTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 15,
    color: colors.textPrimary,
  },
  modalRoot: { flex: 1, justifyContent: 'flex-end' },
  modalBackdrop: {
    ...Platform.select({
      default: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)' },
    }),
    backgroundColor: 'rgba(0,0,0,0.45)',
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  modalSheet: {
    maxHeight: '88%',
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  modalTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 22,
    letterSpacing: -0.3,
    color: colors.textPrimary,
  },
  typeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  typeChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  typeChipOn: {
    borderBottomColor: colors.accentText,
  },
  typeLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    color: colors.textSecondary,
  },
  typeLabelOn: {
    fontFamily: fonts.sansSemiBold,
    color: colors.accentText,
  },
  form: { gap: spacing.sm, paddingBottom: spacing.sm },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.foreground,
    backgroundColor: colors.background,
  },
  listInput: { minHeight: 140 },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textSecondary,
  },
  cancelTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: spacing.sm,
  },
  pickerRoot: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  pickerList: { maxHeight: 360 },
  contactRow: {
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 2,
  },
  contactName: {
    fontFamily: fonts.sansMedium,
    fontSize: 15,
    color: colors.foreground,
  },
}));
