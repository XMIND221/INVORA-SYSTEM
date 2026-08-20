import { StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { CtaButton } from '@/components/ux/CtaButton';
import { recordTeamAttendance } from '@/services/event-team.service';
import {
  ATTENDANCE_ACTION_LABELS,
  TEAM_STATUS_LABELS,
  type MyTeamDashboard,
  type TeamAttendanceAction,
} from '@/types/event-team';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const QUICK_ACTIONS: TeamAttendanceAction[] = ['arrived', 'break_start', 'break_end', 'departed'];

type Props = {
  eventId: string;
  dashboard: MyTeamDashboard;
  onRefresh?: () => void;
};

export function StaffTeamMission({ eventId, dashboard, onRefresh }: Props) {
  useTheme();
  if (!dashboard.found || !dashboard.memberId) return null;

  async function onAttendance(action: TeamAttendanceAction) {
    try {
      await recordTeamAttendance({ memberId: dashboard.memberId!, action });
      onRefresh?.();
    } catch {
      /* silencieux terrain */
    }
  }

  const zones = dashboard.zoneAccess?.join(' · ') || 'Entrée principale';
  const nextShift = dashboard.shifts?.find((s) => new Date(s.startsAt) > new Date());

  return (
    <View style={styles.wrap}>
      <Text style={styles.badge}>Ma mission</Text>
      <Text style={styles.name}>{dashboard.displayName ?? 'Membre équipe'}</Text>
      <Text style={styles.mission}>{dashboard.missionLabel}</Text>
      <Text style={styles.status}>
        {dashboard.memberStatus ? TEAM_STATUS_LABELS[dashboard.memberStatus] : '—'}
      </Text>

      <View style={styles.block}>
        <Text style={styles.label}>Où je travaille</Text>
        <Text style={styles.value}>{zones}</Text>
      </View>

      {nextShift ? (
        <View style={styles.block}>
          <Text style={styles.label}>Mon planning</Text>
          <Text style={styles.value}>
            {nextShift.postLabel} ·{' '}
            {new Date(nextShift.startsAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
            {' – '}
            {new Date(nextShift.endsAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
      ) : null}

      {dashboard.badge ? (
        <View style={styles.badgeCard}>
          <Text style={styles.label}>Mon badge</Text>
          <Text style={styles.value}>{dashboard.badge.missionLabel}</Text>
          <View style={styles.qr}>
            <QRCode value={dashboard.badge.qrPayload} size={120} />
          </View>
          <Text style={styles.ref}>{dashboard.badge.reference}</Text>
        </View>
      ) : null}

      <Text style={styles.label}>Pointage</Text>
      <View style={styles.actions}>
        {QUICK_ACTIONS.map((action) => (
          <CtaButton
            key={action}
            label={ATTENDANCE_ACTION_LABELS[action]}
            variant="secondary"
            onPress={() => void onAttendance(action)}
            style={styles.actionBtn}
          />
        ))}
      </View>

      {dashboard.announcements?.length ? (
        <View style={styles.block}>
          <Text style={styles.label}>Messages équipe</Text>
          {dashboard.announcements.slice(0, 3).map((a) => (
            <Text key={a.id} style={styles.announcement}>• {a.title}</Text>
          ))}
        </View>
      ) : null}

      <Text style={styles.eventHint}>Événement {eventId.slice(0, 8)}…</Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  badge: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: colors.primary,
  },
  name: {
    marginTop: spacing.xs,
    fontFamily: fonts.sansSemiBold,
    fontSize: 22,
    color: colors.text,
  },
  mission: {
    marginTop: 4,
    fontFamily: fonts.sansMedium,
    fontSize: 16,
    color: colors.text,
  },
  status: {
    marginTop: 2,
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.primary,
  },
  block: { marginTop: spacing.md },
  label: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  value: {
    marginTop: 4,
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.text,
    lineHeight: 22,
  },
  badgeCard: {
    marginTop: spacing.md,
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.background,
    borderRadius: radius.md,
  },
  qr: {
    marginTop: spacing.sm,
    padding: spacing.sm,
    backgroundColor: colors.foreground,
    borderRadius: radius.sm,
  },
  ref: {
    marginTop: spacing.xs,
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.textMuted,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  actionBtn: { minWidth: '47%' },
  announcement: {
    marginTop: 4,
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.text,
  },
  eventHint: {
    marginTop: spacing.lg,
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.textMuted,
    textAlign: 'center',
  },
}));
