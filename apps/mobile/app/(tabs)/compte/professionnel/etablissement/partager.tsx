import { useRef } from 'react';
import type { Href } from 'expo-router';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { LeaveVenueSpacesButton } from '@/components/professional/LeaveVenueSpacesButton';
import {
  VenueSocialAtelierWorkspace,
  type VenueSocialAtelierHandle,
} from '@/components/professional/VenueSocialAtelierWorkspace';

const ETABLISSEMENT: Href = '/(tabs)/compte/professionnel/etablissement';

export default function ProfessionnelPartagerScreen() {
  const atelierRef = useRef<VenueSocialAtelierHandle>(null);

  return (
    <MobileShell
      scroll={false}
      showTabs
      header={
        <ScreenHeader
          back={ETABLISSEMENT}
          onBackPress={() => atelierRef.current?.handleBack() === true}
          eyebrow="Établissement"
          title="Cartes sociales"
          right={<LeaveVenueSpacesButton />}
        />
      }
    >
      <VenueSocialAtelierWorkspace ref={atelierRef} />
    </MobileShell>
  );
}
