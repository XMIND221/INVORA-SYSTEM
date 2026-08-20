import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import * as Clipboard from 'expo-clipboard';


import { Alert, Linking, Share, StyleSheet, Text, View } from 'react-native';

import { PressableClean } from '@/components/PressableClean';

import { distributionShareMessage } from '@/lib/smart-distribution-engine';
import { buildEventPublicShareUrl } from '@/lib/public-links';

import type { DistributionChannel } from '@/types/event-os';

import type { ExperienceUniverse } from '@/types/experience-create';

import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';



type Props = {
  channels: DistributionChannel[];
  eventTitle: string;
  eventId: string;
  slug?: string;
  universe?: ExperienceUniverse;
  compact?: boolean;
};

/**
 * @deprecated Prefer `InviterDistributionShareActions` + `shareMotherCardInvitation`.
 * Legacy channel grid — WhatsApp uses native Share (no wa.me text-only).
 */
export function SmartDistributionPanel({
  channels,
  eventTitle,
  eventId,
  slug,
  universe = 'inviter',
  compact,
}: Props) {
  useTheme();
  const message = distributionShareMessage({ eventId, title: eventTitle, slug, universe });
  const publicUrl = buildEventPublicShareUrl(eventId, slug);
  const visible = compact ? channels.slice(0, 4) : channels;



  async function handleChannel(ch: DistributionChannel) {

    if (ch.action === 'copy' || ch.action === 'qr') {

      await Clipboard.setStringAsync(ch.action === 'qr' ? publicUrl : publicUrl);

      Alert.alert('Copié', ch.id === 'qr' ? 'Lien public copié' : 'Lien public copié');

      return;

    }

    if (ch.action === 'email') {

      const subject = encodeURIComponent(`Invitation — ${eventTitle}`);

      const body = encodeURIComponent(message);

      const mailto = `mailto:?subject=${subject}&body=${body}`;

      const canOpen = await Linking.canOpenURL(mailto);

      if (canOpen) {

        await Linking.openURL(mailto);

      } else {

        await Clipboard.setStringAsync(message);

        Alert.alert('Email', 'Message copié — collez dans votre client mail.');

      }

      return;

    }

    if (ch.id === 'whatsapp') {
      await Share.share({ message, title: eventTitle, url: publicUrl });
      return;
    }

    await Share.share({ message, title: eventTitle, url: publicUrl });

  }



  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Distribution</Text>
      {!compact ? (
        <Text style={styles.hint}>Partagez votre événement — chaque canal ouvre une action réelle.</Text>
      ) : null}
      <View style={styles.grid}>
        {visible.map((ch) => (

          <PressableClean key={ch.id} style={styles.chip} onPress={() => void handleChannel(ch)}>

            <InvoraIcon name={ch.icon} size={18} color={colors.foreground} />

            <Text style={styles.chipLabel}>{ch.label}</Text>

            <Text style={styles.chipSupport}>{ch.recommendedSupport}</Text>

          </PressableClean>

        ))}

      </View>

    </View>

  );

}



const styles = createThemedStyles(() => ({

  wrap: { marginBottom: spacing.md },

  title: { fontSize: 10, letterSpacing: 1.6, textTransform: 'uppercase', color: colors.mutedForeground, fontFamily: fonts.sansMedium },

  hint: { marginTop: 4, marginBottom: spacing.sm, fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },

  chip: { width: '47%', padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, alignItems: 'center', gap: 4 },

  chipLabel: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.foreground },

  chipSupport: { fontFamily: fonts.sans, fontSize: 9, color: colors.mutedForeground, textTransform: 'uppercase', letterSpacing: 0.8 },

}));


