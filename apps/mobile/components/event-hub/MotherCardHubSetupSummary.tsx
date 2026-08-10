import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { loadParticipantRolesFromEvent } from '@/lib/access-types';
import { accessTypeTheme } from '@/lib/access-type-theme';
import { CREATIVE_CATEGORIES, normalizeCategorySlug } from '@/lib/creative-categories';
import {
  managementModeLabel,
  parseEventCreateMetadata,
} from '@/lib/event-create-metadata';
import { loadEventOperations } from '@/services/event-collaborators.service';
import { fetchHubEventSettings } from '@/services/hub-operations.service';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type Props = {
  eventId: string;
  universe: 'inviter' | 'vendre';
};

function SetupRow({
  label,
  value,
  onPress,
}: {
  label: string;
  value: string;
  onPress?: () => void;
}) {
  return (
    <PressableClean
      style={styles.row}
      onPress={onPress}
      disabled={!onPress}
      pressedOpacity={onPress ? 0.92 : 1}
    >
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue} numberOfLines={1}>
        {value}
      </Text>
      {onPress ? (
        <InvoraIcon name="chevron-forward" size={14} color={colors.mutedForeground} />
      ) : null}
    </PressableClean>
  );
}

export function MotherCardHubSetupSummary({ eventId, universe }: Props) {
  const router = useRouter();

  const settingsQuery = useQuery({
    queryKey: ['hub-settings', eventId],
    queryFn: () => fetchHubEventSettings(eventId),
    enabled: !!eventId,
  });

  const rolesQuery = useQuery({
    queryKey: ['hub-setup-roles', eventId],
    queryFn: () => loadParticipantRolesFromEvent(eventId),
    enabled: !!eventId,
  });

  const opsQuery = useQuery({
    queryKey: ['event-operations', eventId],
    queryFn: () => loadEventOperations(eventId),
    enabled: !!eventId,
  });

  const settings = settingsQuery.data;
  const meta = useMemo(
    () => parseEventCreateMetadata(settings?.description),
    [settings?.description],
  );

  const categoryLabel = useMemo(() => {
    if (meta.categoryLabel) return meta.categoryLabel;
    const slug = settings?.creativeCategory;
    if (!slug) return '—';
    const found = CREATIVE_CATEGORIES.find((c) => c.slug === normalizeCategorySlug(slug));
    return found?.label ?? slug;
  }, [meta.categoryLabel, settings?.creativeCategory]);

  const managementMode = opsQuery.data?.managementMode ?? meta.managementMode ?? 'solo';
  const guestRoles = (rolesQuery.data ?? []).filter((r) => r.group === 'guest' && r.quantity > 0);
  const totalAccess = guestRoles.reduce((sum, r) => sum + r.quantity, 0);

  function open(route: string) {
    router.push(`/(tabs)/evenements/${eventId}/${route}` as never);
  }

  if (!settings) return null;

  return (
    <View style={styles.wrap}>
      <Text style={styles.eyebrow}>Vos réglages</Text>

      <View style={styles.card}>
        <SetupRow label="Catégorie" value={categoryLabel} onPress={() => open('parametres')} />
        <SetupRow
          label="Gestion"
          value={
            managementMode === 'collaborative'
              ? `Collaboratif · ${opsQuery.data?.collaborators.length ?? 0}`
              : managementModeLabel(managementMode)
          }
          onPress={() => open('collaborateurs')}
        />
        <SetupRow label="Titre" value={settings.title || '—'} onPress={() => open('parametres')} />
        <SetupRow
          label="Quand"
          value={settings.dateLabel || '—'}
          onPress={() => open('parametres')}
        />
        <SetupRow
          label="Où"
          value={settings.locationAddress || settings.location || '—'}
          onPress={() => open('parametres')}
        />

        <View style={styles.accessBlock}>
          <PressableClean style={styles.accessHeader} onPress={() => open('mes-acces')} pressedOpacity={0.92}>
            <Text style={styles.accessLabel}>
              {universe === 'inviter' ? "Types d'accès" : 'Billets'}
            </Text>
            <Text style={styles.accessMeta}>
              {totalAccess > 0 ? `${totalAccess} places` : 'Configurer'}
            </Text>
            <InvoraIcon name="chevron-forward" size={14} color={colors.mutedForeground} />
          </PressableClean>
          {guestRoles.length === 0 ? (
            <Text style={styles.accessEmpty}>Aucun type configuré</Text>
          ) : (
            <View style={styles.accessRow}>
              {guestRoles.slice(0, 4).map((role, index) => {
                const theme = accessTypeTheme(role.code, index);
                return (
                  <LinearGradient
                    key={role.code}
                    colors={[...theme.gradient]}
                    style={[styles.accessChip, { borderColor: theme.border }]}
                  >
                    <View style={[styles.dot, { backgroundColor: theme.accent }]} />
                    <Text style={styles.chipLabel} numberOfLines={1}>
                      {role.label}
                    </Text>
                    <Text style={[styles.chipQuota, { color: theme.accent }]}>{role.quantity}</Text>
                  </LinearGradient>
                );
              })}
              {guestRoles.length > 4 ? (
                <View style={styles.moreChip}>
                  <Text style={styles.moreTxt}>+{guestRoles.length - 4}</Text>
                </View>
              ) : null}
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  eyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.accentText,
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowLabel: {
    width: 72,
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    color: colors.mutedForeground,
  },
  rowValue: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.foreground,
  },
  accessBlock: {
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    gap: 5,
  },
  accessHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  accessLabel: {
    flex: 1,
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    color: colors.mutedForeground,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  accessMeta: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mutedForeground,
  },
  accessEmpty: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  accessRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  accessChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    maxWidth: '47%',
  },
  dot: { width: 4, height: 4, borderRadius: 2 },
  chipLabel: {
    flex: 1,
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    color: colors.foreground,
  },
  chipQuota: { fontFamily: fonts.sansSemiBold, fontSize: 10 },
  moreChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface2,
  },
  moreTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 10,
    color: colors.mutedForeground,
  },
});
