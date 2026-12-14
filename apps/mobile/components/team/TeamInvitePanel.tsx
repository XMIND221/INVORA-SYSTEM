import * as Clipboard from 'expo-clipboard';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Linking, Pressable, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { InvoraSealQr } from '@/components/invora/InvoraSealQr';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraFieldLabel } from '@/components/ux/InvoraFieldLabel';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { hapticLight } from '@/lib/haptics';
import {
  equipeHubMissionOptions,
  teamIntroForCategory,
  teamMissionOptionsForCategory,
  teamMissionSectionLabel,
} from '@/lib/team-presets';
import { inviteTeamMember } from '@/services/event-team.service';
import { formatTeamInviteError } from '@/lib/format-team-invite-error';
import { normalizePhone } from '@/lib/inviter-engine';
import type { TeamInviteResult } from '@/types/event-team';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  categorySlug?: CreativeCategorySlug | string;
  defaultMission?: string;
  onInvited?: () => void;
  registerOnly?: boolean;
  compact?: boolean;
  embedded?: boolean;
  hideTitle?: boolean;
  hideRoleChips?: boolean;
  /** V1 — 3 rôles essentiels seulement */
  simple?: boolean;
  /** Formulaire réduit : nom unique, téléphone, pas d’email. */
  minimal?: boolean;
  /** Rôles hub Équipe : Scanner · Accueil · Coordination + suite catégorie. */
  hubRoles?: boolean;
};

export function TeamInvitePanel({
  eventId,
  categorySlug,
  defaultMission,
  onInvited,
  registerOnly,
  compact,
  embedded,
  hideTitle,
  hideRoleChips,
  simple,
  minimal,
  hubRoles,
}: Props) {
  useTheme();
  const [busy, setBusy] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [missionIndex, setMissionIndex] = useState(0);
  const [latest, setLatest] = useState<TeamInviteResult | null>(null);

  const missionOptions = useMemo(() => {
    if (hubRoles) return equipeHubMissionOptions(categorySlug);
    const all = teamMissionOptionsForCategory(categorySlug);
    if (!simple) return all;
    const preferred = ['scanner', 'accueil', 'coordination'] as const;
    const picked = preferred
      .map((m) => all.find((o) => o.mission === m))
      .filter(Boolean) as typeof all;
    return picked.length >= 2 ? picked : all;
  }, [categorySlug, simple, hubRoles]);

  const roleSectionLabel = teamMissionSectionLabel(categorySlug);
  const intro = teamIntroForCategory(categorySlug);
  const mission = missionOptions[missionIndex] ?? missionOptions[0];
  const useGuestLayout = Boolean((compact || registerOnly) && !minimal);

  useEffect(() => {
    setMissionIndex(0);
  }, [categorySlug, missionOptions.length]);

  useEffect(() => {
    if (!defaultMission) return;
    const idx = missionOptions.findIndex((o) => o.mission === defaultMission);
    if (idx >= 0) setMissionIndex(idx);
  }, [defaultMission, missionOptions]);

  function displayName(): string {
    if (useGuestLayout) {
      return [firstName.trim(), lastName.trim()].filter(Boolean).join(' ');
    }
    return name.trim();
  }

  async function onInvite() {
    const fullName = displayName();
    if (!fullName && !phone.trim() && !email.trim()) {
      Alert.alert('Membre équipe', 'Indiquez au moins un nom, téléphone ou email.');
      return;
    }
    setBusy(true);
    try {
      const selectedMission = mission?.mission ?? 'coordination';
      const result = await inviteTeamMember({
        eventId,
        mission: selectedMission,
        displayName: fullName || undefined,
        phone: phone.trim() ? normalizePhone(phone) : undefined,
        email: email.trim() || undefined,
      });
      setLatest(result);
      setFirstName('');
      setLastName('');
      setName('');
      setPhone('');
      setEmail('');
      onInvited?.();
      if (!registerOnly) {
        const memberName = fullName || 'Membre';
        Alert.alert('Membre enregistré', `${memberName} · ${result.missionLabel}`);
      }
    } catch (error) {
      Alert.alert('Équipe', formatTeamInviteError(error));
    } finally {
      setBusy(false);
    }
  }

  async function onCopyLink(result: TeamInviteResult) {
    const payload = result.badgeQr || result.inviteLink;
    await Clipboard.setStringAsync(payload);
    Alert.alert('Copié', result.badgeQr ? 'QR identité équipe copié.' : 'Lien personnel copié.');
  }

  function inviteMessage(result: TeamInviteResult, guestName: string): string {
    const qr = result.badgeQr || result.inviteLink;
    return `${guestName || 'Staff'} — poste ${result.missionLabel} sur INVORA\nIdentité scannable Jour J :\n${qr}`;
  }

  async function shareWhatsApp(result: TeamInviteResult) {
    const url = `whatsapp://send?text=${encodeURIComponent(inviteMessage(result, displayName() || 'Membre'))}`;
    const can = await Linking.canOpenURL(url);
    if (!can) {
      await Share.share({ message: inviteMessage(result, displayName() || 'Membre') });
      return;
    }
    await Linking.openURL(url);
  }

  async function shareSms(result: TeamInviteResult) {
    const body = encodeURIComponent(inviteMessage(result, displayName() || 'Membre'));
    const dest = phone.trim().replace(/\s/g, '');
    await Linking.openURL(dest ? `sms:${dest}?body=${body}` : `sms:?body=${body}`);
  }

  async function shareEmail(result: TeamInviteResult) {
    const subject = encodeURIComponent('Identité équipe INVORA');
    const body = encodeURIComponent(inviteMessage(result, displayName() || 'Membre'));
    const dest = email.trim();
    await Linking.openURL(`mailto:${dest}?subject=${subject}&body=${body}`);
  }

  async function onShare(result: TeamInviteResult) {
    await Share.share({
      title: 'Identité équipe INVORA',
      message: inviteMessage(result, displayName() || 'Membre'),
    });
  }

  return (
    <View style={[styles.wrap, embedded && styles.wrapEmbedded, compact && styles.wrapCompact]}>
      {!hideTitle && useGuestLayout ? (
        <Text style={styles.title}>
          {registerOnly ? 'Enregistrer un membre' : 'Ajouter un membre'}
        </Text>
      ) : null}

      {!compact ? <Text style={styles.intro}>{intro}</Text> : null}

      {!hideRoleChips ? (
        missionOptions.length > 0 ? (
          <View style={styles.roleRow}>
            {missionOptions.map((option, index) => {
              const active = index === missionIndex;
              return (
                <Pressable
                  key={option.mission}
                  style={[styles.roleChip, active && styles.roleChipActive]}
                  onPress={() => {
                    hapticLight();
                    setMissionIndex(index);
                  }}
                >
                  <Text style={[styles.roleLabel, active && styles.roleLabelActive]}>
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : (
          <Text style={styles.hint}>Aucun rôle disponible pour cette catégorie.</Text>
        )
      ) : null}

      {useGuestLayout ? (
        <View style={styles.nameRow}>
          <TextInput
            style={[styles.input, styles.nameHalf]}
            placeholder="Prénom"
            placeholderTextColor={colors.textMuted}
            value={firstName}
            onChangeText={setFirstName}
          />
          <TextInput
            style={[styles.input, styles.nameHalf]}
            placeholder="Nom"
            placeholderTextColor={colors.textMuted}
            value={lastName}
            onChangeText={setLastName}
          />
        </View>
      ) : (
        <>
          {!compact && !minimal ? <InvoraFieldLabel>Identité</InvoraFieldLabel> : null}
          <TextInput
            style={styles.input}
            placeholder="Nom"
            placeholderTextColor={colors.textMuted}
            value={name}
            onChangeText={setName}
          />
        </>
      )}

      <TextInput
        style={styles.input}
        placeholder="Téléphone"
        placeholderTextColor={colors.textMuted}
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />
      {!minimal ? (
        <TextInput
          style={styles.input}
          placeholder="Email (optionnel)"
          placeholderTextColor={colors.textMuted}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
      ) : null}

      {!useGuestLayout && !minimal ? (
        <>
          <InvoraFieldLabel>{simple ? 'Rôle' : roleSectionLabel}</InvoraFieldLabel>
          <View style={styles.missionGrid}>
            {missionOptions.map((option, index) => {
              const active = index === missionIndex;
              return (
                <PressableClean
                  key={option.mission}
                  style={[styles.missionChip, active && styles.missionChipActive]}
                  onPress={() => {
                    hapticLight();
                    setMissionIndex(index);
                  }}
                  pressedOpacity={0.92}
                >
                  <Text style={[styles.missionChipTxt, active && styles.missionChipTxtActive]}>
                    {option.label}
                  </Text>
                </PressableClean>
              );
            })}
          </View>
          {!simple ? <Text style={styles.missionHint}>{mission?.hint ?? ''}</Text> : null}
        </>
      ) : null}

      <CtaButton
        label={busy ? 'Enregistrement…' : registerOnly ? 'Enregistrer' : 'Envoyer l\'invitation'}
        variant={registerOnly ? 'pro' : 'primary'}
        onPress={() => void onInvite()}
        disabled={busy || missionOptions.length === 0}
      />

      {latest ? (
        <View style={styles.result}>
          <Text style={styles.resultTitle}>Identité · {latest.missionLabel}</Text>
          <Text style={styles.resultHint}>
            Ce QR est son identité INVORA terrain. Au Jour J, un scan reconnaît son poste
            {latest.missionLabel ? ` (${latest.missionLabel})` : ''}.
          </Text>
          {latest.badgeQr ? (
            <View style={styles.qr}>
              <InvoraSealQr value={latest.badgeQr} size={156} variant="pass" label={false} />
            </View>
          ) : null}
          <Text style={styles.code}>{latest.badgeReference || latest.inviteCode}</Text>
          <View style={styles.shareRow}>
            <ShareChip label="WhatsApp" onPress={() => void shareWhatsApp(latest)} />
            <ShareChip label="SMS" onPress={() => void shareSms(latest)} />
            <ShareChip label="Copier QR" onPress={() => void onCopyLink(latest)} />
          </View>
          <CtaButton label="Partager" variant="secondary" onPress={() => void onShare(latest)} />
        </View>
      ) : null}
    </View>
  );
}

function ShareChip({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <PressableClean style={styles.shareChip} onPress={onPress} pressedOpacity={0.9}>
      <Text style={styles.shareChipTxt}>{label}</Text>
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    backgroundColor: colors.surface,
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
  },
  wrapCompact: { gap: spacing.xs },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.textPrimary,
  },
  intro: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textSecondary,
  },
  fieldLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.1,
    color: colors.textPrimary,
    textAlign: 'left',
    marginTop: spacing.xs,
  },
  roleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  roleChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceElevated,
  },
  roleChipActive: {
    borderColor: colors.accentSecondary,
    backgroundColor: colors.accent2Subtle,
  },
  roleLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.textSecondary,
  },
  roleLabelActive: {
    color: colors.accent2Text,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textSecondary,
  },
  nameRow: { flexDirection: 'row', gap: spacing.xs },
  nameHalf: { flex: 1 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textPrimary,
    backgroundColor: colors.surfaceElevated,
  },
  row: { flexDirection: 'row', gap: spacing.sm },
  half: { flex: 1 },
  missionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  missionChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceElevated,
  },
  missionChipActive: {
    borderColor: `${colors.accentSecondary}88`,
    backgroundColor: colors.accent2Subtle,
  },
  missionChipTxt: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.textSecondary },
  missionChipTxtActive: { color: colors.accent2Text },
  missionHint: { fontFamily: fonts.sans, fontSize: 11, color: colors.textSecondary },
  result: {
    marginTop: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    gap: spacing.xs,
  },
  resultTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  resultHint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  code: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 24,
    letterSpacing: 2,
    color: colors.accentSecondary,
  },
  qr: {
    marginTop: spacing.sm,
    alignItems: 'center',
  },
  shareRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.sm,
    justifyContent: 'center',
  },
  shareChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceElevated,
  },
  shareChipTxt: { fontFamily: fonts.sansMedium, fontSize: 11, color: colors.textPrimary },
}));
