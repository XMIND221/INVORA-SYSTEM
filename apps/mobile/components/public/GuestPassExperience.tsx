import { useRouter } from 'expo-router';
import { useState } from 'react';

import { Share, StyleSheet, Text, View } from 'react-native';

import { DigitalPassCard } from '@/components/public/DigitalPassCard';

import { OptionalAccountPrompt } from '@/components/public/OptionalAccountPrompt';

import { CtaButton } from '@/components/ux/CtaButton';

import { logPassDownload } from '@/services/digital-pass.service';

import type { DigitalPass } from '@/types/digital-pass';

import { colors, fonts, spacing } from '@/constants/theme';



type Props = {

  pass: DigitalPass;

  redirectPath?: string;

  onContinueWithoutAccount?: () => void;

  pendingNotice?: string | null;

};



export function GuestPassExperience({

  pass,

  redirectPath = '/(tabs)/wallet',

  onContinueWithoutAccount,

  pendingNotice,

}: Props) {

  const router = useRouter();
  const [showCard, setShowCard] = useState(true);

  const handleContinueWithoutAccount =
    onContinueWithoutAccount ?? (() => router.replace('/public/passes' as never));



  const guestSummary = pass.guestSummary ?? {

    shouldPromptAccount: false,

    totalCount: 0,

    invitationCount: 0,

    ticketCount: 0,

  };



  async function onShare() {

    const message = [

      pass.event.title,

      formatDate(pass.event.startsAt),

      pass.event.location ?? '',

      `Réf: ${pass.reference}`,

    ]

      .filter(Boolean)

      .join('\n');



    void logPassDownload(pass.passId, 'share');

    await Share.share({ message, title: pass.event.title });

  }



  return (

    <View style={styles.wrap}>

      <Text style={styles.ready}>Votre accès est prêt</Text>

      <Text style={styles.sub}>

        {pass.event.title} · {pass.accessTypeLabel}

      </Text>



      {showCard ? <DigitalPassCard pass={pass} variant="full" /> : null}

      {pendingNotice ? <Text style={styles.pending}>{pendingNotice}</Text> : null}

      <View style={styles.actions}>

        <CtaButton

          label={showCard ? 'Masquer la carte' : 'Afficher ma carte'}

          onPress={() => setShowCard((v) => !v)}

        />

        <CtaButton label="Partager mon accès" variant="secondary" onPress={() => void onShare()} />
        <CtaButton
          label="Voir tous mes accès"
          variant="ghost"
          onPress={() => router.push('/public/passes' as never)}
        />
      </View>



      <OptionalAccountPrompt

        redirectPath={redirectPath}

        shouldPrompt={guestSummary.shouldPromptAccount}

        accessCount={guestSummary.totalCount}

        onContinueWithoutAccount={handleContinueWithoutAccount}

      />



      {guestSummary.totalCount > 0 ? (

        <Text style={styles.offlineHint}>

          Carte disponible hors ligne sur cet appareil ({guestSummary.totalCount} accès enregistrés).

        </Text>

      ) : null}

    </View>

  );

}



function formatDate(iso: string | null) {

  if (!iso) return '';

  return new Date(iso).toLocaleDateString('fr-FR', {

    day: 'numeric',

    month: 'short',

    hour: '2-digit',

    minute: '2-digit',

  });

}



const styles = StyleSheet.create({

  wrap: { marginTop: spacing.md },

  ready: {

    fontFamily: fonts.sansSemiBold,

    fontSize: 18,

    color: colors.foreground,

    textAlign: 'center',

  },

  sub: {

    marginTop: spacing.xs,

    marginBottom: spacing.md,

    fontFamily: fonts.sans,

    fontSize: 13,

    color: colors.mutedForeground,

    textAlign: 'center',

  },

  actions: { marginTop: spacing.md, gap: spacing.sm },
  pending: {
    marginTop: spacing.sm,
    textAlign: 'center',
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.warning,
    lineHeight: 20,
  },
  offlineHint: {

    marginTop: spacing.md,

    textAlign: 'center',

    fontFamily: fonts.sans,

    fontSize: 11,

    color: colors.mutedForeground,

    lineHeight: 16,

  },

});


