import { useRef } from 'react';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import {
  OfferCreateForm,
  type OfferCreateFormHandle,
} from '@/components/professional/OfferCreateForm';

export default function EvenementBilletsCreateScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const eventId = String(id ?? '');
  const formRef = useRef<OfferCreateFormHandle>(null);

  return (
    <MobileShell
      scroll={false}
      showTabs
      header={
        <ScreenHeader
          back={`/(tabs)/evenements/${eventId}/billets` as Href}
          onBackPress={() => formRef.current?.handleBack() === true}
          eyebrow="Billets"
          title="Créer un billet ou un pass"
        />
      }
    >
      <OfferCreateForm
        ref={formRef}
        eventId={eventId}
        onDone={() => router.replace(`/(tabs)/evenements/${eventId}/billets` as Href)}
      />
    </MobileShell>
  );
}
