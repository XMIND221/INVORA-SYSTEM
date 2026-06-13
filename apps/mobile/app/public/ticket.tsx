import { Linking } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { PublicBackLink } from '@/components/public/PublicBackLink';
import { PublicCodeLookup } from '@/components/public/PublicCodeLookup';
import { GuestPassExperience } from '@/components/public/GuestPassExperience';
import { Screen } from '@/components/Screen';
import { CtaButton } from '@/components/ux/CtaButton';
import { ErrorState } from '@/components/states/ErrorState';
import { env } from '@/lib/env';
import { fetchDigitalPass } from '@/services/digital-pass.service';
import { trackPublicAction } from '@/services/public-analytics.service';
import { formatUserError } from '@/lib/user-error';
import type { DigitalPass } from '@/types/digital-pass';
import { spacing } from '@/constants/theme';

export default function PublicTicketScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ code?: string }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pass, setPass] = useState<DigitalPass | null>(null);
  const [lastCode, setLastCode] = useState('');

  async function onLookup(code: string) {
    setError(null);
    setPass(null);
    if (!code) return;
    setLastCode(code);
    setBusy(true);
    void trackPublicAction('ticket');
    try {
      const result = await fetchDigitalPass(code);
      if (!result || result.sourceKind !== 'ticket') {
        setError('Billet introuvable. Vérifiez la référence ou le QR.');
        return;
      }
      setPass(result);
    } catch (e) {
      setError(formatUserError(e, 'generic'));
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    const code = typeof params.code === 'string' ? params.code : '';
    if (code) void onLookup(code);
  }, [params.code]);

  const isPending = pass?.status === 'pending';
  const purchaseUrl = pass?.eventId
    ? `${env.appUrl.replace(/\/$/, '')}/e/${pass.eventId}`
    : env.appUrl;

  return (
    <Screen title="Billet" description="Référence ou QR de votre billet." scroll>
      <PublicBackLink />
      {!pass ? (
        <PublicCodeLookup
          placeholder="Référence billet (ex. BIL-92XKD)"
          busy={busy}
          onSubmit={(code) => void onLookup(code)}
        />
      ) : null}
      {error && !pass ? <ErrorState message={error} onRetry={() => setError(null)} /> : null}
      {pass ? (
        <View style={styles.result}>
          <GuestPassExperience
            pass={pass}
            pendingNotice={
              isPending
                ? 'Paiement en attente — finalisez l\'achat pour activer votre entrée.'
                : null
            }
          />
          {isPending ? (
            <View style={styles.pendingActions}>
              <CtaButton
                label="Finaliser le paiement"
                onPress={() => void Linking.openURL(purchaseUrl)}
              />
              <CtaButton
                label="Actualiser le statut"
                variant="secondary"
                onPress={() => void onLookup(lastCode || pass.reference)}
                disabled={busy}
              />
            </View>
          ) : null}
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  result: { marginTop: spacing.md },
  pendingActions: { marginTop: spacing.md, gap: spacing.sm },
});
