import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIon } from '@/components/invora/IconSymbol';
import {
  INVORA_CREDIT_PRICING,
  formatFcfa,
  pricePerCreditForQuantity,
  totalPriceForCredits,
} from '@/lib/invora-credits';
import { hapticLight, hapticSelection } from '@/lib/haptics';
import { fonts, radius, spacing } from '@/constants/theme';

type Mode = 'budget' | 'count';

/** Plus grand nombre d’accès dont le total (grille dégressive) tient dans le budget. */
function countForBudget(budget: number): number {
  if (budget < pricePerCreditForQuantity(1)) return 0;
  let lo = 1;
  let hi = 20000;
  let best = 0;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (totalPriceForCredits(mid) <= budget) {
      best = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return best;
}

/** Prochain palier de la grille (pour montrer l’économie possible). */
function nextTier(count: number) {
  return INVORA_CREDIT_PRICING.find((t) => t.minCredits > count) ?? null;
}

const digits = (t: string) => Number(t.replace(/\D/g, '')) || 0;
const pretty = (n: number) => (n > 0 ? n.toLocaleString('fr-FR') : '');

/**
 * Calculateur dans les deux sens, sur la grille officielle :
 * un budget → combien d’accès ; un nombre d’accès → quel prix.
 */
export function AccessPriceCalculator({ onApply }: { onApply?: (count: number) => void }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>('budget');
  const [text, setText] = useState('');
  const value = digits(text);

  const count = mode === 'budget' ? countForBudget(value) : Math.min(20000, value);
  const unit = count > 0 ? pricePerCreditForQuantity(count) : 0;
  const total = totalPriceForCredits(count);
  const left = mode === 'budget' && count > 0 ? value - total : 0;
  const tier = count > 0 ? nextTier(count) : null;

  return (
    <View style={st.box}>
      <PressableClean
        style={st.toggle}
        onPress={() => {
          hapticSelection();
          setOpen((o) => !o);
        }}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel="Calculateur de prix"
      >
        <InvoraIon name="calculator-outline" size={15} color="#CFC3FA" />
        <Text style={st.toggleTxt}>Calculateur de prix</Text>
        <InvoraIon name={open ? 'chevron-up' : 'chevron-down'} size={14} color="rgba(246,243,236,0.6)" />
      </PressableClean>

      {open ? (
        <View style={{ gap: 10 }}>
          <View style={st.seg}>
            {(
              [
                ['budget', 'J’ai un budget'],
                ['count', 'Je connais le nombre'],
              ] as const
            ).map(([id, label]) => {
              const on = mode === id;
              return (
                <PressableClean
                  key={id}
                  style={[st.segBtn, on && st.segBtnOn]}
                  onPress={() => {
                    hapticSelection();
                    setMode(id);
                    setText('');
                  }}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: on }}
                >
                  <Text style={[st.segTxt, on && st.segTxtOn]}>{label}</Text>
                </PressableClean>
              );
            })}
          </View>

          <View style={st.inputRow}>
            <TextInput
              value={pretty(value)}
              onChangeText={setText}
              keyboardType="number-pad"
              placeholder={mode === 'budget' ? 'Ex. 50 000' : 'Ex. 120'}
              placeholderTextColor="rgba(246,243,236,0.35)"
              style={st.input}
              accessibilityLabel={mode === 'budget' ? 'Budget en francs CFA' : 'Nombre d’accès'}
            />
            <Text style={st.suffix}>{mode === 'budget' ? 'FCFA' : 'accès'}</Text>
          </View>

          {value > 0 ? (
            count > 0 ? (
              <View style={st.result}>
                <View style={st.resultRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={st.resultBig}>
                      {mode === 'budget' ? `${count.toLocaleString('fr-FR')} accès` : formatFcfa(total)}
                    </Text>
                    <Text style={st.resultSub}>
                      {mode === 'budget'
                        ? `${formatFcfa(total)} · ${formatFcfa(unit)} l’accès${left > 0 ? ` · reste ${formatFcfa(left)}` : ''}`
                        : `${count.toLocaleString('fr-FR')} accès · ${formatFcfa(unit)} l’accès`}
                    </Text>
                  </View>
                  {onApply ? (
                    <PressableClean
                      style={st.apply}
                      onPress={() => {
                        hapticLight();
                        onApply(count);
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={`Mettre ${count} accès Invité`}
                    >
                      <Text style={st.applyTxt}>Appliquer</Text>
                    </PressableClean>
                  ) : null}
                </View>
                {tier ? (
                  <Text style={st.tier}>
                    Dès {tier.minCredits} accès : {formatFcfa(tier.pricePerCreditFcfa)} l’accès.
                  </Text>
                ) : null}
                {onApply ? <Text style={st.tier}>« Appliquer » met ce nombre sur l’accès Invité.</Text> : null}
              </View>
            ) : (
              <Text style={st.resultSub}>
                Ce montant ne couvre pas encore un accès : le premier coûte {formatFcfa(pricePerCreditForQuantity(1))}.
              </Text>
            )
          ) : (
            <Text style={st.resultSub}>
              {mode === 'budget'
                ? 'Écrivez votre budget : on calcule combien d’accès il paie.'
                : 'Écrivez un nombre d’accès : on calcule le prix.'}{' '}
              Plus vous prenez d’accès, moins chaque accès coûte.
            </Text>
          )}
        </View>
      ) : null}
    </View>
  );
}

const INK = '#F6F3EC';
const GOLD = '#CFC3FA';

const st = {
  box: { gap: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.08)' },
  toggle: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8 },
  toggleTxt: { flex: 1, fontFamily: fonts.sansSemiBold, fontSize: 13, color: 'rgba(246,243,236,0.85)' },
  seg: { flexDirection: 'row' as const, padding: 3, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.06)' },
  segBtn: { flex: 1, paddingVertical: 7, borderRadius: 999, alignItems: 'center' as const },
  segBtnOn: { backgroundColor: 'rgba(185,166,247,0.18)' },
  segTxt: { fontFamily: fonts.sansMedium, fontSize: 12.5, color: 'rgba(246,243,236,0.6)' },
  segTxtOn: { fontFamily: fonts.sansSemiBold, color: GOLD },
  inputRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    minHeight: 46,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'rgba(185,166,247,0.35)',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  input: { flex: 1, paddingVertical: 8, fontFamily: fonts.displaySemiBold, fontSize: 19, color: INK },
  suffix: { fontFamily: fonts.monoMedium, fontSize: 11, letterSpacing: 1, color: 'rgba(246,243,236,0.55)' },
  result: { gap: 6, padding: 12, borderRadius: radius.md, backgroundColor: 'rgba(185,166,247,0.08)' },
  resultRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 10 },
  resultBig: { fontFamily: fonts.displaySemiBold, fontSize: 20, color: INK },
  resultSub: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, color: 'rgba(246,243,236,0.65)' },
  apply: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, backgroundColor: GOLD },
  applyTxt: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: '#1A1408' },
  tier: { fontFamily: fonts.sans, fontSize: 11.5, color: 'rgba(246,243,236,0.55)' },
};
