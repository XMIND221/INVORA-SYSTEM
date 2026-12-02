import { useMemo } from 'react';
import { OfficialAccessPass, type OfficialAccessPassSize } from '@/components/access-identity/OfficialAccessPass';
import { useGuestSeatLabel } from '@/components/seating-plan/GuestSeatPicker';
import {
  VenueVisitorPass,
  type VenueVisitorPassSize,
} from '@/components/venue-visitor-pass/VenueVisitorPass';
import {
  accessPassLiveFromDigitalPass,
  accessPassLiveFromWallet,
  accessPassTypeFromLabel,
} from '@/lib/access-identity/from-pass';
import {
  isVenueVisitorAccess,
  isVenueVisitorGuest,
  venueVisitorLiveFromGuest,
  venueVisitorLiveFromWallet,
} from '@/lib/venue-visitor-pass/from-wallet';
import type { DigitalPass } from '@/types/digital-pass';
import type { EstablishmentType } from '@/types/professional-application';
import type { WalletAccess } from '@/types/wallet';

type Size = OfficialAccessPassSize & VenueVisitorPassSize;

type Props = {
  access?: WalletAccess;
  guest?: DigitalPass;
  venueEventIds?: ReadonlySet<string>;
  guestEstablishmentType?: EstablishmentType | null;
  size?: Size;
  qrOverride?: string | null;
  startFlipped?: boolean;
};

export function BuyerPassView({
  access,
  guest,
  venueEventIds,
  guestEstablishmentType,
  size = 'md',
  qrOverride,
  startFlipped,
}: Props) {
  const venueLive = useMemo(() => {
    if (access && isVenueVisitorAccess(access)) return venueVisitorLiveFromWallet(access);
    if (guest && isVenueVisitorGuest(guest, venueEventIds ?? new Set())) {
      return venueVisitorLiveFromGuest(guest, guestEstablishmentType);
    }
    return null;
  }, [access, guest, guestEstablishmentType, venueEventIds]);

  const seatLabel = useGuestSeatLabel(
    access?.eventId ?? guest?.eventId,
    access?.accessType,
    access?.phone,
  );
  const invitation = useMemo(() => {
    if (venueLive) return null;
    if (access) {
      return {
        type: accessPassTypeFromLabel(access.accessTypeLabel || access.accessType || ''),
        live: { ...accessPassLiveFromWallet(access), seatLabel },
      };
    }
    if (guest) {
      return {
        type: accessPassTypeFromLabel(guest.accessTypeLabel || guest.passType),
        live: { ...accessPassLiveFromDigitalPass(guest), seatLabel },
      };
    }
    return null;
  }, [access, guest, seatLabel, venueLive]);

  if (venueLive) {
    return (
      <VenueVisitorPass
        live={venueLive}
        size={size}
        qrOverride={qrOverride}
        startFlipped={startFlipped}
      />
    );
  }

  if (invitation) {
    const live = qrOverride?.trim()
      ? { ...invitation.live, qrValue: qrOverride.trim() }
      : invitation.live;
    return <OfficialAccessPass type={invitation.type} live={live} size={size} />;
  }

  return null;
}
