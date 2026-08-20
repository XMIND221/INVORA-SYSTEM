import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import {
  TERRAIN_SCANNER_ROLES,
  terrainScannerRole,
  type TerrainScannerRole,
} from '@/lib/scanner-terrain-roles';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  selectedRole: TerrainScannerRole;
  onSelect: (role: TerrainScannerRole) => void;
};

/** Sélecteur de rôle terrain — permissions explicites, pas de types de billets. */
export function TerrainRolePicker({ selectedRole, onSelect }: Props) {
  useTheme();
  const role = terrainScannerRole(selectedRole);

  return (
    <View style={styles.wrap}>
      <Text style={styles.eyebrow}>Rôle terrain</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
        {TERRAIN_SCANNER_ROLES.map((item) => {
          const active = item.id === selectedRole;
          return (
            <PressableClean
              key={item.id}
              style={[styles.chip, active && { borderColor: item.accent, backgroundColor: `${item.accent}14` }]}
              onPress={() => {
                hapticLight();
                onSelect(item.id);
              }}
              pressedOpacity={0.9}
            >
              <Text style={[styles.chipTxt, active && { color: item.accent }]}>{item.label}</Text>
            </PressableClean>
          );
        })}
      </ScrollView>

      <View style={[styles.hero, { borderColor: `${role.accent}55` }]}>
        <View style={[styles.iconWrap, { backgroundColor: `${role.accent}18` }]}>
          <InvoraIcon name={role.icon} size={22} color={role.accent} />
        </View>
        <Text style={[styles.roleTag, { color: role.accent }]}>{role.headline}</Text>
        <Text style={styles.description}>{role.description}</Text>
        <Text style={styles.tip}>{role.tip}</Text>

        <View style={styles.permsBlock}>
          <Text style={styles.permsTitle}>Autorisations automatiques</Text>
          <View style={styles.permsRow}>
            {role.permissions.map((perm) => (
              <View key={perm} style={[styles.permChip, { borderColor: `${role.accent}44` }]}>
                <Text style={[styles.permTxt, { color: role.accent }]}>{formatPermission(perm)}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.accessHint}>Peut valider : {role.allowedAccessTypes.join(' · ')}</Text>
        </View>
      </View>
    </View>
  );
}

function formatPermission(code: string): string {
  const map: Record<string, string> = {
    'scan.standard': 'Standard',
    'scan.invitation': 'Invitations',
    'scan.vip': 'VIP',
    'scan.vvip': 'VVIP',
    'scan.press': 'Presse',
    'scan.media': 'Média',
    'scan.staff': 'Staff',
    'scan.volunteer': 'Bénévoles',
    'scan.backstage': 'Backstage',
    'scan.artist': 'Artistes',
    'scan.all': 'Tous scans',
    'gate.main': 'Porte principale',
    'gate.vip': 'Porte VIP',
    'gate.press': 'Porte presse',
    'gate.staff': 'Porte staff',
    'gate.backstage': 'Backstage',
    'gate.all': 'Toutes portes',
    'incident.report': 'Incidents',
    'device.revoke': 'Révocation',
    'codes.manage': 'Codes',
    'live.dashboard': 'Live',
  };
  return map[code] ?? code;
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.sm },
  eyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  chipRow: { gap: spacing.xs, paddingVertical: 2 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  chipTxt: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.mutedForeground },
  hero: {
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.background,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  roleTag: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  description: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.foreground,
    textAlign: 'center',
  },
  tip: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
  permsBlock: {
    width: '100%',
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    gap: spacing.xs,
  },
  permsTitle: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    textAlign: 'center',
  },
  permsRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  permChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    backgroundColor: colors.card,
  },
  permTxt: { fontFamily: fonts.sansMedium, fontSize: 10 },
  accessHint: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mutedForeground,
    textAlign: 'center',
    marginTop: 4,
  },
}));
