import * as Clipboard from 'expo-clipboard';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Share, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { formatScannerError } from '@/lib/format-scanner-error';
import {
  JOUR_J_TEAM_ROLES,
  terrainScannerRole,
  type TerrainScannerRole,
} from '@/lib/scanner-terrain-roles';
import {
  approveScannerSession,
  createScannerShare,
  listScannerDevices,
  rejectScannerSession,
  revokeScannerDevice,
} from '@/services/event-scanner-share.service';
import type { ScannerDeviceRow, ScannerShareCode } from '@/types/event-scanner';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  onRefresh?: () => void;
};

export function JourJTeamPanel({ eventId, onRefresh }: Props) {
  useTheme();
  const [busy, setBusy] = useState(false);
  const [role, setRole] = useState<TerrainScannerRole>('accueil');
  const [latest, setLatest] = useState<ScannerShareCode | null>(null);
  const [devices, setDevices] = useState<ScannerDeviceRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const rows = await listScannerDevices(eventId);
      setDevices(rows);
    } catch (e) {
      setError(formatScannerError(e));
      setDevices([]);
    }
  }, [eventId]);

  useEffect(() => {
    void load();
  }, [load]);

  const pending = useMemo(
    () => devices.filter((d) => d.approvalStatus === 'pending'),
    [devices],
  );
  const active = useMemo(
    () => devices.filter((d) => d.approvalStatus === 'approved'),
    [devices],
  );

  async function onGenerate() {
    setBusy(true);
    setError(null);
    try {
      const share = await createScannerShare({ eventId, terrainRole: role, expiresHours: 24, maxSessions: 12 });
      setLatest(share);
      await load();
      onRefresh?.();
    } catch (e) {
      setError(formatScannerError(e));
    } finally {
      setBusy(false);
    }
  }

  async function onShareCode() {
    if (!latest?.code) return;
    const roleDef = terrainScannerRole(latest.terrainRole);
    await Share.share({
      title: `Scanner · ${roleDef.label}`,
      message:
        `Scanner INVORA · ${roleDef.label}\n` +
        `Code : ${latest.code}\n\n` +
        `1. Ouvrez l'app INVORA\n` +
        `2. Onglet Scanner → entrez ce code\n` +
        `3. Attendez la validation de l'organisateur`,
    });
  }

  async function onCopy() {
    if (!latest?.code) return;
    await Clipboard.setStringAsync(latest.code);
    Alert.alert('Copié', 'Code copié — envoyez-le à votre équipe.');
  }

  async function onApprove(sessionId: string) {
    try {
      await approveScannerSession(sessionId);
      await load();
      onRefresh?.();
    } catch (e) {
      Alert.alert('Validation', formatScannerError(e));
    }
  }

  async function onReject(sessionId: string) {
    Alert.alert('Refuser', 'Refuser cet accès scanner ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Refuser',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            try {
              await rejectScannerSession(sessionId);
              await load();
              onRefresh?.();
            } catch (e) {
              Alert.alert('Refus', formatScannerError(e));
            }
          })();
        },
      },
    ]);
  }

  async function onRevoke(device: ScannerDeviceRow) {
    Alert.alert('Couper l\'accès', `Retirer ${device.deviceLabel} ?`, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Couper',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            await revokeScannerDevice(device.sessionId, device.sessionKind);
            await load();
            onRefresh?.();
          })();
        },
      },
    ]);
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.lead}>Qui doit scanner à l'entrée ?</Text>

      <View style={styles.roles}>
        {JOUR_J_TEAM_ROLES.map((item) => {
          const def = terrainScannerRole(item);
          const selected = role === item;
          return (
            <PressableClean
              key={item}
              style={[styles.roleChip, selected && { borderColor: def.accent, backgroundColor: `${def.accent}14` }]}
              onPress={() => setRole(item)}
              pressedOpacity={0.9}
            >
              <Text style={[styles.roleChipTxt, selected && { color: def.accent }]}>{def.label}</Text>
            </PressableClean>
          );
        })}
      </View>

      <CtaButton label={busy ? 'Génération…' : 'Générer un code'} onPress={() => void onGenerate()} disabled={busy} />

      {latest?.code ? (
        <View style={styles.codeCard}>
          <SectionEyebrow>{terrainScannerRole(latest.terrainRole).label}</SectionEyebrow>
          <Text style={styles.code}>{latest.code}</Text>
          <View style={styles.codeActions}>
            <CtaButton label="Partager" onPress={() => void onShareCode()} style={styles.codeBtn} />
            <CtaButton label="Copier" variant="secondary" onPress={() => void onCopy()} style={styles.codeBtn} />
          </View>
        </View>
      ) : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {pending.length > 0 ? (
        <View style={styles.section}>
          <SectionEyebrow>{`En attente · ${pending.length}`}</SectionEyebrow>
          {pending.map((device) => (
            <View key={device.sessionId} style={styles.row}>
              <View style={styles.rowCopy}>
                <Text style={styles.rowTitle}>{device.deviceLabel}</Text>
                <Text style={styles.rowMeta}>{device.roleLabel ?? terrainScannerRole(device.terrainRole).label}</Text>
              </View>
              <PressableClean style={styles.approveBtn} onPress={() => void onApprove(device.sessionId)} pressedOpacity={0.9}>
                <Text style={styles.approveTxt}>Autoriser</Text>
              </PressableClean>
              <PressableClean style={styles.rejectBtn} onPress={() => void onReject(device.sessionId)} pressedOpacity={0.9}>
                <Text style={styles.rejectTxt}>Refuser</Text>
              </PressableClean>
            </View>
          ))}
        </View>
      ) : null}

      {active.length > 0 ? (
        <View style={styles.section}>
          <SectionEyebrow>{`Actifs · ${active.length}`}</SectionEyebrow>
          {active.map((device) => (
            <View key={device.sessionId} style={styles.row}>
              <View style={styles.rowCopy}>
                <Text style={styles.rowTitle}>{device.deviceLabel}</Text>
                <Text style={styles.rowMeta}>{device.roleLabel ?? terrainScannerRole(device.terrainRole).label}</Text>
              </View>
              <PressableClean onPress={() => void onRevoke(device)} pressedOpacity={0.9}>
                <Text style={styles.rejectTxt}>Couper</Text>
              </PressableClean>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.md, paddingBottom: spacing.lg },
  lead: { fontFamily: fonts.sans, fontSize: 14, color: colors.mutedForeground },
  roles: { flexDirection: 'row', gap: spacing.xs },
  roleChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  roleChipTxt: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.mutedForeground },
  codeCard: {
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    alignItems: 'center',
    gap: spacing.xs,
  },
  code: { fontFamily: fonts.sansSemiBold, fontSize: 22, letterSpacing: 1.2, color: colors.foreground },
  codeActions: { flexDirection: 'row', gap: spacing.sm, width: '100%', marginTop: spacing.sm },
  codeBtn: { flex: 1 },
  error: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.destructive },
  section: { gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowCopy: { flex: 1, gap: 2 },
  rowTitle: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  rowMeta: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  approveBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(34, 197, 94, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.35)',
  },
  approveTxt: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.success },
  rejectBtn: { paddingHorizontal: 8, paddingVertical: 6 },
  rejectTxt: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.destructive },
}));
