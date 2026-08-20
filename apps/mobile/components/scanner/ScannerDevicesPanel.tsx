import { useCallback, useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { gateLabel, terrainScannerRole } from '@/lib/scanner-terrain-roles';
import {
  listScannerDevices,
  revokeScannerDevice,
} from '@/services/event-scanner-share.service';
import type { ScannerDeviceRow } from '@/types/event-scanner';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
};

export function ScannerDevicesPanel({ eventId }: Props) {
  useTheme();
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
      <Text style={styles.empty}>Aucun scanner connecté — générez un code et connectez l'équipe terrain.</Text>
    );
  }

  return (
    <View style={styles.wrap}>
      {devices.map((d) => {
        const role = terrainScannerRole(d.terrainRole);
        return (
          <View key={d.sessionId} style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>
                {role.label} · {d.deviceLabel}
              </Text>
              <Text style={styles.meta}>
                {gateLabel(d.gateCode)} · {d.activationCode ? `Code ${d.activationCode}` : 'Session active'}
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
        );
      })}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.sm },
  empty: { fontFamily: fonts.sans, fontSize: 13, color: colors.mutedForeground, lineHeight: 18 },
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
}));
