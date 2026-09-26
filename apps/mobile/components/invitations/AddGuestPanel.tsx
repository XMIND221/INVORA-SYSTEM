import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { mesAccesHref } from '@/lib/mes-acces-routes';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { CtaButton } from '@/components/ux/CtaButton';
import { feedback } from '@/lib/feedback';
import {
  pickOneDeviceContact,
  type DeviceContact,
} from '@/lib/device-contacts';
import { parseGuestListText } from '@/lib/guest-list-import';
import {
  addEventGuest,
  listGuestAccessTypes,
  type GuestAccessTypeOption,
} from '@/services/inviter-guest.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  defaultAccessCode?: string;
  onAdded?: () => void;
  /** Ne pas proposer la distribution immédiate — enregistrement seul */
  registerOnly?: boolean;
  compact?: boolean;
  embedded?: boolean;
  hideTitle?: boolean;
  hideTypeChips?: boolean;
};

export function AddGuestPanel({
  eventId,
  defaultAccessCode,
  onAdded,
  registerOnly,
  compact,
  embedded,
  hideTitle,
  hideTypeChips,
}: Props) {
  useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [importBusy, setImportBusy] = useState(false);
  const [showListPaste, setShowListPaste] = useState(false);
  const [listText, setListText] = useState('');
  const [listBusy, setListBusy] = useState(false);
  const [types, setTypes] = useState<GuestAccessTypeOption[]>([]);
  const [typeIndex, setTypeIndex] = useState(0);
  const [pickerContacts, setPickerContacts] = useState<DeviceContact[] | null>(null);
  const [pickerQuery, setPickerQuery] = useState('');
  const lastNameRef = useRef<TextInput>(null);
  const phoneRef = useRef<TextInput>(null);
  const emailRef = useRef<TextInput>(null);
  const compactForm = compact || embedded || registerOnly;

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

  const selected = types[typeIndex] ?? types[0];
  const quotaFull = selected && selected.configured > 0 && selected.remaining <= 0;

  const filteredContacts = useMemo(() => {
    if (!pickerContacts) return [];
    const q = pickerQuery.trim().toLowerCase();
    if (!q) return pickerContacts;
    return pickerContacts.filter((c) => {
      const hay = `${c.firstName} ${c.lastName} ${c.phone} ${c.email ?? ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [pickerContacts, pickerQuery]);

  function applyContact(contact: DeviceContact) {
    setFirstName(contact.firstName);
    setLastName(contact.lastName);
    setPhone(contact.phone);
    if (contact.email) {
      setEmail(contact.email);
    }
    setPickerContacts(null);
    setPickerQuery('');
    feedback.success(`${contact.firstName} importé`);
  }

  async function onImportContact() {
    if (importBusy) return;
    setImportBusy(true);
    try {
      const result = await pickOneDeviceContact();
      if (result.ok) {
        applyContact(result.contact);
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

  function invalidateGuests() {
    void queryClient.invalidateQueries({ queryKey: ['hub-invitations', eventId] });
    void queryClient.invalidateQueries({ queryKey: ['hub-participants', eventId] });
    void queryClient.invalidateQueries({ queryKey: ['event-guests', eventId] });
    void queryClient.invalidateQueries({ queryKey: ['distribution-queue', eventId] });
    void listGuestAccessTypes(eventId).then(setTypes);
  }

  async function onImportList() {
    if (!selected) {
      Alert.alert('Type d\'accès', 'Configurez d\'abord les capacités invités.');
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
    setListBusy(true);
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
        if (result.errors?.length) {
          fail += 1;
        } else {
          ok += 1;
        }
      }
      invalidateGuests();
      onAdded?.();
      setListText('');
      setShowListPaste(false);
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
      setListBusy(false);
    }
  }

  async function onSubmit() {
    if (!selected) {
      Alert.alert('Type d\'accès', 'Configurez d\'abord les capacités invités.');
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
      setFirstName('');
      setLastName('');
      setPhone('');
      setEmail('');
      invalidateGuests();
      onAdded?.();
      const guestName = result.guest?.guestName ?? 'Invité';
      feedback.success(`${guestName} · ${selected.label}`);
    } catch (e) {
      Alert.alert('Erreur', e instanceof Error ? e.message : 'Ajout impossible');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={[styles.wrap, embedded && styles.wrapEmbedded, compactForm && styles.wrapCompact]}>
      {!hideTitle ? (
        <Text style={styles.title}>{registerOnly ? 'Enregistrer un invité' : 'Ajouter un invité'}</Text>
      ) : null}

      <View style={[styles.importRow, embedded && styles.importRowEmbedded]}>
      <Pressable
        onPress={() => void onImportContact()}
        disabled={importBusy || quotaFull || types.length === 0}
        style={({ pressed }) => [
          embedded ? styles.importLink : styles.importBtn,
          (importBusy || quotaFull || types.length === 0) && styles.importBtnDisabled,
          pressed && styles.importBtnPressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Importer un contact"
      >
        <Text style={embedded ? styles.importLinkLabel : styles.importBtnLabel}>
          {importBusy ? 'Ouverture…' : 'Contact'}
        </Text>
      </Pressable>

      <Pressable
        onPress={() => setShowListPaste((v) => !v)}
        disabled={quotaFull || types.length === 0}
        style={({ pressed }) => [
          embedded ? styles.importLink : styles.importBtn,
          (quotaFull || types.length === 0) && styles.importBtnDisabled,
          pressed && styles.importBtnPressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Coller une liste d’invités"
      >
        <Text style={embedded ? styles.importLinkLabel : styles.importBtnLabel}>
          {showListPaste ? 'Fermer' : 'Coller'}
        </Text>
      </Pressable>
      </View>

      {showListPaste ? (
        <View style={styles.listPaste}>
          <Text style={styles.hint}>
            Une ligne par invité : Fatou Diop, +221 77 123 45 67
          </Text>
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
            label={listBusy ? 'Ajout…' : 'Ajouter la liste'}
            onPress={() => void onImportList()}
            disabled={listBusy || quotaFull}
            loading={listBusy}
          />
        </View>
      ) : null}

      {!hideTypeChips ? (
        types.length > 0 ? (
          <View style={styles.typeRow}>
            {types.map((t, idx) => (
              <Pressable
                key={t.code}
                style={[styles.typeChip, idx === typeIndex && styles.typeChipActive]}
                onPress={() => setTypeIndex(idx)}
              >
                <Text style={[styles.typeLabel, idx === typeIndex && styles.typeLabelActive]}>
                  {t.label}
                </Text>
                <Text style={[styles.typeHint, idx === typeIndex && styles.typeHintActive]}>
                  {t.configured > 0
                    ? `${t.issued}/${t.configured}`
                    : `${t.issued} ajouté${t.issued > 1 ? 's' : ''}`}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : (
          <Text style={styles.hint}>Aucun type configuré — activez les capacités ci-dessus.</Text>
        )
      ) : null}

      {quotaFull ? (
        <Text style={styles.warn}>
          Quota atteint pour {selected.label}.{' '}
          <Text
            style={styles.link}
            onPress={() =>
              router.push(mesAccesHref(eventId, { tab: 'guests' }) as never)
            }
          >
            Augmenter la capacité
          </Text>
        </Text>
      ) : null}

      {compactForm ? (
        <View style={styles.nameRow}>
          <TextInput
            style={[styles.input, embedded && styles.inputFlat, styles.nameHalf]}
            placeholder="Prénom"
            placeholderTextColor={colors.textMuted}
            value={firstName}
            onChangeText={setFirstName}
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="next"
            onSubmitEditing={() => lastNameRef.current?.focus()}
          />
          <TextInput
            ref={lastNameRef}
            style={[styles.input, embedded && styles.inputFlat, styles.nameHalf]}
            placeholder="Nom"
            placeholderTextColor={colors.textMuted}
            value={lastName}
            onChangeText={setLastName}
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="next"
            onSubmitEditing={() => phoneRef.current?.focus()}
          />
        </View>
      ) : (
        <>
          <TextInput
            style={styles.input}
            placeholder="Prénom"
            placeholderTextColor={colors.textMuted}
            value={firstName}
            onChangeText={setFirstName}
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="next"
            onSubmitEditing={() => lastNameRef.current?.focus()}
          />
          <TextInput
            ref={lastNameRef}
            style={styles.input}
            placeholder="Nom"
            placeholderTextColor={colors.textMuted}
            value={lastName}
            onChangeText={setLastName}
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="next"
            onSubmitEditing={() => phoneRef.current?.focus()}
          />
        </>
      )}
      <TextInput
        ref={phoneRef}
        style={[styles.input, embedded && styles.inputFlat]}
        placeholder="WhatsApp"
        placeholderTextColor={colors.textMuted}
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        autoComplete="tel"
        returnKeyType="next"
        onSubmitEditing={() => emailRef.current?.focus()}
      />
      <TextInput
        ref={emailRef}
        style={[styles.input, embedded && styles.inputFlat]}
        placeholder="Email — l’invitation partira à cette adresse"
        placeholderTextColor={colors.textMuted}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        returnKeyType="done"
        onSubmitEditing={() => void onSubmit()}
      />

      <CtaButton
        label={busy ? 'Enregistrement…' : registerOnly ? 'Ajouter' : 'Ajouter l\'invité'}
        onPress={() => void onSubmit()}
        disabled={busy || quotaFull || types.length === 0}
      />

      <Modal
        visible={pickerContacts != null}
        animationType="slide"
        transparent
        onRequestClose={() => {
          setPickerContacts(null);
          setPickerQuery('');
        }}
      >
        <View style={styles.modalBackdrop}>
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
              data={filteredContacts}
              keyExtractor={(item) => item.id}
              keyboardShouldPersistTaps="handled"
              style={styles.modalList}
              ListEmptyComponent={
                <Text style={styles.hint}>Aucun contact trouvé.</Text>
              }
              renderItem={({ item }) => (
                <Pressable
                  style={styles.contactRow}
                  onPress={() => applyContact(item)}
                >
                  <Text style={styles.contactName} numberOfLines={1}>
                    {item.firstName} {item.lastName}
                  </Text>
                  <Text style={styles.contactPhone} numberOfLines={1}>
                    {item.phone}
                  </Text>
                </Pressable>
              )}
            />
            <Pressable
              onPress={() => {
                setPickerContacts(null);
                setPickerQuery('');
              }}
              style={styles.modalCancel}
            >
              <Text style={styles.modalCancelLabel}>Annuler</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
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
  wrapEmbedded: {
    backgroundColor: 'transparent',
    borderWidth: 0,
    borderRadius: 0,
    padding: 0,
    marginBottom: 0,
    gap: spacing.sm,
  },
  wrapCompact: { gap: spacing.xs },
  nameRow: { flexDirection: 'row', gap: spacing.xs },
  nameHalf: { flex: 1 },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.foreground,
  },
  importRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  importRowEmbedded: {
    gap: spacing.md,
    marginBottom: 2,
  },
  importBtn: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.surface2,
  },
  importLink: {
    alignSelf: 'flex-start',
    paddingVertical: 2,
  },
  importBtnDisabled: { opacity: 0.45 },
  importBtnPressed: { opacity: 0.85 },
  importBtnLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.foreground,
  },
  importLinkLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textSecondary,
  },
  inputFlat: {
    borderColor: colors.borderStrong,
    borderRadius: 0,
    backgroundColor: 'transparent',
    paddingVertical: 12,
    paddingHorizontal: 0,
    borderWidth: 0,
    borderBottomWidth: StyleSheet.hairlineWidth * 2,
  },
  typeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  typeChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface2,
  },
  typeChipActive: {
    borderColor: colors.foreground,
    backgroundColor: colors.foreground,
  },
  typeLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.foreground,
  },
  typeLabelActive: {
    color: colors.primaryForeground,
  },
  typeHint: {
    fontFamily: fonts.sans,
    fontSize: 10,
    color: colors.mutedForeground,
    marginTop: 2,
  },
  typeHintActive: {
    color: colors.primaryForeground,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.mutedForeground,
  },
  warn: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: '#EF4444',
  },
  link: {
    fontFamily: fonts.sansSemiBold,
    textDecorationLine: 'underline',
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.foreground,
    backgroundColor: colors.background,
  },
  listPaste: { gap: spacing.xs },
  listInput: { minHeight: 120 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    maxHeight: '78%',
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.md,
    gap: spacing.sm,
  },
  modalTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: colors.foreground,
  },
  modalList: { flexGrow: 0 },
  contactRow: {
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    gap: 2,
  },
  contactName: {
    fontFamily: fonts.sansMedium,
    fontSize: 15,
    color: colors.foreground,
  },
  contactPhone: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.mutedForeground,
  },
  modalCancel: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  modalCancelLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 15,
    color: colors.mutedForeground,
  },
}));
