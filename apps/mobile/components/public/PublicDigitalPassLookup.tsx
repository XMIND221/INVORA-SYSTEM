import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GuestPassExperience } from '@/components/public/GuestPassExperience';
import { PublicCodeLookup } from '@/components/public/PublicCodeLookup';
import { ProductErrorScreen } from '@/components/errors/ProductErrorScreen';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { productErrorFromPassLookup, type ProductErrorCode } from '@/lib/error-states';
import { fetchDigitalPass } from '@/services/digital-pass.service';
import type { DigitalPass } from '@/types/digital-pass';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  title: string;
  subtitle: string;
  backHref: string;
  sourceKind?: 'invitation' | 'ticket';
  initialCode?: string;
};

export function PublicDigitalPassLookup({
  title,
  subtitle,
  backHref,
  sourceKind,
  initialCode,
}: Props) {
  useTheme();
  const [busy, setBusy] = useState(false);
  const [pass, setPass] = useState<DigitalPass | null>(null);
  const [errorCode, setErrorCode] = useState<ProductErrorCode | null>(null);

  const lookup = async (raw: string) => {
    setBusy(true);
    setErrorCode(null);
    try {
      const result = await fetchDigitalPass(raw, { offlineFallback: false });
      if (!result) {
        setErrorCode(productErrorFromPassLookup('invalid_reference'));
        setPass(null);
        return;
      }
      if (sourceKind && result.sourceKind !== sourceKind) {
        setErrorCode('qr_invalid');
        setPass(null);
        return;
      }
      setPass(result);
    } catch (e) {
      setErrorCode(productErrorFromPassLookup(e instanceof Error ? e.message : 'pass_fetch_failed'));
      setPass(null);
    } finally {
      setBusy(false);
    }
  };

  if (errorCode) {
    return (
      <ProductErrorScreen
        code={errorCode}
        onAction={() => setErrorCode(null)}
        onSecondary={() => setErrorCode(null)}
        secondaryLabel="Retour"
      />
    );
  }

  if (pass) {
    return (
      <View style={{ flex: 1 }}>
        <GuestPassExperience pass={pass} redirectPath="/public/passes" />
      </View>
    );
  }

  return (
    <MobileShell header={<ScreenHeader back={backHref} title={title} />}>
      <View style={styles.pad}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.sub}>{subtitle}</Text>
        <PublicCodeLookup
          placeholder="Référence ou code"
          busy={busy}
          onSubmit={(code) => void lookup(code || initialCode || '')}
        />
      </View>
    </MobileShell>
  );
}

const styles = createThemedStyles(() => ({
  pad: { padding: spacing.lg, gap: spacing.md },
  title: { fontFamily: fonts.sansSemiBold, fontSize: 22, color: colors.foreground },
  sub: { fontFamily: fonts.sans, fontSize: 14, color: colors.mutedForeground, marginBottom: spacing.sm },
}));
