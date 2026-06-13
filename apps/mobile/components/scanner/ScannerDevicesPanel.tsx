import { useCallback, useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import {
  listScannerDevices,
  revokeScannerDevice,
} from '@/services/event-scanner-share.service';
import type { ScannerDeviceRow } from '@/types/event-scanner';
import { colors, fonts, spacing } from '@/constants/theme';

type Props = {
  eventId: string;
};

export function ScannerDevicesPanel({ eventId }: Props) {
  const [devices, setDevices] = useState<ScannerDeviceRow[]>([]);

  const load = useCallback(async () => {
    try {
      const rows = await listScannerDevices(eventId);
      setDevices(rows.filter((d) => d.isActive));
    } catch {
      setDevices([]);
    }
  }, [eventId]);

  useEffect(() => {
    void load();
  }, [load]);

  async function onRevoke(device: ScannerDeviceRow) {
    Alert.alert('Déconnecter', `Révoquer ${device.deviceLabel} ?`, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Déconnecter',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            await revokeScannerDevice(device.sessionId, device.sessionKind);
            await load();
          })();
        },
      },
    ]);
  }

  if (devices.length === 0) {
    return (
      <Text style={styles.empty}>Aucun appareil scanner connecté pour le moment.</Text>
    );
  }

  return (
    <View style={styles.wrap}>
      {devices.map((d) => (
        <View key={d.sessionId} style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{d.deviceLabel}</Text>
            <Text style={styles.meta}>
              {d.gateCode} · {d.scanLevel}
              {d.appVersion ? ` · v${d.appVersion}` : ''}
            </Text>
            <Text style={styles.meta}>
              Dernière activité{' '}
              {d.lastScanAt
                ? new Date(d.lastScanAt).toLocaleTimeString('fr-FR')
                : new Date(d.startedAt).toLocaleTimeString('fr-FR')}
            </Text>
          </View>
          <Text style={styles.revoke} onPress={() => void onRevoke(d)}>
            Révoquer
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  empty: { fontFamily: fonts.sans, fontSize: 13, color: colors.mutedForeground },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  name: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  meta: { fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
  revoke: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.destructive },
});
