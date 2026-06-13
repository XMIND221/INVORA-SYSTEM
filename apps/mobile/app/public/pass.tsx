import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { PublicBackLink } from '@/components/public/PublicBackLink';
import { PublicCodeLookup } from '@/components/public/PublicCodeLookup';
import { GuestPassExperience } from '@/components/public/GuestPassExperience';
import { Screen } from '@/components/Screen';
import { ErrorState } from '@/components/states/ErrorState';
import { fetchDigitalPass } from '@/services/digital-pass.service';
import { trackPublicAction } from '@/services/public-analytics.service';
import { formatUserError } from '@/lib/user-error';
import type { DigitalPass } from '@/types/digital-pass';
import { spacing } from '@/constants/theme';

export default function PublicPassScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ code?: string }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pass, setPass] = useState<DigitalPass | null>(null);

  async function onLookup(code: string) {
    setError(null);
    setPass(null);
    if (!code) return;
    setBusy(true);
    void trackPublicAction('digital_pass');
    try {
      const result = await fetchDigitalPass(code);
      if (!result) {
        setError('Aucun pass trouvé. Vérifiez le code ou le QR reçu.');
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

  return (
    <Screen
      title="Mon accès"
      description="Code, référence ou QR — carte affichée immédiatement."
      scroll
    >
      <PublicBackLink />
      {!pass ? (
        <PublicCodeLookup
          placeholder="INV-84X29K ou BIL-92XKD"
          busy={busy}
          onSubmit={(code) => void onLookup(code)}
        />
      ) : null}
      {error ? <ErrorState message={error} onRetry={() => setError(null)} /> : null}
      {pass ? (
        <View style={styles.result}>
          <GuestPassExperience
            pass={pass}
          />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  result: { marginTop: spacing.md },
});
