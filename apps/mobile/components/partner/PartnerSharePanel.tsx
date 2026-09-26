import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Alert, Share, StyleSheet, Text, View } from 'react-native';
import { InvoraSealQr } from '@/components/invora/InvoraSealQr';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { env } from '@/lib/env';
import {
  buildPartnerCodeLink,
} from '@/lib/partner-engine';
import {
  recordPartnerShareClick,
  type PartnerCampaign,
} from '@/services/partner.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  partnerCode: string;
  campaigns?: PartnerCampaign[];
  clicks?: number;
  conversions?: number;
};

export function PartnerSharePanel({ partnerCode, campaigns = [], clicks = 0, conversions = 0 }: Props) {
  useTheme();
  const [selectedEventId, setSelectedEventId] = useState(campaigns[0]?.eventId ?? '');
  const activeCampaign = campaigns.find((c) => c.eventId === selectedEventId) ?? campaigns[0];
  const shareLink = activeCampaign?.sharePath
    ? `${env.appUrl.replace(/\/$/, '')}${activeCampaign.sharePath}`
    : buildPartnerCodeLink(partnerCode);

  async function copyText(value: string, label: string) {
    await Clipboard.setStringAsync(value);
    Alert.alert('Copié', `${label} copié dans le presse-papiers.`);
  }

  async function shareLinkAction() {
    if (activeCampaign) {
      try {
        await recordPartnerShareClick(partnerCode, activeCampaign.eventId);
      } catch {
        /* tracking best-effort */
      }
    }
    await Share.share({
      message: `Rejoins cette expérience via mon lien partenaire INVORA :\n${shareLink}`,
      url: shareLink,
      title: activeCampaign?.eventTitle ?? 'INVORA Partenaire',
    });
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.section}>Promouvoir</Text>
      <View style={styles.codeCard}>
        <Text style={styles.codeLabel}>Code partenaire</Text>
        <PressableClean onPress={() => void copyText(partnerCode, 'Code partenaire')}>
          <Text style={styles.codeValue}>{partnerCode}</Text>
        </PressableClean>
        <Text style={styles.meta}>
          {clicks} clics · {conversions} conversions
        </Text>
      </View>

      {campaigns.length > 1 ? (
        <View style={styles.campaigns}>
          {campaigns.slice(0, 6).map((c) => (
            <PressableClean
              key={c.id}
              style={[styles.chip, selectedEventId === c.eventId && styles.chipActive]}
              onPress={() => setSelectedEventId(c.eventId)}
            >
              <Text style={[styles.chipText, selectedEventId === c.eventId && styles.chipTextActive]}>
                {c.eventTitle}
              </Text>
            </PressableClean>
          ))}
        </View>
      ) : activeCampaign ? (
        <Text style={styles.campaignTitle}>{activeCampaign.eventTitle}</Text>
      ) : null}

      <View style={styles.qrWrap}>
        <InvoraSealQr value={shareLink} size={140} variant="pass" label={false} />
        <Text style={styles.qrHint}>QR lien traçable</Text>
      </View>

      <View style={styles.actions}>
        <CtaButton label="Copier le lien" onPress={() => void copyText(shareLink, 'Lien')} />
        <CtaButton label="Partager" variant="secondary" onPress={() => void shareLinkAction()} />
        <CtaButton
          label="Copier mon code"
          variant="ghost"
          onPress={() => void copyText(partnerCode, 'Code partenaire')}
        />
      </View>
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
  },
  section: {
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.sm,
  },
  codeCard: { marginBottom: spacing.md },
  codeLabel: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  codeValue: {
    marginTop: spacing.xs,
    fontFamily: fonts.serif,
    fontSize: 28,
    color: colors.foreground,
  },
  meta: { marginTop: 4, fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  campaigns: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginBottom: spacing.sm },
  chip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.foreground, borderColor: colors.foreground },
  chipText: { fontFamily: fonts.sansMedium, fontSize: 11, color: colors.foreground },
  chipTextActive: { color: colors.background },
  campaignTitle: {
    marginBottom: spacing.sm,
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.foreground,
  },
  qrWrap: { alignItems: 'center', marginVertical: spacing.md },
  qrHint: { marginTop: spacing.xs, fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
  actions: { gap: spacing.sm },
}));
