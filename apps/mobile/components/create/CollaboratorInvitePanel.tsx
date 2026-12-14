import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraFieldLabel } from '@/components/ux/InvoraFieldLabel';
import {
  COLLABORATOR_ROLE_OPTIONS,
  COLLABORATOR_STATUS_LABELS,
  collaboratorRoleShortLabel,
  newCollaboratorDraftId,
  type CollaboratorRoleId,
  type EventCollaboratorDraft,
} from '@/lib/event-management-mode';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  collaborators: EventCollaboratorDraft[];
  onChange: (next: EventCollaboratorDraft[]) => void;
  accent?: string;
};

export function CollaboratorInvitePanel({ collaborators, onChange, accent }: Props) {
  useTheme();
  const tileAccent = accent ?? '#60A5FA';
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [roleId, setRoleId] = useState<CollaboratorRoleId>('invitations');

  const canSend = name.trim().length >= 2 && phone.trim().length >= 6;

  function sendInvite() {
    if (!canSend) return;
    hapticLight();
    const draft: EventCollaboratorDraft = {
      id: newCollaboratorDraftId(),
      displayName: name.trim(),
      phone: phone.trim(),
      whatsapp: whatsapp.trim() || phone.trim(),
      email: email.trim(),
      roleId,
    };
    onChange([...collaborators, draft]);
    setName('');
    setPhone('');
    setWhatsapp('');
    setEmail('');
  }

  function remove(id: string) {
    hapticLight();
    onChange(collaborators.filter((c) => c.id !== id));
  }

  const roleLabel = useMemo(
    () => COLLABORATOR_ROLE_OPTIONS.find((r) => r.id === roleId)?.label ?? '',
    [roleId],
  );

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <InvoraIcon name="people-circle" size={20} color={tileAccent} />
        <View style={styles.headerCopy}>
          <Text style={styles.headerTitle}>Collaborateurs</Text>
          <Text style={styles.headerSub}>
            Invitez des responsables — vous gardez l'administration.
          </Text>
        </View>
      </View>

      <View style={styles.form}>
        <Field label="Nom" value={name} onChangeText={setName} placeholder="Fatou Diallo" />
        <Field label="Téléphone" value={phone} onChangeText={setPhone} placeholder="+221 77 …" keyboardType="phone-pad" />
        <Field label="WhatsApp" value={whatsapp} onChangeText={setWhatsapp} placeholder="Identique au téléphone si vide" keyboardType="phone-pad" />
        <Field label="Email (optionnel)" value={email} onChangeText={setEmail} placeholder="email@exemple.com" keyboardType="email-address" autoCapitalize="none" />

        <Text style={styles.roleLabel}>Rôle</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.roleRow}>
          {COLLABORATOR_ROLE_OPTIONS.map((role) => {
            const active = roleId === role.id;
            return (
              <PressableClean
                key={role.id}
                style={[styles.roleChip, active && { borderColor: tileAccent, backgroundColor: `${tileAccent}14` }]}
                onPress={() => setRoleId(role.id)}
              >
                <Text style={[styles.roleChipTxt, active && { color: tileAccent }]}>
                  {role.shortLabel}
                </Text>
              </PressableClean>
            );
          })}
        </ScrollView>
        <Text style={styles.roleHint}>{roleLabel}</Text>

        <CtaButton label="Envoyer invitation" onPress={sendInvite} disabled={!canSend} />
      </View>

      {collaborators.length > 0 ? (
        <View style={styles.list}>
          <Text style={styles.listTitle}>Invitations ({collaborators.length})</Text>
          {collaborators.map((c) => (
            <View key={c.id} style={styles.row}>
              <View style={styles.rowCopy}>
                <Text style={styles.rowName}>{c.displayName}</Text>
                <Text style={styles.rowMeta}>
                  {collaboratorRoleShortLabel(c.roleId)} · {COLLABORATOR_STATUS_LABELS.pending}
                </Text>
              </View>
              <PressableClean onPress={() => remove(c.id)} style={styles.removeBtn}>
                <InvoraIcon name="close" size={16} color={colors.mutedForeground} />
              </PressableClean>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  autoCapitalize,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  keyboardType?: 'default' | 'phone-pad' | 'email-address';
  autoCapitalize?: 'none' | 'sentences';
}) {
  return (
    <View style={styles.field}>
      <InvoraFieldLabel>{label}</InvoraFieldLabel>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedForeground}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize ?? 'sentences'}
      />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  header: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  headerCopy: { flex: 1, gap: 2 },
  headerTitle: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.foreground },
  headerSub: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground, lineHeight: 17 },
  form: { gap: spacing.sm },
  field: { gap: 4 },
  fieldLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.1,
    color: colors.textPrimary,
    textAlign: 'left',
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.foreground,
    backgroundColor: colors.background,
  },
  roleLabel: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.mutedForeground, marginTop: spacing.xs },
  roleRow: { gap: spacing.sm, paddingVertical: spacing.xs },
  roleChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  roleChipTxt: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.foreground },
  roleHint: { fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
  list: { gap: spacing.sm },
  listTitle: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.foreground },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  rowCopy: { flex: 1, gap: 2 },
  rowName: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  rowMeta: { fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
  removeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface2,
  },
}));
