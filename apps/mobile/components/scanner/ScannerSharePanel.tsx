import { whatsappBold } from '@/lib/invora-official-code';
import * as Clipboard from 'expo-clipboard';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Share, StyleSheet, Text, View } from 'react-native';
import { InvoraSealQr } from '@/components/invora/InvoraSealQr';
import { CtaButton } from '@/components/ux/CtaButton';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { TerrainRolePicker } from '@/components/scanner/TerrainRolePicker';
import { terrainScannerRole } from '@/lib/scanner-terrain-roles';
import { formatScannerError } from '@/lib/format-scanner-error';
import {
  createScannerShare,
  listScannerShares,
  revokeScannerShare,
} from '@/services/event-scanner-share.service';
import type { ScannerShareCode, TerrainScannerRole } from '@/types/event-scanner';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  onRefresh?: () => void;
  guided?: boolean;
};

export function ScannerSharePanel({ eventId, onRefresh, guided = true }: Props) {
  useTheme();
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [shares, setShares] = useState<ScannerShareCode[]>([]);
  const [latest, setLatest] = useState<ScannerShareCode | null>(null);
  const [terrainRole, setTerrainRole] = useState<TerrainScannerRole>('accueil');

  const load = useCallback(async () => {
    try {
      setLoadError(null);
      const rows = await listScannerShares(eventId);
      setShares(rows);
      const active = rows.find((r) => r.isActive);
      if (active) setLatest(active);
    } catch (e) {
      setLoadError(formatScannerError(e));
      setShares([]);
    }
  }, [eventId]);

  async function onCreate() {
    setBusy(true);
    try {
      const share = await createScannerShare({
        eventId,
        terrainRole,
        expiresHours: 24,
        maxSessions: 50,
      });
      setLatest(share);
      await load();
      onRefresh?.();
    } catch (e) {
      Alert.alert('Code scanner', formatScannerError(e));
    } finally {
      setBusy(false);
    }
  }

  async function onCopy(code: string) {
    await Clipboard.setStringAsync(code);
    Alert.alert('Copié', 'Code scanner copié — l\'équipe récupère ses permissions à la connexion.');
  }

  async function onShareLink(share: ScannerShareCode) {
    const role = terrainScannerRole(share.terrainRole);
    await Share.share({
      message: `*Accès scanner INVORA* · ${role.label}\nCode : ${whatsappBold(share.code)}\n${share.shareLink}\n\nConnectez-vous avec ce code — permissions ${role.label} appliquées automatiquement.`,
      title: `Scanner · ${role.label}`,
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

  const role = terrainScannerRole(terrainRole);

  return (
    <View style={styles.wrap}>
      {!guided ? (
        <>
          <SectionEyebrow>Codes scanner</SectionEyebrow>
          <Text style={styles.title}>Rôles terrain</Text>
          <Text style={styles.sub}>
            Chaque code embarque les permissions du rôle — connexion sans compte organisateur.
          </Text>
        </>
      ) : null}

      {loadError ? <Text style={styles.loadError}>{loadError}</Text> : null}

      <TerrainRolePicker selectedRole={terrainRole} onSelect={setTerrainRole} />

      <CtaButton
        label={busy ? 'Génération…' : `Générer code · ${role.label}`}
        onPress={() => void onCreate()}
        disabled={busy}
      />

      {latest?.code ? (
        <View style={styles.codeCard}>
          <SectionEyebrow>{terrainScannerRole(latest.terrainRole).label}</SectionEyebrow>
          <Text style={styles.code}>{latest.code}</Text>
          <Text style={styles.meta}>
            Point d'entrée · {terrainScannerRole(latest.terrainRole).defaultGate} · expire{' '}
            {latest.expiresAt
              ? new Date(latest.expiresAt).toLocaleString('fr-FR')
              : '24 h'}
          </Text>
          <View style={styles.qr}>
            <InvoraSealQr value={latest.shareLink || latest.code} size={156} variant="pass" label={false} />
          </View>
          <View style={styles.row}>
            <CtaButton label="Copier code" variant="secondary" onPress={() => void onCopy(latest.code)} />
            <CtaButton label="Partager" variant="ghost" onPress={() => void onShareLink(latest)} />
          </View>
        </View>
      ) : null}

      {shares.length > 0 ? (
        <View style={styles.activeBlock}>
          <SectionEyebrow>Codes actifs par rôle</SectionEyebrow>
          {shares.slice(0, 8).map((s) => (
            <View key={s.id} style={styles.shareRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.shareCode}>
                  {terrainScannerRole(s.terrainRole).label} · {s.code}
                </Text>
                <Text style={styles.shareMeta}>
                  {s.sessionCount}/{s.maxSessions} connexions · {s.isActive ? 'actif' : 'inactif'}
                </Text>
              </View>
              {s.isActive ? (
                <Text style={styles.revoke} onPress={() => void onRevoke(s.id)}>
                  Révoquer
                </Text>
              ) : null}
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.sm },
  title: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.foreground },
  sub: { fontFamily: fonts.sans, fontSize: 13, color: colors.mutedForeground, lineHeight: 18 },
  loadError: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.destructive, lineHeight: 18 },
  codeCard: {
    marginTop: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    gap: spacing.xs,
  },
  code: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 22,
    letterSpacing: 1.5,
    color: colors.foreground,
  },
  meta: { marginTop: spacing.xs, fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground, textAlign: 'center' },
  qr: { marginTop: spacing.md, alignItems: 'center' },
  row: { marginTop: spacing.md, width: '100%', gap: spacing.xs },
  activeBlock: { marginTop: spacing.lg, gap: spacing.xs },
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
}));
