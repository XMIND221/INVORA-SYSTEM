import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { TicketCatalogHero } from '@/components/ticket-hub/TicketCatalogHero';
import { TicketHubAlerts } from '@/components/ticket-hub/TicketHubAlerts';
import { TicketStarterPack } from '@/components/ticket-hub/TicketStarterPack';
import { TicketTypeList } from '@/components/ticket-hub/TicketTypeList';
import { TicketTypesInlinePanel } from '@/components/ticket-hub/TicketTypesInlinePanel';
import { HubToggleAction } from '@/components/ux/HubToggleAction';
import { buildTicketHubAlerts } from '@/lib/ticket-hub-alerts';
import { buildVendreMission } from '@/lib/vendre-module-intelligence';
import {
  formatTicketTypeError,
  publishEventTicketing,
} from '@/services/ticket-types.service';
import type { HubBilletsData } from '@/types/hub-operations';

const ACCENT = '#3B82F6';

type Props = {
  eventId: string;
  data: HubBilletsData;
  eventPublished: boolean;
  eventOnSale: boolean;
  onRefresh: () => void;
  onOpenCreate: () => void;
  onOpenType: (typeId: string) => void;
};

export function VendreSmartHub({
  eventId,
  data,
  eventPublished,
  eventOnSale,
  onRefresh,
  onOpenCreate,
  onOpenType,
}: Props) {
  const router = useRouter();
  const [showEditor, setShowEditor] = useState(false);

  const mission = useMemo(
    () => buildVendreMission({ data, eventPublished, eventOnSale }),
    [data, eventPublished, eventOnSale],
  );

  const alerts = useMemo(
    () => buildTicketHubAlerts({ data, eventPublished }),
    [data, eventPublished],
  );

  const phase = mission.phase;
  const compactHero = phase === 'track' && data.totalSold > 0;
  const editorOpen = phase === 'configure' || phase === 'price_stock' || showEditor;
  const existingCodes = data.types.map((t) => t.code);

  async function handlePublish() {
    try {
      await publishEventTicketing(eventId);
      onRefresh();
      Alert.alert('Billetterie publiée', 'Partagez le lien public via Distribution.');
    } catch (e) {
      Alert.alert('Publication impossible', formatTicketTypeError(e));
    }
  }

  function onPrimaryAction() {
    switch (phase) {
      case 'configure':
        setShowEditor(true);
        break;
      case 'price_stock':
        setShowEditor(true);
        break;
      case 'publish':
        void handlePublish();
        break;
      case 'track':
        if (data.totalSold > 0) {
          router.push(`/(tabs)/evenements/${eventId}/statistiques` as never);
        } else {
          router.push(`/(tabs)/evenements/${eventId}/pass-digitaux` as never);
        }
        break;
    }
  }

  function secondaryLink() {
    if (phase === 'publish' || (phase === 'track' && data.totalSold === 0)) {
      router.push(`/(tabs)/evenements/${eventId}/pass-digitaux` as never);
    } else if (phase === 'track' && data.totalSold > 0) {
      router.push(`/(tabs)/evenements/${eventId}/wallet` as never);
    }
  }

  const secondaryLabel =
    phase === 'track' && data.totalSold > 0
      ? 'Revenus → voir les encaissements'
      : phase === 'publish' || (phase === 'track' && data.totalSold === 0)
        ? 'Distribution → partager le lien public'
        : undefined;

  return (
    <>
      <TicketCatalogHero
        data={data}
        mission={mission}
        compactMission={compactHero}
        onPrimaryAction={onPrimaryAction}
        onSecondaryLink={secondaryLabel ? secondaryLink : undefined}
        secondaryLinkLabel={secondaryLabel}
      />

      <TicketHubAlerts alerts={alerts} />

      {phase === 'configure' || data.types.length < 3 ? (
        <TicketStarterPack
          eventId={eventId}
          existingCodes={existingCodes}
          onCreated={onRefresh}
        />
      ) : null}

      {phase !== 'configure' ? (
        <HubToggleAction
          label="Modifier les types & stock"
          summary={mission.typesSummary}
          expanded={showEditor}
          onPress={() => setShowEditor((v) => !v)}
          icon="ticket-outline"
          accent={ACCENT}
        />
      ) : null}

      {editorOpen ? (
        <TicketTypesInlinePanel
          eventId={eventId}
          sortOrderBase={data.types.length}
          onCreated={onRefresh}
        />
      ) : null}

      <View style={styles.listWrap}>
        <TicketTypeList
          data={data}
          eventId={eventId}
          onCreate={onOpenCreate}
          onOpenType={onOpenType}
          onChanged={onRefresh}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  listWrap: { marginTop: 4 },
});
