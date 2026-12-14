import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraFieldLabel } from '@/components/ux/InvoraFieldLabel';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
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
  { id: 'download', label: 'Enregistrer l\'image', icon: 'download' },
  { id: 'email', label: 'Email', icon: 'mail', channel: 'email' },
  { id: 'instagram', label: 'Instagram', icon: 'logo-instagram', channel: 'instagram' },
  { id: 'native', label: 'Autre app…', icon: 'share', channel: 'native' },
];

type Props = {
  claimUrl: string;
  message: string;
  resolveImageUri: () => Promise<string>;
  shareTitle: string;
  onOpenPreview: () => void;
  claimUrlHint?: string | null;
};

function CopyField({ label, value, onOpen }: { label: string; value: string; onOpen?: () => void }) {
  async function copy() {
    if (!value.trim()) return;
    hapticLight();
    await Clipboard.setStringAsync(value);
    feedback.success(`${label} copié`);
  }

  return (
    <PressableClean
      style={styles.field}
      onPress={onOpen ?? (() => void copy())}
      pressedOpacity={0.9}
    >
      <View style={styles.fieldBody}>
        <InvoraFieldLabel>{label}</InvoraFieldLabel>
        <Text style={styles.fieldValue} numberOfLines={1}>
          {value || '—'}
        </Text>
      </View>
      <InvoraIcon name="copy-link" size={16} color={colors.mutedForeground} />
    </PressableClean>
  );
}

export function CommunicationPublicPanel({
  claimUrl,
  message,
  resolveImageUri,
  shareTitle,
  onOpenPreview,
  claimUrlHint,
}: Props) {
  useTheme();
  const [busy, setBusy] = useState<string | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);

  async function runShare(channel: MotherCardShareChannel = 'native') {
    hapticLight();
    setBusy(channel);
    try {
      if (channel === 'whatsapp') {
        const opened = await openWhatsAppWithMessage(message);
        if (!opened) throw new Error('WhatsApp ne s’ouvre pas.');
        return;
      }
      const imageUri = await resolveImageUri();
      await shareMotherCardInvitation({ imageUri, message, title: shareTitle, channel });
    } catch (e) {
      feedback.error(e instanceof Error ? e.message : 'Partage impossible');
    } finally {
      setBusy(null);
    }
  }

  async function copyAll() {
    hapticLight();
    const block = [message, '', `Lien : ${claimUrl}`].join('\n');
    await Clipboard.setStringAsync(block);
    feedback.success('Invitation copiée');
  }

  async function onMoreAction(action: ShareAction) {
    setMoreOpen(false);
    if (busy) return;
    if (action.id === 'download') {
      setBusy(action.id);
      try {
        const imageUri = await resolveImageUri();
        await downloadMotherCardImage(imageUri);
        feedback.success('Image prête à enregistrer');
      } catch (e) {
        feedback.error(e instanceof Error ? e.message : 'Téléchargement impossible');
      } finally {
        setBusy(null);
      }
      return;
    }
    await runShare(action.channel ?? 'native');
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.sectionTitle}>Partage public</Text>
      <Text style={styles.sectionHint}>
        Mother Card + lien sécurisé — vos invités récupèrent leur accès par téléphone et SMS.
      </Text>

      <View style={styles.panel}>
        <CopyField
          label="Lien sécurisé"
          value={claimUrl}
          onOpen={() => {
            hapticLight();
            void openInvitationClaimLink(claimUrl);
          }}
        />

        {claimUrlHint ? <Text style={styles.hint}>{claimUrlHint}</Text> : null}

        <View style={styles.actions}>
          <CtaButton
            label="Tester le lien"
            variant="secondary"
            onPress={() => {
              hapticLight();
              void openInvitationClaimLink(claimUrl);
            }}
            disabled={!!busy}
            style={styles.actionBtn}
          />
          <CtaButton
            label="WhatsApp"
            variant="whatsapp"
            onPress={() => void runShare('whatsapp')}
            loading={busy === 'whatsapp'}
            disabled={!!busy && busy !== 'whatsapp'}
            style={styles.actionBtn}
          />
          <CtaButton
            label="Copier tout"
            variant="secondary"
            onPress={() => void copyAll()}
            disabled={!!busy}
            style={styles.actionBtn}
          />
        </View>

        <PressableClean style={styles.moreRow} onPress={() => setMoreOpen(true)} pressedOpacity={0.88}>
          <InvoraIcon name="ellipsis" size={18} color={colors.mutedForeground} />
          <Text style={styles.moreLabel}>Plus d&apos;options</Text>
        </PressableClean>

        <PressableClean style={styles.previewRow} onPress={onOpenPreview} pressedOpacity={0.88}>
          <InvoraIcon name="eye" size={18} color={colors.foreground} />
          <Text style={styles.previewLabel}>Aperçu Mother Card</Text>
        </PressableClean>
      </View>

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
                {busy === action.id ? (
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
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.sm },
  sectionTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.foreground,
  },
  sectionHint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: colors.mutedForeground,
  },
  panel: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    padding: spacing.md,
    gap: spacing.sm,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 11,
    lineHeight: 16,
    color: colors.mutedForeground,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  fieldBody: { flex: 1, minWidth: 0 },
  fieldLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.1,
    color: colors.textPrimary,
    textAlign: 'left',
  },
  fieldValue: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.foreground,
    marginTop: 2,
  },
  actions: { flexDirection: 'row', gap: spacing.sm },
  actionBtn: { flex: 1 },
  moreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: spacing.xs,
  },
  moreLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.mutedForeground,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingTop: spacing.xs,
  },
  previewLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.foreground,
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
