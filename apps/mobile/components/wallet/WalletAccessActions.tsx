import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { Alert, Linking, Share, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import {
  logWalletActivity,
  logWalletShare,
} from '@/services/wallet-activity.service';
import type { WalletAccess } from '@/types/wallet';
import { colors, fonts, radius, spacing } from '@/constants/theme';

function ActionBtn({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  return (
    <PressableClean style={styles.btn} onPress={onPress} pressedOpacity={0.88}>
      <Ionicons name={icon} size={18} color={colors.foreground} />
      <Text style={styles.btnLabel}>{label}</Text>
    </PressableClean>
  );
}

export function WalletAccessActions({ access }: { access: WalletAccess }) {
  async function onShare() {
    await Share.share({
      message: `${access.eventTitle}\n${access.secureLink}\nRéf: ${access.accessCode}`,
      title: access.eventTitle,
    });
    void logWalletShare(access.accessId);
  }

  async function onCopyRef() {
    await Clipboard.setStringAsync(access.accessCode);
    void logWalletActivity({ accessId: access.accessId, kind: 'shared', eventId: access.eventId, metadata: { action: 'copy_ref' } });
    Alert.alert('Copié', 'Référence copiée dans le presse-papiers.');
  }

  async function onCalendar() {
    if (!access.eventDate) {
      Alert.alert('Date indisponible', 'Impossible d\'ajouter au calendrier.');
      return;
    }
    const start = new Date(access.eventDate);
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(access.eventTitle)}&dates=${fmt(start)}/${fmt(end)}&location=${encodeURIComponent(access.eventLocation ?? '')}`;
    await Linking.openURL(url);
    void logWalletActivity({ accessId: access.accessId, kind: 'calendar_added', eventId: access.eventId });
  }

  async function onShareQr() {
    await Share.share({
      message: `QR INVORA — ${access.eventTitle}\nCode: ${access.qrCode || access.accessCode}\n${access.secureLink}`,
      title: `QR ${access.eventTitle}`,
    });
    void logWalletShare(access.accessId, 'qr');
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Actions</Text>
      <View style={styles.row}>
        <ActionBtn icon="share-outline" label="Partager" onPress={() => void onShare()} />
        <ActionBtn icon="copy-outline" label="Copier réf." onPress={() => void onCopyRef()} />
      </View>
      <View style={styles.row}>
        <ActionBtn icon="calendar-outline" label="Calendrier" onPress={() => void onCalendar()} />
        <ActionBtn icon="qr-code-outline" label="Partager QR" onPress={() => void onShareQr()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: spacing.md },
  title: {
    marginBottom: spacing.sm,
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  row: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  btn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
  },
  btnLabel: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.foreground },
});
