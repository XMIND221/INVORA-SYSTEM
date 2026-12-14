import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Share, Text, TextInput, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { LinearGradient } from 'expo-linear-gradient';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { CardBrandWatermark } from '@/components/ux/CardBrandWatermark';
import { ReferralApplyForm } from '@/components/referral/ReferralApplyForm';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { formatFcfa } from '@/lib/invora-credits';
import { formatReferralParrainageCode, referralParrainageShareMessage } from '@/lib/referral-code';
import { REFERRAL_TIER_LABEL } from '@/lib/referral';
import { feedback } from '@/lib/feedback';
import {
  getMyReferralApplication,
  getMyReferralDashboard,
  requestReferralWithdrawal,
} from '@/services/referral.service';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const MIN_WITHDRAWAL = 10_000;
const LAVANDE = '#B9A6F7';

const COMMISSION_STATUS: Record<string, { label: string; tone: 'ok' | 'wait' | 'off' }> = {
  pending: { label: 'En attente', tone: 'wait' },
  available: { label: 'Disponible', tone: 'ok' },
  blocked: { label: 'Bloquée', tone: 'off' },
  cancelled: { label: 'Annulée', tone: 'off' },
};

/** Les seuls chiffres affichés sont ceux du programme (lib/referral) : rien d'inventé. */
const PERKS: { value: string; label: string }[] = [
  { value: '5–10 %', label: 'de réduction pour vos clients' },
  { value: '12 mois', label: 'chaque client reste à vous' },
  { value: '0 FCFA', label: 'aucun abonnement' },
];

const HOW: { icon: InvoraIconName; title: string; text: string }[] = [
  { icon: 'document', title: 'Vous candidatez', text: 'Gratuitement, sans engagement.' },
  { icon: 'key', title: 'INVORA vous émet un code', text: 'Après vérification de votre activité.' },
  { icon: 'share-social', title: 'Vous le partagez', text: 'Vos clients achètent leurs crédits moins cher.' },
  { icon: 'cash', title: 'Vous êtes payé', text: 'Commission sur chaque achat, versée sur mobile money.' },
];

/** « Proposez INVORA à vos clients » — présentation, candidature en 3 étapes, puis espace partenaire. */
export function ReferralPartnerWorkspace() {
  useTheme();
  const [loading, setLoading] = useState(true);
  const [dash, setDash] = useState<Record<string, unknown> | null>(null);
  const [app, setApp] = useState<Record<string, unknown> | null>(null);
  const [applying, setApplying] = useState(false);
  const [amount, setAmount] = useState(String(MIN_WITHDRAWAL));
  const [withdrawing, setWithdrawing] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [d, a] = await Promise.all([getMyReferralDashboard(), getMyReferralApplication()]);
      setDash(d);
      setApp(a);
    } catch {
      setDash(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const partner = (dash?.partner ?? null) as Record<string, unknown> | null;
  const wallet = (dash?.wallet ?? null) as Record<string, unknown> | null;
  const stats = (dash?.stats ?? null) as Record<string, unknown> | null;
  const commissions = (dash?.commissions as Record<string, unknown>[] | undefined) ?? [];
  const application = (app?.application ?? null) as Record<string, unknown> | null;
  const status = application ? String(application.status ?? '') : '';

  if (loading && !partner) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  /* ── 1. Pas encore partenaire ─────────────────────────── */
  if (!partner && status !== 'pending' && status !== 'approved') {
    if (applying) {
      return (
        <View style={styles.wrap}>
          <ReferralApplyForm
            onCancel={() => setApplying(false)}
            onSubmitted={() => {
              setApplying(false);
              void refresh();
            }}
          />
        </View>
      );
    }
    return (
      <View style={styles.wrap}>
        <View style={styles.hero}>
          <CardBrandWatermark />
          <LinearGradient
            colors={['rgba(157,136,230,0.28)', 'rgba(157,136,230,0)']}
            start={{ x: 1, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={styles.heroGlow}
            pointerEvents="none"
          />
          <Text style={styles.heroKicker}>PROGRAMME PARTENAIRE</Text>
          <Text style={styles.heroTitle}>Recommandez INVORA.{'\n'}Gagnez à chaque achat.</Text>
          <Text style={styles.heroText}>
            Vos clients organisent des événements ? Donnez-leur votre code : ils paient moins cher, vous touchez une
            commission.
          </Text>

          {/* Aperçu du code, comme un ticket */}
          <View style={styles.pass}>
            <View style={styles.passLeft}>
              <Text style={styles.passLabel}>VOTRE FUTUR CODE</Text>
              <Text style={styles.passCode}>INV-PAR-••••-••••</Text>
            </View>
            <View style={styles.passCut} />
            <View style={styles.passRight}>
              <InvoraIcon name="key" size={18} color={LAVANDE} />
            </View>
          </View>
        </View>

        <View style={styles.perks}>
          {PERKS.map((p) => (
            <View key={p.value} style={styles.perk}>
              <Text style={styles.perkValue}>{p.value}</Text>
              <Text style={styles.perkLabel}>{p.label}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.groupTitle}>Comment ça marche</Text>
        <View style={styles.how}>
          {HOW.map((h, i) => (
            <View key={h.title} style={styles.howRow}>
              <View style={styles.howRail}>
                <View style={styles.howDot}>
                  <InvoraIcon name={h.icon} size={15} color={colors.accentText} />
                </View>
                {i < HOW.length - 1 ? <View style={styles.howLine} /> : null}
              </View>
              <View style={styles.howBody}>
                <Text style={styles.howTitle}>{h.title}</Text>
                <Text style={styles.howText}>{h.text}</Text>
              </View>
            </View>
          ))}
        </View>
        <Text style={styles.hint}>Plus vos clients achètent, plus votre commission augmente.</Text>

        <CtaButton
          label="Devenir partenaire"
          icon={<InvoraIcon name="arrow-forward" size={16} color={colors.textOnAccent} />}
          onPress={() => setApplying(true)}
          variant="braise"
          size="lg"
        />
      </View>
    );
  }

  /* ── 2. Candidature envoyée ───────────────────────────── */
  if (!partner) {
    const track: { title: string; state: 'done' | 'now' | 'next' }[] = [
      { title: 'Candidature envoyée', state: 'done' },
      { title: 'Vérification de votre activité', state: 'now' },
      { title: 'Réception de votre code officiel', state: 'next' },
    ];
    return (
      <View style={styles.wrap}>
        <View style={styles.hero}>
          <CardBrandWatermark />
          <Text style={styles.heroKicker}>CANDIDATURE EN COURS</Text>
          <Text style={styles.heroTitle}>Merci, nous vérifions votre activité.</Text>
          <Text style={styles.heroText}>Vous serez prévenu dès que votre code officiel est prêt.</Text>
          <View style={styles.track}>
            {track.map((t) => (
              <View key={t.title} style={styles.trackRow}>
                <View
                  style={[
                    styles.trackDot,
                    t.state === 'done' && styles.trackDotDone,
                    t.state === 'now' && styles.trackDotNow,
                  ]}
                >
                  {t.state === 'done' ? <InvoraIcon name="checkmark" size={12} color="#1A1530" /> : null}
                  {t.state === 'now' ? <InvoraIcon name="hourglass" size={11} color={LAVANDE} /> : null}
                </View>
                <Text style={[styles.trackText, t.state === 'next' && styles.trackTextNext]}>{t.title}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    );
  }

  /* ── 3. Partenaire actif ──────────────────────────────── */
  const code = formatReferralParrainageCode(String(partner.code ?? ''));
  const available = Number(wallet?.availableFcfa ?? 0);
  const toMin = Math.min(1, available / MIN_WITHDRAWAL);
  const canWithdraw = available >= MIN_WITHDRAWAL;

  function copyCode() {
    void Clipboard.setStringAsync(code).then(() => feedback.success('Code copié.'));
  }

  function shareCode() {
    void Share.share({ title: 'Code partenaire INVORA', message: referralParrainageShareMessage(code) });
  }

  async function withdraw() {
    const n = Number.parseInt(amount.replace(/\D/g, ''), 10);
    if (!Number.isFinite(n) || n < MIN_WITHDRAWAL) {
      Alert.alert('Retrait', `Le minimum est de ${formatFcfa(MIN_WITHDRAWAL)}.`);
      return;
    }
    if (n > available) {
      Alert.alert('Retrait', `Votre solde disponible est de ${formatFcfa(available)}.`);
      return;
    }
    setWithdrawing(true);
    try {
      await requestReferralWithdrawal(n);
      Alert.alert('Retrait demandé', 'INVORA vérifie puis paie le montant sur votre mobile money.');
      void refresh();
    } catch (e) {
      Alert.alert('Retrait', e instanceof Error ? e.message : 'Impossible pour le moment.');
    } finally {
      setWithdrawing(false);
    }
  }

  return (
    <View style={styles.wrap}>
      {/* Code officiel, présenté comme un pass */}
      <View style={styles.hero}>
        <CardBrandWatermark />
        <LinearGradient
          colors={['rgba(157,136,230,0.24)', 'rgba(157,136,230,0)']}
          start={{ x: 1, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.heroGlow}
          pointerEvents="none"
        />
        <View style={styles.heroTop}>
          <Text style={styles.heroKicker}>{REFERRAL_TIER_LABEL[String(partner.status_tier)] ?? 'Partenaire'}</Text>
          <Text style={styles.heroName} numberOfLines={1}>
            {String(partner.activity_name ?? '')}
          </Text>
        </View>
        <Text style={styles.passLabel}>VOTRE CODE PARTENAIRE</Text>
        <Text style={styles.code} selectable adjustsFontSizeToFit numberOfLines={1}>
          {code}
        </Text>
        <View style={styles.heroActions}>
          <PressableClean style={styles.heroBtn} onPress={copyCode} pressedOpacity={0.85} accessibilityRole="button">
            <InvoraIcon name="copy-link" size={15} color={colors.textOnInverse} />
            <Text style={styles.heroBtnText}>Copier</Text>
          </PressableClean>
          <PressableClean
            style={[styles.heroBtn, styles.heroBtnMain]}
            onPress={shareCode}
            pressedOpacity={0.85}
            accessibilityRole="button"
          >
            <InvoraIcon name="share-social" size={15} color="#1A1530" />
            <Text style={[styles.heroBtnText, styles.heroBtnTextMain]}>Partager</Text>
          </PressableClean>
        </View>
        <Text style={styles.heroHint}>Vos clients le saisissent en achetant leurs crédits : 5 à 10 % de réduction.</Text>
      </View>

      {/* Solde */}
      <View style={styles.balance}>
        <View style={styles.balanceHead}>
          <View>
            <Text style={styles.balanceLabel}>Disponible</Text>
            <Text style={styles.balanceValue}>{formatFcfa(available)}</Text>
          </View>
          <View style={styles.balanceIcon}>
            <InvoraIcon name="wallet" size={18} color={colors.accentText} />
          </View>
        </View>
        <View style={styles.meter}>
          <View style={[styles.meterFill, { width: `${Math.round(toMin * 100)}%` }]} />
        </View>
        <Text style={styles.hint}>
          {canWithdraw
            ? 'Vous pouvez retirer vos gains.'
            : `Encore ${formatFcfa(MIN_WITHDRAWAL - available)} avant le premier retrait (minimum ${formatFcfa(MIN_WITHDRAWAL)}).`}
        </Text>
        <View style={styles.miniRow}>
          <MiniStat label="En attente" value={formatFcfa(Number(wallet?.pendingFcfa ?? 0))} />
          <MiniStat label="Total gagné" value={formatFcfa(Number(wallet?.earnedFcfa ?? 0))} />
          <MiniStat label="Retiré" value={formatFcfa(Number(wallet?.withdrawnFcfa ?? 0))} />
        </View>
      </View>

      <View style={styles.statChips}>
        <StatChip icon="people" value={Number(stats?.clients ?? 0)} label="clients" />
        <StatChip icon="eye" value={Number(stats?.clicks ?? 0)} label="visites" />
        <StatChip icon="card" value={Number(stats?.purchases ?? 0)} label="achats" />
      </View>

      {/* Retrait */}
      <Text style={styles.groupTitle}>Retirer mes gains</Text>
      <View style={styles.withdrawRow}>
        <View style={styles.inputBox}>
          <TextInput
            value={amount}
            onChangeText={setAmount}
            keyboardType="number-pad"
            style={styles.input}
            accessibilityLabel="Montant du retrait en FCFA"
          />
          <Text style={styles.inputSuffix}>FCFA</Text>
        </View>
        <PressableClean
          style={[styles.withdrawBtn, (withdrawing || !canWithdraw) && styles.withdrawBtnOff]}
          onPress={() => void withdraw()}
          disabled={withdrawing}
          pressedOpacity={0.85}
          accessibilityRole="button"
        >
          <Text style={styles.withdrawText}>{withdrawing ? '…' : 'Retirer'}</Text>
        </PressableClean>
      </View>
      <Text style={styles.hint}>Payé sur votre mobile money après vérification.</Text>

      {/* Historique */}
      <Text style={styles.groupTitle}>Commissions</Text>
      {commissions.length === 0 ? (
        <View style={styles.empty}>
          <InvoraIcon name="sparkles" size={16} color={colors.textMuted} />
          <Text style={[styles.hint, { flex: 1 }]}>Partagez votre code : vos premières commissions apparaîtront ici.</Text>
        </View>
      ) : (
        <View style={styles.list}>
          {commissions.map((c, i) => {
            const st = COMMISSION_STATUS[String(c.status)] ?? { label: String(c.status), tone: 'off' as const };
            return (
              <View key={String(c.id)} style={[styles.row, i === commissions.length - 1 && styles.rowLast]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowTitle}>+{formatFcfa(Number(c.commission_fcfa))}</Text>
                  <Text style={styles.hint}>{Number(c.credits)} crédits achetés</Text>
                </View>
                <View
                  style={[
                    styles.chip,
                    st.tone === 'ok' ? styles.chipOk : st.tone === 'wait' ? styles.chipWait : styles.chipOff,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      st.tone === 'ok' ? styles.chipTextOk : st.tone === 'wait' ? styles.chipTextWait : styles.chipTextOff,
                    ]}
                  >
                    {st.label}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.mini}>
      <Text style={styles.miniLabel}>{label}</Text>
      <Text style={styles.miniValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
}

function StatChip({ icon, value, label }: { icon: InvoraIconName; value: number; label: string }) {
  return (
    <View style={styles.statChip}>
      <InvoraIcon name={icon} size={13} color={colors.textMuted} />
      <Text style={styles.statChipValue}>{value.toLocaleString('fr-FR')}</Text>
      <Text style={styles.statChipLabel}>{label}</Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: 14, paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: 120 },
  loading: { paddingVertical: 60, alignItems: 'center' },

  hero: {
    overflow: 'hidden',
    gap: 10,
    padding: 20,
    borderRadius: radius.xl,
    backgroundColor: colors.surfaceInverse,
  },
  heroGlow: { position: 'absolute', top: 0, right: 0, width: '80%', height: '80%' },
  heroKicker: { fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 2, color: LAVANDE },
  heroTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 24,
    lineHeight: 29,
    letterSpacing: -0.4,
    color: colors.textOnInverse,
  },
  heroText: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.textOnInverse, opacity: 0.74 },
  heroTop: { gap: 4 },
  heroName: { fontFamily: fonts.displaySemiBold, fontSize: 20, color: colors.textOnInverse },

  pass: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'stretch',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(185,166,247,0.35)',
    backgroundColor: 'rgba(255,255,255,0.05)',
    overflow: 'hidden',
  },
  passLeft: { flex: 1, paddingVertical: 12, paddingHorizontal: 14, gap: 4 },
  passLabel: { fontFamily: fonts.monoSemiBold, fontSize: 9, letterSpacing: 1.6, color: 'rgba(255,255,255,0.55)' },
  passCode: { fontFamily: fonts.monoSemiBold, fontSize: 17, letterSpacing: 1.4, color: colors.textOnInverse },
  passCut: { width: 0, borderLeftWidth: 1, borderStyle: 'dashed', borderColor: 'rgba(185,166,247,0.45)', marginVertical: 8 },
  passRight: { width: 56, alignItems: 'center', justifyContent: 'center' },

  perks: { flexDirection: 'row', gap: 8 },
  perk: {
    flex: 1,
    gap: 4,
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  perkValue: { fontFamily: fonts.displaySemiBold, fontSize: 19, color: colors.textPrimary },
  perkLabel: { fontFamily: fonts.sans, fontSize: 11, lineHeight: 15, color: colors.textSecondary },

  groupTitle: {
    marginTop: 4,
    fontFamily: fonts.monoSemiBold,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  how: { gap: 0 },
  howRow: { flexDirection: 'row', gap: 12 },
  howRail: { alignItems: 'center', width: 32 },
  howDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSubtle,
  },
  howLine: { flex: 1, width: 2, minHeight: 14, backgroundColor: colors.border, marginVertical: 3 },
  howBody: { flex: 1, paddingTop: 5, paddingBottom: 14, gap: 2 },
  howTitle: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary },
  howText: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textSecondary },

  track: { gap: 12, marginTop: 6 },
  trackRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  trackDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  trackDotDone: { backgroundColor: LAVANDE, borderColor: LAVANDE },
  trackDotNow: { borderColor: LAVANDE },
  trackText: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textOnInverse },
  trackTextNext: { opacity: 0.5 },

  code: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 24,
    letterSpacing: 1.6,
    color: colors.textOnInverse,
  },
  heroActions: { flexDirection: 'row', gap: 8, marginTop: 2 },
  heroBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  heroBtnMain: { backgroundColor: LAVANDE, borderColor: LAVANDE },
  heroBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textOnInverse },
  heroBtnTextMain: { color: '#1A1530' },
  heroHint: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, color: colors.textOnInverse, opacity: 0.6 },

  balance: {
    gap: 10,
    padding: 16,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  balanceHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  balanceLabel: { fontFamily: fonts.sans, fontSize: 12, color: colors.textMuted },
  balanceValue: { fontFamily: fonts.displaySemiBold, fontSize: 30, letterSpacing: -0.5, color: colors.textPrimary },
  balanceIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSubtle,
  },
  meter: { height: 6, borderRadius: 3, backgroundColor: colors.border, overflow: 'hidden' },
  meterFill: { height: '100%', borderRadius: 3, backgroundColor: colors.accent },
  miniRow: { flexDirection: 'row', gap: 8, marginTop: 2 },
  mini: { flex: 1, gap: 2 },
  miniLabel: { fontFamily: fonts.sans, fontSize: 11, color: colors.textMuted },
  miniValue: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },

  statChips: { flexDirection: 'row', gap: 8 },
  statChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  statChipValue: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },
  statChipLabel: { fontFamily: fonts.sans, fontSize: 12, color: colors.textMuted },

  withdrawRow: { flexDirection: 'row', gap: 8 },
  inputBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  input: { flex: 1, fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.textPrimary },
  inputSuffix: { fontFamily: fonts.sans, fontSize: 12, color: colors.textMuted },
  withdrawBtn: {
    height: 48,
    paddingHorizontal: 20,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  withdrawBtnOff: { opacity: 0.45 },
  withdrawText: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textOnAccent },

  hint: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, color: colors.textMuted },
  empty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
  },
  list: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowLast: { borderBottomWidth: 0 },
  rowTitle: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
  chip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  chipOk: { backgroundColor: 'rgba(34,160,90,0.12)' },
  chipWait: { backgroundColor: colors.accentSubtle },
  chipOff: { backgroundColor: colors.border },
  chipText: { fontFamily: fonts.sansSemiBold, fontSize: 11 },
  chipTextOk: { color: colors.success },
  chipTextWait: { color: colors.accentText },
  chipTextOff: { color: colors.textMuted },
}));
