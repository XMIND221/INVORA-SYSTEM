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
  /** Vrai : ne jamais encoder le QR figé du pass tant que le QR vivant n’est pas là. */
  blockStaticQr?: boolean;
  startFlipped?: boolean;
};

export function BuyerPassView({
  access,
  guest,
  venueEventIds,
  guestEstablishmentType,
  size = 'md',
  qrOverride,
  blockStaticQr = false,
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

  const doorQr = qrOverride?.trim() ?? '';
  const heldQr = doorQr || (blockStaticQr ? 'INVORA:PREVIEW:LIVE' : '');

  if (venueLive) {
    return (
      <VenueVisitorPass
        live={venueLive}
        size={size}
        qrOverride={heldQr || null}
        startFlipped={startFlipped}
      />
    );
  }

  if (invitation) {
    const live = heldQr ? { ...invitation.live, qrValue: heldQr } : invitation.live;
    return <OfficialAccessPass type={invitation.type} live={live} size={size} />;
  }

  return null;
}
