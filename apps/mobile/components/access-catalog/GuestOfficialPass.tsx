import { AccessPass, QR_SIZE } from '@/components/access-catalog/AccessPass';
import { AccessQR } from '@/components/access-catalog/AccessQR';
import { officialAccessFromLabel } from '@/lib/access-catalog/accessTheme';
import type { CatalogPassFields } from '@/lib/access-catalog/from-live';

type Props = {
  labelOrCode: string;
  fields: CatalogPassFields;
  width?: number;
};

/** Pass officiel v3 pour l’invité. Null si le type n’est pas au catalogue. */
export function GuestOfficialPass({ labelOrCode, fields, width = 320 }: Props) {
  const type = officialAccessFromLabel(labelOrCode);
  if (!type) return null;
  return (
    <AccessPass
      type={type}
      width={width}
      data={{
        eventTitle: fields.eventTitle,
        eventWhen: fields.eventWhen,
        holderName: fields.holderName,
        holderInitials: fields.holderInitials,
        serial: fields.serial,
        status: fields.status,
        qr: <AccessQR value={fields.qrValue} size={QR_SIZE} />,
      }}
    />
  );
}
