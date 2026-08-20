import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import * as Clipboard from 'expo-clipboard';
import { Alert, Image, Linking, StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { PressableClean } from '@/components/PressableClean';
import { FadeInView } from '@/components/public/landing/FadeInView';
import { googleMapsUrl } from '@/lib/location-cities';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  label: string;
  address?: string;
  lat?: number | null;
  lng?: number | null;
  mapsUrl?: string;
};

function staticMapUrl(lat: number, lng: number): string {
  return `https://staticmap.openstreetmap.de/staticmap.php?center=${lat},${lng}&zoom=14&size=640x280&markers=${lat},${lng},red`;
}

export function LocationPremiumPreview({ label, address, lat, lng, mapsUrl }: Props) {
  useTheme();
  if (lat == null || lng == null) return null;

  const maps = mapsUrl || googleMapsUrl(lat, lng, label);
  const geoQr = `geo:${lat},${lng}`;
  const display = address?.trim() || label;

  return (
    <FadeInView style={styles.wrap}>
      <Image source={{ uri: staticMapUrl(lat, lng) }} style={styles.map} />
      <View style={styles.panel}>
        <View style={styles.row}>
          <InvoraIcon name="location" size={16} color={colors.foreground} />
          <Text style={styles.label} numberOfLines={2}>{display}</Text>
        </View>

        <View style={styles.actions}>
          <Action icon="compass" label="Maps" onPress={() => void Linking.openURL(maps)} />
          <Action
            icon="copy-link"
            label="Copier"
            onPress={() =>
              void Clipboard.setStringAsync(display).then(() => Alert.alert('Copié', 'Adresse copiée'))
            }
          />
        </View>

        <View style={styles.qrRow}>
          <QRCode value={geoQr} size={56} color="#111" backgroundColor="#FFF" />
          <View style={styles.qrCopy}>
            <Text style={styles.qrTitle}>QR géographique</Text>
            <Text style={styles.qrSub}>Scan pour navigation · {lat.toFixed(4)}, {lng.toFixed(4)}</Text>
          </View>
        </View>
      </View>
    </FadeInView>
  );
}

function Action({
  icon,
  label,
  onPress,
}: {
  icon: InvoraIconName;
  label: string;
  onPress: () => void;
}) {
  return (
    <PressableClean style={styles.action} onPress={onPress}>
      <InvoraIcon name={icon} size={16} color={colors.foreground} />
      <Text style={styles.actionTxt}>{label}</Text>
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    backgroundColor: colors.card,
  },
  map: { width: '100%', height: 140, backgroundColor: colors.border },
  panel: { padding: spacing.md },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  label: { flex: 1, fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  action: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  actionTxt: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.foreground },
  qrRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.md, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.border },
  qrCopy: { flex: 1 },
  qrTitle: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.foreground },
  qrSub: { marginTop: 2, fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
}));
