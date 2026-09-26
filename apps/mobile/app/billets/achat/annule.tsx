import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { Badge } from '@/components/ux/Badge';
import { BraiseText } from '@/components/ux/BraiseText';
import { CtaButton } from '@/components/ux/CtaButton';
import { EmberHairline } from '@/components/ux/EmberHairline';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { spacing } from '@/constants/theme';

export default function TicketPurchaseCancelScreen() {
  const router = useRouter();
  const { eventId, title } = useLocalSearchParams<{ eventId?: string; title?: string }>();
  const id = eventId?.trim() ?? '';
  const parent = (
    id
      ? {
          pathname: '/(tabs)/explorer/etablissement/[eventId]',
          params: { eventId: id, ...(title ? { title: String(title) } : {}) },
        }
      : '/(tabs)/explorer'
  ) as Href;

  return (
    <MobileShell header={<ScreenHeader back={parent} eyebrow="Checkout" title="Paiement" />}>
      <View style={styles.wrap}>
        <SurfaceCard elevated hairline style={styles.card}>
          <Badge label="Annulé" tone="warning" />
          <BraiseText variant="h1">Paiement annulé</BraiseText>
          <EmberHairline />
          <BraiseText variant="body" muted>
            Aucun débit n'a été effectué. Vous pouvez réessayer à tout moment.
          </BraiseText>
        </SurfaceCard>
        <CtaButton
          label={id ? "Retour à l'établissement" : 'Retour à Explorer'}
          onPress={() => router.replace(parent as never)}
          variant="primary"
        />
      </View>
    </MobileShell>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: spacing.screenGutter,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  card: { gap: spacing.md },
});
