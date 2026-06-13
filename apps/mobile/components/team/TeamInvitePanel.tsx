import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Alert, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { CtaButton } from '@/components/ux/CtaButton';
import { inviteTeamMember } from '@/services/event-team.service';
import { TEAM_MISSION_OPTIONS, type TeamInviteResult } from '@/types/event-team';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type Props = {
  eventId: string;
  onInvited?: () => void;
};

export function TeamInvitePanel({ eventId, onInvited }: Props) {
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [missionIndex, setMissionIndex] = useState(0);
  const [latest, setLatest] = useState<TeamInviteResult | null>(null);

  async function onInvite() {
    if (!name.trim() && !phone.trim() && !email.trim()) {
      Alert.alert('Invitation', 'Indiquez au moins un nom, téléphone ou email.');
      return;
    }
    setBusy(true);
    try {
      const mission = TEAM_MISSION_OPTIONS[missionIndex]?.mission ?? 'accueil';
      const result = await inviteTeamMember({
        eventId,
        mission,
        displayName: name.trim() || undefined,
        phone: phone.trim() || undefined,
        email: email.trim() || undefined,
      });
      setLatest(result);
      onInvited?.();
    } catch (e) {
      Alert.alert('Invitation équipe', e instanceof Error ? e.message : 'Erreur');
    } finally {
      setBusy(false);
    }
  }

  async function onCopy(text: string) {
    await Clipboard.setStringAsync(text);
    Alert.alert('Copié', 'Code copié dans le presse-papiers.');
  }

  async function onShare(result: TeamInviteResult) {
    await Share.share({
      title: 'Invitation équipe INVORA',
      message: `Rejoignez l'équipe sur INVORA\nCode : ${result.inviteCode}\n${result.inviteLink}`,
    });
  }

  const mission = TEAM_MISSION_OPTIONS[missionIndex];

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Inviter un membre</Text>
      <TextInput
        style={styles.input}
        placeholder="Nom"
        placeholderTextColor={colors.textMuted}
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={styles.input}
        placeholder="Téléphone"
        placeholderTextColor={colors.textMuted}
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />
      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor={colors.textMuted}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <Text style={styles.missionLabel}>Mission : {mission?.label ?? 'Accueil'}</Text>
      <View style={styles.missionRow}>
        <CtaButton
          label="◀"
          variant="secondary"
          onPress={() => setMissionIndex((i) => (i <= 0 ? TEAM_MISSION_OPTIONS.length - 1 : i - 1))}
          style={styles.missionBtn}
        />
        <CtaButton
          label="▶"
          variant="secondary"
          onPress={() => setMissionIndex((i) => (i + 1) % TEAM_MISSION_OPTIONS.length)}
          style={styles.missionBtn}
        />
      </View>

      <CtaButton label={busy ? 'Envoi…' : 'Inviter'} onPress={() => void onInvite()} disabled={busy} />

      {latest ? (
        <View style={styles.result}>
          <Text style={styles.resultTitle}>{latest.missionLabel}</Text>
          <Text style={styles.code}>{latest.inviteCode}</Text>
          <View style={styles.qr}>
            <QRCode value={latest.inviteLink} size={140} />
          </View>
          <View style={styles.actions}>
            <CtaButton label="Copier code" variant="secondary" onPress={() => void onCopy(latest.inviteCode)} />
            <CtaButton label="Partager lien" variant="secondary" onPress={() => void onShare(latest)} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: spacing.md },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    marginBottom: spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontFamily: fonts.sans,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  missionLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  missionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  missionBtn: { flex: 1 },
  result: {
    marginTop: spacing.lg,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  resultTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: colors.text,
  },
  code: {
    marginTop: spacing.xs,
    fontFamily: fonts.sansSemiBold,
    fontSize: 22,
    letterSpacing: 2,
    color: colors.primary,
  },
  qr: { marginTop: spacing.md, padding: spacing.sm, backgroundColor: colors.foreground, borderRadius: radius.sm },
  actions: { marginTop: spacing.md, width: '100%', gap: spacing.xs },
});
