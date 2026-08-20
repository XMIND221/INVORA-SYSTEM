import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { EmptyState } from '@/components/states/EmptyState';
import { CtaButton } from '@/components/ux/CtaButton';
import { colors, spacing } from '@/constants/theme';

function useEventId() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const eventId = String(id ?? '');
  const ev = (suffix: string) => `/(tabs)/evenements/${eventId}${suffix}` as Href;
  return { eventId, ev };
}

/** Legacy mock billets UI — real path uses VenueOffersWorkspace via app routes. */
export function BilletsScreen() {
  const { eventId, ev } = useEventId();
  const router = useRouter();
  return (
    <MobileShell header={<ScreenHeader back={ev('')} eyebrow="Hub" title="Billets" />}>
      <View style={styles.pad}>
        <EmptyState
          icon="ticket"
          title="Billets & offres"
          description="Gérez les types de billets depuis l’espace offres réel de l’événement."
          actionLabel="Ouvrir les billets"
          onAction={() => router.replace(`/(tabs)/evenements/${eventId}/billets` as Href)}
        />
      </View>
    </MobileShell>
  );
}

export function BilletsCreateScreen() {
  const { eventId, ev } = useEventId();
  const router = useRouter();
  return (
    <MobileShell header={<ScreenHeader back={ev('/billets')} eyebrow="Billets" title="Nouveau billet" />}>
      <View style={styles.pad}>
        <EmptyState
          title="Création réelle"
          description="Utilisez le formulaire d’offre branché au serveur."
          actionLabel="Créer une offre"
          onAction={() => router.replace(`/(tabs)/evenements/${eventId}/billets/create` as Href)}
        />
      </View>
    </MobileShell>
  );
}

export function BilletsDetailScreen() {
  const { eventId, ev } = useEventId();
  const router = useRouter();
  return (
    <MobileShell header={<ScreenHeader back={ev('/billets')} eyebrow="Billets" title="Offre" />}>
      <View style={styles.pad}>
        <EmptyState
          title="Détail offre"
          description="Les ventes fictives ont été retirées. Ouvrez la liste réelle des billets."
          actionLabel="Voir les billets"
          onAction={() => router.replace(`/(tabs)/evenements/${eventId}/billets` as Href)}
        />
      </View>
    </MobileShell>
  );
}

export function ParticipantsScreen() {
  const { ev } = useEventId();
  return (
    <MobileShell header={<ScreenHeader back={ev('/preparer')} eyebrow="Acheteurs" title="Participants" />}>
      <View style={styles.pad}>
        <EmptyState
          icon="people"
          title="Participants"
          description="Aucun listing fictif. Les acheteurs apparaissent dans Ventes / Wallet après des transactions réelles."
        />
      </View>
    </MobileShell>
  );
}

export function WalletEventScreen() {
  const { ev } = useEventId();
  const router = useRouter();
  return (
    <MobileShell header={<ScreenHeader back={ev('')} eyebrow="Hub" title="Revenus" />}>
      <View style={styles.pad}>
        <EmptyState
          icon="wallet"
          title="Revenus événement"
          description="Pas de chiffre inventé. Consultez Finance pour le solde serveur, ou Ventes de l’établissement pour le détail."
          actionLabel="Ouvrir Finance"
          onAction={() => router.push('/(tabs)/finance' as Href)}
        />
        <View style={styles.gap} />
        <CtaButton
          label="Transactions"
          variant="secondary"
          onPress={() => router.push('/(tabs)/finance/transactions' as Href)}
        />
      </View>
    </MobileShell>
  );
}

export function PartenairesScreen() {
  const { ev } = useEventId();
  return (
    <MobileShell header={<ScreenHeader back={ev('/preparer')} eyebrow="Programme" title="Partenaires" />}>
      <View style={styles.pad}>
        <EmptyState
          icon="people"
          title="Partenaires"
          description="Les partenaires fictifs ont été retirés. Branchez un partenaire réel depuis le parcours partenaire lorsqu’il est disponible."
        />
      </View>
    </MobileShell>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  gap: { height: spacing.sm },
});
