import { useCallback, useEffect, useState } from 'react';
import { Alert, Share, Text, TextInput, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { CtaButton } from '@/components/ux/CtaButton';
import { formatFcfa } from '@/lib/invora-credits';
import { formatReferralParrainageCode, referralParrainageShareMessage } from '@/lib/referral-code';
import { REFERRAL_TIER_LABEL } from '@/lib/referral';
import { feedback } from '@/lib/feedback';
import {
  getMyReferralApplication,
  getMyReferralDashboard,
  requestReferralWithdrawal,
} from '@/services/referral.service';
import { ReferralApplyForm } from '@/components/referral/ReferralApplyForm';
import { colors, fonts, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function ReferralPartnerWorkspace() {
  useTheme();
  const [loading, setLoading] = useState(true);
  const [dash, setDash] = useState<Record<string, unknown> | null>(null);
  const [app, setApp] = useState<Record<string, unknown> | null>(null);
  const [amount, setAmount] = useState('10000');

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

  if (!loading && !partner && status !== 'pending' && status !== 'approved') {
    return <ReferralApplyForm onSubmitted={() => void refresh()} />;
  }

  if (!partner && status === 'pending') {
    return (
      <View style={styles.wrap}>
        <Text style={styles.kicker}>Candidature</Text>
        <Text style={styles.title}>Dossier en vérification</Text>
        <Text style={styles.meta}>INVORA valide votre activité avant d’émettre votre code Parrainage officiel. Inscription 0 F.</Text>
      </View>
    );
  }

  if (!partner) {
    return (
      <View style={styles.wrap}>
        <Text style={styles.title}>{loading ? 'Chargement…' : 'Espace partenaire'}</Text>
      </View>
    );
  }

  const code = formatReferralParrainageCode(String(partner.code ?? ''));

  async function withdraw() {
    const n = Number.parseInt(amount, 10);
    try {
      await requestReferralWithdrawal(n);
      Alert.alert('Retrait demandé', 'INVORA vérifie puis paie le solde disponible.');
      void refresh();
    } catch (e) {
      Alert.alert('Retrait', e instanceof Error ? e.message : 'Impossible');
    }
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.kicker}>{REFERRAL_TIER_LABEL[String(partner.status_tier)] ?? 'Partenaire'}</Text>
      <Text style={styles.title}>{String(partner.activity_name ?? '')}</Text>
      <View style={styles.seal}>
        <Text style={styles.sealKicker}>Code Parrainage officiel</Text>
        <Text style={styles.sealCode} selectable>
          {code}
        </Text>
        <Text style={styles.sealMeta}>INVORA · unique · émis après validation</Text>
      </View>
      <Text style={styles.meta}>
        Transmettez uniquement ce serial. Vos clients le saisissent à l’achat de crédits INVORA
        (réduction 5–10 %).
      </Text>
      <CtaButton
        label="Copier le code Parrainage"
        onPress={() => {
          void Clipboard.setStringAsync(code).then(() => {
            feedback.success('Code Parrainage copié.');
            Alert.alert('Code Parrainage', code);
          });
        }}
      />
      <CtaButton
        variant="secondary"
        label="Partager le code Parrainage"
        onPress={() =>
          void Share.share({
            title: 'Code Parrainage INVORA',
            message: referralParrainageShareMessage(code),
          })
        }
      />

      <View style={styles.grid}>
        <Stat label="Disponible" value={formatFcfa(Number(wallet?.availableFcfa ?? 0))} />
        <Stat label="En attente" value={formatFcfa(Number(wallet?.pendingFcfa ?? 0))} />
        <Stat label="Total gagné" value={formatFcfa(Number(wallet?.earnedFcfa ?? 0))} />
        <Stat label="Retiré" value={formatFcfa(Number(wallet?.withdrawnFcfa ?? 0))} />
      </View>
      <Text style={styles.meta}>
        {Number(stats?.clients ?? 0)} clients · {Number(stats?.clicks ?? 0)} clics ·{' '}
        {Number(stats?.purchases ?? 0)} commandes
      </Text>

      <Text style={styles.label}>Retrait (min. 10 000 F)</Text>
      <TextInput
        value={amount}
        onChangeText={setAmount}
        keyboardType="number-pad"
        style={styles.input}
      />
      <CtaButton label="Demander un retrait" onPress={() => void withdraw()} />

      <Text style={styles.label}>Historique</Text>
      {commissions.length === 0 ? (
        <Text style={styles.meta}>Aucune commission pour l’instant.</Text>
      ) : (
        commissions.map((c) => (
          <View key={String(c.id)} style={styles.row}>
            <Text style={styles.rowTitle}>+{formatFcfa(Number(c.commission_fcfa))}</Text>
            <Text style={styles.meta}>
              {String(c.status)} · {Number(c.credits)} crédits
            </Text>
          </View>
        ))
      )}
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.meta}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.md, paddingBottom: spacing.xl },
  kicker: {
    fontFamily: fonts.mono,
    fontSize: 12,
    letterSpacing: 1.6,
    color: colors.gold,
    textTransform: 'uppercase',
  },
  title: { fontFamily: fonts.display, fontSize: 28, color: colors.textPrimary },
  seal: {
    borderWidth: 1,
    borderColor: colors.gold,
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 16,
    backgroundColor: colors.surface,
    gap: 8,
  },
  sealKicker: {
    fontFamily: fonts.mono,
    fontSize: 11,
    letterSpacing: 1.8,
    color: colors.gold,
    textTransform: 'uppercase',
  },
  sealCode: {
    fontFamily: fonts.display,
    fontSize: 26,
    letterSpacing: 1.4,
    color: colors.textPrimary,
  },
  sealMeta: { fontFamily: fonts.ui, fontSize: 12, color: colors.textSecondary },
  meta: { fontFamily: fonts.ui, fontSize: 13, color: colors.textSecondary },
  label: { fontFamily: fonts.uiSemiBold, fontSize: 13, color: colors.textSecondary, marginTop: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  stat: {
    width: '47%',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 12,
    backgroundColor: colors.surface,
  },
  statValue: { fontFamily: fonts.displaySemiBold, fontSize: 18, color: colors.textPrimary, marginTop: 4 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 12,
    color: colors.textPrimary,
    fontFamily: fonts.ui,
  },
  row: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: 10,
  },
  rowTitle: { fontFamily: fonts.uiSemiBold, fontSize: 15, color: colors.textPrimary },
}));
