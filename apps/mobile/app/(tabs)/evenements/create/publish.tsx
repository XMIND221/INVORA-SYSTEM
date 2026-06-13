import { useQuery } from '@tanstack/react-query';

import { useState } from 'react';

import { StyleSheet, Text, View } from 'react-native';

import { CreateStepHeader } from '@/components/create/CreateStepHeader';

import {

  MotherCardPublishReveal,

  type PublishSnapshot,

} from '@/components/create/MotherCardPublishReveal';

import { MotherCardVisual } from '@/components/create/MotherCardVisual';

import { Screen } from '@/components/Screen';

import { CtaButton } from '@/components/ux/CtaButton';

import { ErrorState } from '@/components/states/ErrorState';

import { LoadingState } from '@/components/states/LoadingState';

import { OfflineState } from '@/components/states/OfflineState';

import { useExperienceCreate } from '@/contexts/ExperienceCreateContext';

import { useCreateMotherCard } from '@/hooks/useCreateMotherCard';

import { participantTotals } from '@/lib/access-types';

import { formatFcfa } from '@/lib/format-fcfa';

import { clearCreateFlowTimer, readCreateFlowDurationMs, formatDurationMs } from '@/lib/create-timing';

import { isVendreUniverse } from '@/lib/business-universe';

import {

  fetchInviterExperienceQuote,

  fetchVendreExperienceQuote,

} from '@/services/experience-pricing.service';

import { colors, fonts, spacing } from '@/constants/theme';



export default function CreateMotherCardScreen() {

  const { draft, resetDraft } = useExperienceCreate();

  const create = useCreateMotherCard();

  const [reveal, setReveal] = useState<{ eventId: string; snapshot: PublishSnapshot; durationLabel?: string } | null>(null);



  const totals = participantTotals(draft.participantRoles);

  const isVendre = isVendreUniverse(draft.universe);

  const accessQty = Math.max(1, totals.guestTotal || parseInt(draft.accessCount, 10) || 1);

  const priceFcfa = parseInt(draft.ticketPriceFcfa.replace(/\s/g, ''), 10) || 0;

  const ticketQty = parseInt(draft.ticketQuantity, 10) || 0;



  const quoteQuery = useQuery({

    queryKey: ['mother-card-quote', isVendre ? 'vendre' : 'inviter', accessQty, priceFcfa, ticketQty],

    queryFn: () =>

      isVendre

        ? fetchVendreExperienceQuote(priceFcfa, ticketQty)

        : fetchInviterExperienceQuote(accessQty, 0),

    enabled: isVendre ? priceFcfa >= 100 && ticketQty > 0 : accessQty > 0,

  });



  const amountLabel = (() => {

    if (!quoteQuery.data) return undefined;

    if ('totalFcfa' in quoteQuery.data) return formatFcfa(quoteQuery.data.totalFcfa);

    if ('organizerNetFcfa' in quoteQuery.data) {

      return `${formatFcfa(quoteQuery.data.organizerNetFcfa)} / billet`;

    }

    return undefined;

  })();



  async function onCreate() {

    if (!draft.selectedVariant) return;

    const snapshot: PublishSnapshot = {

      title: draft.title,

      subtitle: draft.subtitle,

      coverUri: draft.coverUri,

      variant: draft.selectedVariant,

      subStyleId: draft.selectedSubStyleId || null,

      date: draft.date,

      time: draft.time,

      location: draft.location,

      locationAddress: draft.locationAddress,

      organizer: draft.organizer,

      universe: draft.universe ?? 'inviter',

    };

    try {
      const result = await create.mutateAsync(draft);
      const durationMs = await readCreateFlowDurationMs();
      await clearCreateFlowTimer();
      resetDraft();
      setReveal({
        eventId: result.eventId,
        snapshot,
        durationLabel: durationMs != null ? formatDurationMs(durationMs) : undefined,
      });

    } catch {

      /* ErrorState below */

    }

  }



  if (reveal) {

    return <MotherCardPublishReveal eventId={reveal.eventId} snapshot={reveal.snapshot} durationLabel={reveal.durationLabel} />;

  }



  return (

    <Screen scroll>

      <CreateStepHeader

        stepKey="publish"

        title="Publier"

        subtitle="Votre Mother Card active tout : Hub, supports, accès."

      />

      <MotherCardVisual draft={draft} amountLabel={amountLabel} />



      {quoteQuery.isLoading ? <LoadingState message="Estimation…" /> : null}

      {create.isPending ? <LoadingState message="Publication…" /> : null}



      {create.isError ? (

        isOfflineError(create.error) ? (

          <OfflineState onRetry={() => void onCreate()} />

        ) : (

          <ErrorState

            message={

              create.error instanceof Error ? create.error.message : 'Publication impossible'

            }

            onRetry={() => void onCreate()}

          />

        )

      ) : null}



      {!create.isPending ? (

        <View style={styles.ctaWrap}>

          <CtaButton

            label="Publier la Mother Card"

            onPress={() => void onCreate()}

            loading={create.isPending}

          />

          <Text style={styles.hint}>Hub · Wallet · Scanner · 13 supports — prêts à l'emploi</Text>

        </View>

      ) : null}

    </Screen>

  );

}



const styles = StyleSheet.create({

  ctaWrap: { gap: spacing.sm, marginTop: spacing.sm },

  hint: {

    fontFamily: fonts.sans,

    fontSize: 12,

    color: colors.mutedForeground,

    textAlign: 'center',

  },

});

