import * as Clipboard from 'expo-clipboard';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { GlassPanel } from '@/components/ux/GlassPanel';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { ProgressRing } from '@/components/ux/ProgressRing';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { COACH_KEYS, markCoachSeen, shouldShowCoachMark } from '@/lib/coach-marks';
import { feedback } from '@/lib/feedback';
import { hapticLight } from '@/lib/haptics';
import { openInvitationClaimLink } from '@/lib/open-claim-link';
import {
  downloadMotherCardImage,
  shareMotherCardInvitation,
  type MotherCardShareChannel,
} from '@/lib/mother-card-share';
import { openWhatsAppWithMessage } from '@/lib/whatsapp-share';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type ShareAction = {
  id: string;
  label: string;
  icon: InvoraIconName;
  channel?: MotherCardShareChannel;
};

const MORE_ACTIONS: ShareAction[] = [
  { id: 'download', label: 'Télécharger l’invitation', icon: 'download' },
  { id: 'email', label: 'Email', icon: 'mail', channel: 'email' },
  { id: 'facebook', label: 'Facebook', icon: 'logo-facebook', channel: 'facebook' },
  { id: 'instagram', label: 'Instagram', icon: 'logo-instagram', channel: 'instagram' },
  { id: 'snapchat', label: 'Snapchat', icon: 'logo-snapchat', channel: 'snapchat' },
  { id: 'native', label: 'Autre app…', icon: 'share', channel: 'native' },
];

type Props = {
  claimUrl: string;
  claimSecret?: string | null;
  message: string;
  resolveImageUri: () => Promise<string>;
  title?: string;
  statusLine?: string;
  progress?: { current: number; total: number; label?: string };
  compact?: boolean;
  claimUrlHint?: string | null;
};

function MetaRow({
  label,
  value,
  onCopy,
  onOpen,
  selectable,
}: {
  label: string;
  value: string;
  onCopy: () => void;
  onOpen?: () => void;
  selectable?: boolean;
}) {
  return (
    <PressableClean
      style={styles.metaRow}
      onPress={onOpen}
      disabled={!onOpen}
      pressedOpacity={onOpen ? 0.9 : 1}
    >
      <View style={styles.metaTextWrap}>
        <Text style={styles.metaLabel}>{label}</Text>
        <Text
          style={[styles.metaValue, selectable && styles.metaValueCode]}
          numberOfLines={selectable ? 2 : 1}
          selectable={selectable}
        >
          {value || '—'}
        </Text>
      </View>
      <PressableClean style={styles.copyBtn} onPress={onCopy} pressedOpacity={0.85}>
        <InvoraIcon name="copy-link" size={16} color={colors.foreground} />
      </PressableClean>
    </PressableClean>
  );
}

export function InviterDistributionShareActions({
  claimUrl,
  claimSecret,
  message,
  resolveImageUri,
  title = 'Invitation INVORA',
  statusLine,
  progress,
  compact,
  claimUrlHint,
}: Props) {
  useTheme();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [showCoach, setShowCoach] = useState(false);

  useEffect(() => {
    void shouldShowCoachMark(COACH_KEYS.distribution).then(setShowCoach);
  }, []);

  const dismissCoach = useCallback(() => {
    setShowCoach(false);
    void markCoachSeen(COACH_KEYS.distribution);
  }, []);

  const runShare = useCallback(
    async (channel: MotherCardShareChannel = 'native') => {
      hapticLight();
      setBusyId(channel);
      try {
        if (channel === 'whatsapp') {
          const opened = await openWhatsAppWithMessage(message);
          if (!opened) throw new Error('WhatsApp ne s’ouvre pas.');
          return;
        }
        const imageUri = await resolveImageUri();
        await shareMotherCardInvitation({ imageUri, message, title, channel });
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'Partage impossible';
        feedback.error(msg);
        Alert.alert('Partage', msg);
      } finally {
        setBusyId(null);
      }
    },
    [message, resolveImageUri, title],
  );

  async function copyLink() {
    hapticLight();
    const block = [message, '', `Lien : ${claimUrl}`].join('\n');
    await Clipboard.setStringAsync(block);
    feedback.success('Invitation copiée');
  }

  async function onMoreAction(action: ShareAction) {
    setMoreOpen(false);
    if (busyId) return;

    if (action.id === 'download') {
      hapticLight();
      setBusyId(action.id);
      try {
        const imageUri = await resolveImageUri();
        await downloadMotherCardImage(imageUri);
        feedback.success('Invitation prête à enregistrer');
      } catch (error) {
        feedback.error(error instanceof Error ? error.message : 'Téléchargement impossible');
      } finally {
        setBusyId(null);
      }
      return;
    }

    await runShare(action.channel ?? 'native');
  }

  const whatsappBusy = busyId === 'whatsapp';

  return (
    <GlassPanel style={compact ? [styles.wrap, styles.wrapCompact] : styles.wrap} intensity={36}>
      {showCoach ? (
        <View style={styles.coach}>
          <Text style={styles.coachText}>
            Partagez l&apos;image d’invitation avec le lien sécurisé unique.
          </Text>
          <PressableClean onPress={dismissCoach} pressedOpacity={0.8}>
            <Text style={styles.coachDismiss}>Compris</Text>
          </PressableClean>
        </View>
      ) : null}

      {progress ? (
        <ProgressRing
          current={progress.current}
          total={progress.total}
          label={progress.label ?? 'envoyés'}
          accent={colors.gold}
        />
      ) : statusLine ? (
        <Text style={styles.statusText} numberOfLines={1}>
          {statusLine}
        </Text>
      ) : null}

      <View style={styles.primaryRow}>
        <CtaButton
          label="Tester le lien"
          variant="secondary"
          onPress={() => {
            hapticLight();
            void openInvitationClaimLink(claimUrl);
          }}
          disabled={!!busyId}
        />
        <CtaButton
          label="WhatsApp"
          variant="whatsapp"
          onPress={() => void runShare('whatsapp')}
          loading={whatsappBusy}
          disabled={!!busyId && !whatsappBusy}
        />
        <CtaButton
          label="Copier le lien"
          variant="glass"
          onPress={() => void copyLink()}
          disabled={!!busyId}
        />
      </View>

      <PressableClean
        style={styles.moreBtn}
        onPress={() => {
          hapticLight();
          setMoreOpen(true);
        }}
        disabled={!!busyId}
        pressedOpacity={0.88}
      >
        <InvoraIcon name="ellipsis" size={18} color={colors.mutedForeground} />
        <Text style={styles.moreLabel}>Plus d&apos;options</Text>
      </PressableClean>

      {claimUrlHint ? (
        <Text style={styles.hintText}>{claimUrlHint}</Text>
      ) : null}

      <MetaRow
        label="Code secret"
        value={(claimSecret ?? '').trim().toUpperCase() || '—'}
        selectable
        onOpen={() => {
          const code = (claimSecret ?? '').trim();
          if (!code) return;
          hapticLight();
          void Clipboard.setStringAsync(code);
          feedback.success('Code secret copié');
        }}
        onCopy={() => {
          const code = (claimSecret ?? '').trim();
          if (!code) return;
          void Clipboard.setStringAsync(code);
          feedback.success('Code secret copié');
        }}
      />

      <MetaRow
        label="Lien sécurisé"
        value={claimUrl}
        onOpen={() => {
          hapticLight();
          void openInvitationClaimLink(claimUrl);
        }}
        onCopy={() => {
          void Clipboard.setStringAsync(claimUrl);
          feedback.success('Lien copié');
        }}
      />

      <Modal visible={moreOpen} transparent animationType="fade" onRequestClose={() => setMoreOpen(false)}>
        <Pressable style={styles.sheetBackdrop} onPress={() => setMoreOpen(false)}>
          <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.sheetTitle}>Partager</Text>
            {MORE_ACTIONS.map((action) => (
              <PressableClean
                key={action.id}
                style={styles.sheetRow}
                onPress={() => void onMoreAction(action)}
                pressedOpacity={0.88}
              >
                {busyId === action.id ? (
                  <ActivityIndicator size="small" color={colors.foreground} />
                ) : (
                  <InvoraIcon name={action.icon} size={20} color={colors.foreground} variant="filled" />
                )}
                <Text style={styles.sheetRowLabel}>{action.label}</Text>
              </PressableClean>
            ))}
          </Pressable>
        </Pressable>
      </Modal>
    </GlassPanel>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  wrapCompact: { padding: spacing.sm },
  coach: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: 'rgba(157,136,230,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.35)',
  },
  coachText: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: colors.foreground,
  },
  coachDismiss: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    color: colors.gold,
  },
  statusText: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    color: colors.mutedForeground,
    alignSelf: 'center',
  },
  primaryRow: {
    gap: spacing.sm,
  },
  moreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: spacing.sm,
  },
  moreLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.mutedForeground,
  },
  hintText: {
    fontFamily: fonts.sans,
    fontSize: 11,
    lineHeight: 16,
    color: colors.mutedForeground,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: 4,
  },
  metaTextWrap: { flex: 1, minWidth: 0 },
  metaLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 0.4,
    color: colors.mutedForeground,
  },
  metaValue: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.foreground,
    marginTop: 2,
  },
  metaValueCode: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 15,
    letterSpacing: 1.4,
    color: colors.goldSoft,
  },
  copyBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.xs,
  },
  sheetTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.foreground,
    marginBottom: spacing.sm,
  },
  sheetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  sheetRowLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    color: colors.foreground,
  },
}));
