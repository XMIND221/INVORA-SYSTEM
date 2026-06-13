import * as Clipboard from 'expo-clipboard';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Share, StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { CtaButton } from '@/components/ux/CtaButton';
import {
  createScannerShare,
  listScannerShares,
  revokeScannerShare,
} from '@/services/event-scanner-share.service';
import { SCAN_LEVEL_OPTIONS, type ScannerShareCode } from '@/types/event-scanner';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type Props = {
  eventId: string;
  onRefresh?: () => void;
};

export function ScannerSharePanel({ eventId, onRefresh }: Props) {
  const [busy, setBusy] = useState(false);
  const [shares, setShares] = useState<ScannerShareCode[]>([]);
  const [latest, setLatest] = useState<ScannerShareCode | null>(null);
  const [levelIndex, setLevelIndex] = useState(0);

  const load = useCallback(async () => {
    const rows = await listScannerShares(eventId);
    setShares(rows);
    const active = rows.find((r) => r.isActive);
    if (active) setLatest(active);
  }, [eventId]);

  async function onCreate() {
    setBusy(true);
    try {
      const level = SCAN_LEVEL_OPTIONS[levelIndex]?.level ?? 'standard';
      const share = await createScannerShare({
        eventId,
        scanLevel: level,
        expiresHours: 24,
        maxSessions: 50,
      });
      setLatest(share);
      await load();
      onRefresh?.();
    } catch (e) {
      Alert.alert('Partage scanner', e instanceof Error ? e.message : 'Erreur');
    } finally {
      setBusy(false);
    }
  }

  async function onCopy(code: string) {
    await Clipboard.setStringAsync(code);
    Alert.alert('Copié', 'Code scanner copié.');
  }

  async function onShareLink(share: ScannerShareCode) {
    await Share.share({
      message: `Accès scanner INVORA\nCode : ${share.code}\n${share.shareLink}`,
      title: 'Accès scanner',
    });
  }

  async function onRevoke(id: string) {
    Alert.alert('Révoquer', 'Couper cet accès scanner ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Révoquer',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            await revokeScannerShare(id);
            await load();
            onRefresh?.();
          })();
        },
      },
    ]);
  }

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Partager accès scanner</Text>
      <Text style={styles.sub}>
        Code · QR · Lien — votre équipe scanne en moins de 30 secondes, sans compte.
      </Text>

      <View style={styles.levelRow}>
        {SCAN_LEVEL_OPTIONS.map((opt, i) => (
          <Text
            key={opt.level}
            style={[styles.levelChip, i === levelIndex && styles.levelChipActive]}
            onPress={() => setLevelIndex(i)}
          >
            {opt.label}
          </Text>
        ))}
      </View>

      <CtaButton
        label={busy ? 'Génération…' : 'Générer un code scanner'}
        onPress={() => void onCreate()}
        disabled={busy}
      />

      {latest ? (
        <View style={styles.codeCard}>
          <Text style={styles.code}>{latest.code}</Text>
          <Text style={styles.meta}>
            {latest.label} · expire {new Date(latest.expiresAt).toLocaleString('fr-FR')}
          </Text>
          <View style={styles.qr}>
            <QRCode value={latest.shareLink || latest.code} size={140} />
          </View>
          <View style={styles.row}>
            <CtaButton label="Copier code" variant="secondary" onPress={() => void onCopy(latest.code)} />
            <CtaButton label="Partager" variant="ghost" onPress={() => void onShareLink(latest)} />
          </View>
        </View>
      ) : null}

      {shares.length > 0 ? (
        <>
          <Text style={styles.section}>Codes actifs</Text>
          {shares.slice(0, 5).map((s) => (
            <View key={s.id} style={styles.shareRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.shareCode}>{s.code}</Text>
                <Text style={styles.shareMeta}>
                  {s.sessionCount}/{s.maxSessions} sessions · {s.isActive ? 'actif' : 'inactif'}
                </Text>
              </View>
              {s.isActive ? (
                <Text style={styles.revoke} onPress={() => void onRevoke(s.id)}>
                  Révoquer
                </Text>
              ) : null}
            </View>
          ))}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  title: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.foreground },
  sub: { fontFamily: fonts.sans, fontSize: 13, color: colors.mutedForeground, lineHeight: 18 },
  levelRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginVertical: spacing.sm },
  levelChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mutedForeground,
  },
  levelChipActive: {
    borderColor: colors.foreground,
    color: colors.foreground,
    fontFamily: fonts.sansMedium,
  },
  codeCard: {
    marginTop: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  code: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 22,
    letterSpacing: 1.5,
    color: colors.foreground,
  },
  meta: { marginTop: spacing.xs, fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  qr: { marginTop: spacing.md, padding: spacing.md, backgroundColor: '#fff', borderRadius: radius.md },
  row: { marginTop: spacing.md, width: '100%', gap: spacing.xs },
  section: {
    marginTop: spacing.lg,
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  shareRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  shareCode: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.foreground },
  shareMeta: { fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
  revoke: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.destructive },
});
