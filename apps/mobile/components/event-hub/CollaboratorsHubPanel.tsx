import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Alert, Share, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { CollaboratorInvitePanel } from '@/components/create/CollaboratorInvitePanel';
import {
  COLLABORATOR_STATUS_LABELS,
  collaboratorRoleShortLabel,
  type CollaboratorInviteStatus,
  type EventCollaborator,
  type EventCollaboratorDraft,
} from '@/lib/event-management-mode';
import { hapticLight } from '@/lib/haptics';
import {
  inviteEventCollaborator,
  resendCollaboratorInviteRpc,
  setEventManagementMode,
  updateCollaboratorStatusRpc,
} from '@/services/event-collaborators.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  collaborators: EventCollaborator[];
  organizerName: string;
  onRefresh: () => void;
  accent?: string;
};

const STATUS_COLORS: Record<CollaboratorInviteStatus, string> = {
  pending: colors.mutedForeground,
  accepted: '#22C55E',
  declined: '#EF4444',
  suspended: '#F59E0B',
};

export function CollaboratorsHubPanel({
  eventId,
  collaborators,
  organizerName,
  onRefresh,
  accent,
}: Props) {
  useTheme();
  const tileAccent = accent ?? '#60A5FA';
  const [drafts, setDrafts] = useState<EventCollaboratorDraft[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function inviteFromDrafts(next: EventCollaboratorDraft[]) {
    setDrafts(next);
  }

  async function sendPendingDraft(draft: EventCollaboratorDraft) {
    setBusyId(draft.id);
    try {
      await setEventManagementMode(eventId, 'collaborative');
      await inviteEventCollaborator(eventId, {
        displayName: draft.displayName,
        phone: draft.phone,
        whatsapp: draft.whatsapp,
        email: draft.email,
        roleId: draft.roleId,
      });
      setDrafts((prev) => prev.filter((d) => d.id !== draft.id));
      onRefresh();
    } finally {
      setBusyId(null);
    }
  }

  async function setStatus(collab: EventCollaborator, status: CollaboratorInviteStatus) {
    if (status === 'declined') return;
    hapticLight();
    setBusyId(collab.id);
    await updateCollaboratorStatusRpc(collab.id, status);
    setBusyId(null);
    onRefresh();
  }

  async function shareInvite(collab: EventCollaborator) {
    hapticLight();
    await Share.share({
      message: `${organizerName} vous invite à rejoindre l'événement sur INVORA.\n${collab.inviteLink}`,
      title: 'Invitation collaborateur INVORA',
    });
  }

  async function copyLink(collab: EventCollaborator) {
    hapticLight();
    await Clipboard.setStringAsync(collab.inviteLink);
    Alert.alert('Lien copié', 'Le lien sécurisé a été copié.');
  }

  async function resend(collab: EventCollaborator) {
    setBusyId(collab.id);
    const next = await resendCollaboratorInviteRpc(collab.id);
    setBusyId(null);
    if (next) {
      await Share.share({
        message: `Nouvelle invitation INVORA :\n${next.inviteLink}`,
        title: 'Invitation collaborateur',
      });
      onRefresh();
    }
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.adminBanner}>
        <InvoraIcon name="shield" size={18} color={tileAccent} />
        <Text style={styles.adminBannerTxt}>
          Vous êtes l'administrateur unique. Les collaborateurs n'ont que les permissions de leur mission.
        </Text>
      </View>

      {collaborators.map((collab) => (
        <View key={collab.id} style={styles.card}>
          <View style={styles.cardTop}>
            <View style={styles.avatar}>
              <Text style={styles.avatarTxt}>{collab.displayName.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={styles.cardCopy}>
              <Text style={styles.name}>{collab.displayName}</Text>
              <Text style={styles.role}>{collaboratorRoleShortLabel(collab.roleId)}</Text>
              <Text style={[styles.status, { color: STATUS_COLORS[collab.status] }]}>
                {COLLABORATOR_STATUS_LABELS[collab.status]}
              </Text>
            </View>
          </View>

          <View style={styles.metaRow}>
            <Text style={styles.meta}>{collab.phone}</Text>
            {collab.email ? <Text style={styles.meta}>{collab.email}</Text> : null}
          </View>

          <View style={styles.actions}>
            <ActionChip icon="share" label="Envoyer" onPress={() => void shareInvite(collab)}
              disabled={busyId === collab.id} />
            <ActionChip icon="copy-link" label="Lien" onPress={() => void copyLink(collab)} />
            {collab.status === 'pending' ? (
              <ActionChip icon="refresh" label="Renvoyer" onPress={() => void resend(collab)} />
            ) : null}
            {collab.status === 'accepted' ? (
              <ActionChip icon="close-circle" label="Suspendre" onPress={() => void setStatus(collab, 'suspended')} />
            ) : null}
            {collab.status === 'suspended' ? (
              <ActionChip icon="refresh" label="Réactiver" onPress={() => void setStatus(collab, 'accepted')} />
            ) : null}
          </View>
        </View>
      ))}

      <CollaboratorInvitePanel
        collaborators={drafts}
        onChange={(next) => {
          void inviteFromDrafts(next);
          const added = next.find((d) => !drafts.some((p) => p.id === d.id));
          if (added) void sendPendingDraft(added);
        }}
        accent={tileAccent}
      />
    </View>
  );
}

function ActionChip({
  icon,
  label,
  onPress,
  disabled,
}: {
  icon: InvoraIconName;
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <PressableClean
      style={[styles.chip, disabled && styles.chipDisabled]}
      onPress={onPress}
      disabled={disabled}
    >
      <InvoraIcon name={icon} size={14} color={colors.foreground} />
      <Text style={styles.chipTxt}>{label}</Text>
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.md },
  adminBanner: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  adminBannerTxt: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 18,
    color: colors.mutedForeground,
  },
  card: {
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    gap: spacing.sm,
  },
  cardTop: { flexDirection: 'row', gap: spacing.sm },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarTxt: { fontFamily: fonts.sansSemiBold, fontSize: 18, color: colors.foreground },
  cardCopy: { flex: 1, gap: 2 },
  name: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.foreground },
  role: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.mutedForeground },
  status: { fontFamily: fonts.sansSemiBold, fontSize: 11 },
  metaRow: { gap: 2 },
  meta: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  chipDisabled: { opacity: 0.5 },
  chipTxt: { fontFamily: fonts.sansMedium, fontSize: 11, color: colors.foreground },
}));
