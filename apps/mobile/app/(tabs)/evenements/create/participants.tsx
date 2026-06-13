import { useQuery } from '@tanstack/react-query';

import { useRouter } from 'expo-router';

import { useMemo, useState } from 'react';

import { StyleSheet, Text, TextInput, View } from 'react-native';

import { CreateStepHeader } from '@/components/create/CreateStepHeader';

import { ParticipantRoleCard } from '@/components/create/ParticipantRoleCard';

import { FadeInView } from '@/components/public/landing/FadeInView';

import { Screen } from '@/components/Screen';

import { CtaButton } from '@/components/ux/CtaButton';

import { QuoteSummaryCard } from '@/components/ux/QuoteSummaryCard';

import { useExperienceCreate } from '@/contexts/ExperienceCreateContext';

import { isVendreUniverse } from '@/lib/business-universe';

import { participantTotals } from '@/lib/access-types';

import { createStepRoute } from '@/lib/create-steps';

import { validateParticipantsStep } from '@/lib/experience-validation';

import { formatFcfa } from '@/lib/format-fcfa';

import { formatUniverseLabel } from '@/lib/format-event-status';

import {

  fetchInviterExperienceQuote,

  fetchVendreExperienceQuote,

} from '@/services/experience-pricing.service';

import { colors, fonts, radius, spacing } from '@/constants/theme';



export default function CreateParticipantsScreen() {

  const router = useRouter();

  const { draft, updateDraft } = useExperienceCreate();

  const [touched, setTouched] = useState(false);

  const errors = useMemo(() => validateParticipantsStep(draft), [draft]);

  const totals = participantTotals(draft.participantRoles);

  const isVendre = isVendreUniverse(draft.universe);



  const priceFcfa = parseInt(draft.ticketPriceFcfa.replace(/\s/g, ''), 10) || 0;

  const ticketQty = parseInt(draft.ticketQuantity, 10) || 0;



  const inviterQuote = useQuery({

    queryKey: ['create-inviter-quote', totals.guestTotal],

    queryFn: () => fetchInviterExperienceQuote(totals.guestTotal, 0),

    enabled: !isVendre && totals.guestTotal > 0,

  });



  const vendreQuote = useQuery({

    queryKey: ['create-vendre-quote', priceFcfa, ticketQty],

    queryFn: () => fetchVendreExperienceQuote(priceFcfa, ticketQty),

    enabled: isVendre && priceFcfa >= 100 && ticketQty > 0,

  });



  function updateRole(code: string, patch: { quantity?: number; enabled?: boolean }) {

    const roles = draft.participantRoles.map((r) => {

      if (r.code !== code) return r;

      const quantity = patch.quantity ?? r.quantity;

      return { ...r, quantity, enabled: quantity > 0 };

    });

    const t = participantTotals(roles);

    updateDraft({

      participantRoles: roles,

      accessCount: String(Math.max(1, t.guestTotal)),

      capacity: isVendre ? draft.ticketQuantity : String(t.total || draft.capacity),

    });

  }



  return (

    <Screen scroll keyboard>

      <CreateStepHeader

        stepKey="participants"

        title={isVendre ? 'Billetterie' : 'Qui participe ?'}

        subtitle={

          isVendre

            ? `${formatUniverseLabel('vendre')} — prix, stock et équipe terrain.`

            : 'Tapez sur un rôle — ajustez les quantités. INVORA calcule tout instantanément.'

        }

      />



      <FadeInView>

        {isVendre ? (

          <>

            <Text style={styles.section}>Billet principal</Text>

            <View style={styles.field}>

              <Text style={styles.fieldLabel}>Prix unitaire (FCFA)</Text>

              <TextInput

                style={styles.input}

                keyboardType="numeric"

                value={draft.ticketPriceFcfa}

                onChangeText={(ticketPriceFcfa) =>

                  updateDraft({ ticketPriceFcfa, universe: 'vendre' })

                }

              />

            </View>

            <View style={styles.field}>

              <Text style={styles.fieldLabel}>Quantité disponible</Text>

              <TextInput

                style={styles.input}

                keyboardType="numeric"

                value={draft.ticketQuantity}

                onChangeText={(ticketQuantity) =>

                  updateDraft({

                    ticketQuantity,

                    capacity: ticketQuantity,

                    universe: 'vendre',

                  })

                }

              />

            </View>



            {vendreQuote.data ? (

              <QuoteSummaryCard

                title="Estimation billetterie"

                rows={[

                  {

                    label: 'Prix public',

                    value: formatFcfa(priceFcfa),

                  },

                  {

                    label: 'Commission INVORA',

                    value: formatFcfa(vendreQuote.data.invoraCommissionFcfa),

                  },

                  {

                    label: 'Net organisateur / billet',

                    value: formatFcfa(vendreQuote.data.organizerNetFcfa),

                    highlight: true,

                  },

                ]}

              />

            ) : null}

          </>

        ) : (

          <>

            <Text style={styles.section}>Invités & partenaires</Text>

            <View style={styles.grid}>

              {draft.participantRoles

                .filter((r) => r.group === 'guest')

                .map((role) => (

                  <ParticipantRoleCard

                    key={role.code}

                    role={role}

                    onActivate={() => updateRole(role.code, { quantity: role.defaultQty })}

                    onIncrement={() => updateRole(role.code, { quantity: role.quantity + 1 })}

                    onDecrement={() => updateRole(role.code, { quantity: Math.max(0, role.quantity - 1) })}

                  />

                ))}

            </View>

          </>

        )}



        <Text style={styles.section}>Équipe</Text>

        <View style={styles.grid}>

          {draft.participantRoles

            .filter((r) => r.group === 'team')

            .map((role) => (

              <ParticipantRoleCard

                key={role.code}

                role={role}

                onActivate={() => updateRole(role.code, { quantity: role.defaultQty })}

                onIncrement={() => updateRole(role.code, { quantity: role.quantity + 1 })}

                onDecrement={() => updateRole(role.code, { quantity: Math.max(0, role.quantity - 1) })}

              />

            ))}

        </View>



        <View style={styles.summary}>

          {isVendre ? (

            <>

              <Text style={styles.summaryRow}>

                Billets · <Text style={styles.summaryVal}>{ticketQty}</Text>

              </Text>

              <Text style={styles.summaryRow}>

                Équipe · <Text style={styles.summaryVal}>{totals.teamTotal}</Text>

              </Text>

              <Text style={styles.summaryTotal}>

                Revenu potentiel · {formatFcfa(priceFcfa * ticketQty)}

              </Text>

            </>

          ) : (

            <>

              <Text style={styles.summaryRow}>

                Invités · <Text style={styles.summaryVal}>{totals.guestTotal}</Text>

              </Text>

              <Text style={styles.summaryRow}>

                Équipe · <Text style={styles.summaryVal}>{totals.teamTotal}</Text>

              </Text>

              <Text style={styles.summaryTotal}>Total · {totals.total} accès</Text>

            </>

          )}

        </View>



        {!isVendre && inviterQuote.data && 'totalFcfa' in inviterQuote.data ? (

          <QuoteSummaryCard

            title="Tarif accès INVORA"

            rows={[

              { label: 'Quantité', value: String(inviterQuote.data.quantity) },

              { label: 'Prix unitaire', value: formatFcfa(inviterQuote.data.unitPriceFcfa) },

              { label: 'Total', value: formatFcfa(inviterQuote.data.totalFcfa), highlight: true },

              ...(inviterQuote.data.nextTierHint

                ? [{ label: 'Prochain palier', value: inviterQuote.data.nextTierHint }]

                : []),

            ]}

          />

        ) : null}



        {touched && errors.length > 0 ? <Text style={styles.error}>{errors[0]}</Text> : null}



        <CtaButton

          label="Choisir le style"

          onPress={() => {

            setTouched(true);

            if (errors.length === 0) router.push(createStepRoute('variant'));

          }}

          style={{ marginTop: spacing.md }}

        />

      </FadeInView>

    </Screen>

  );

}



const styles = StyleSheet.create({

  section: {

    fontSize: 10,

    letterSpacing: 1.6,

    textTransform: 'uppercase',

    color: colors.mutedForeground,

    fontFamily: fonts.sansMedium,

    marginBottom: spacing.sm,

    marginTop: spacing.sm,

  },

  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },

  field: { marginBottom: spacing.sm },

  fieldLabel: {

    fontFamily: fonts.sansMedium,

    fontSize: 12,

    color: colors.mutedForeground,

    marginBottom: spacing.xs,

  },

  input: {

    backgroundColor: colors.card,

    borderWidth: 1,

    borderColor: colors.border,

    borderRadius: radius.md,

    padding: spacing.md,

    fontFamily: fonts.sans,

    fontSize: 16,

    color: colors.foreground,

  },

  summary: {

    backgroundColor: colors.card,

    borderRadius: 12,

    borderWidth: 1,

    borderColor: colors.border,

    padding: spacing.md,

    marginTop: spacing.sm,

    gap: 4,

  },

  summaryRow: { fontFamily: fonts.sans, fontSize: 13, color: colors.mutedForeground },

  summaryVal: { color: colors.foreground, fontFamily: fonts.sansSemiBold },

  summaryTotal: { marginTop: 4, fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.foreground },

  error: { color: colors.danger, fontFamily: fonts.sans, fontSize: 13, marginTop: spacing.sm },

});


