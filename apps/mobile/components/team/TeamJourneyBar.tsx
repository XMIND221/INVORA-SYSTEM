import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { StyleSheet, Text, View } from 'react-native';
import type { TeamHubPhase } from '@/lib/team-module-intelligence';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const STEPS: { id: TeamHubPhase; label: string; icon: InvoraIconName }[] = [
  { id: 'configure_roles', label: 'Rôles', icon: 'id-card' },
  { id: 'add_members', label: 'Membres', icon: 'person-add' },
  { id: 'distribute_access', label: 'Distribuer', icon: 'share-social' },
  { id: 'operate', label: 'Jour J', icon: 'qr-code' },
];

type Props = {
  phase: TeamHubPhase;
  accent: string;
  badgesDone: boolean;
  inviteDone: boolean;
  distributeDone?: boolean;
  compact?: boolean;
};

export function TeamJourneyBar({
  phase,
  accent,
  badgesDone,
  inviteDone,
  distributeDone,
  compact,
}: Props) {
  useTheme();
  const phaseIndex = STEPS.findIndex((step) => step.id === phase);

  return (
    <View style={[styles.row, compact && styles.rowCompact]}>
      {STEPS.map((step, index) => {
        const done =
          step.id === 'configure_roles'
            ? badgesDone
            : step.id === 'add_members'
              ? inviteDone
              : step.id === 'distribute_access'
                ? distributeDone ?? inviteDone
                : phase === 'operate';
        const current = index === phaseIndex;

        return (
          <View key={step.id} style={styles.stepWrap}>
            {index > 0 ? (
              <View style={[styles.connector, (done || current) && { backgroundColor: `${accent}55` }]} />
            ) : null}
            <View
              style={[styles.step, current && { borderColor: `${accent}66`, backgroundColor: `${accent}10` }]}
            >
              <InvoraIcon
                name={done && !current ? 'checkmark-circle' : step.icon}
                size={compact ? 12 : 14}
                color={current || done ? accent : colors.mutedForeground}
              />
              <Text style={[styles.stepTxt, (current || done) && styles.stepTxtActive]} numberOfLines={1}>
                {step.label}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  rowCompact: { marginBottom: spacing.xs },
  stepWrap: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  connector: { height: 2, width: 4, backgroundColor: colors.border, marginHorizontal: 1 },
  step: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  stepTxt: { fontFamily: fonts.sansMedium, fontSize: 9, color: colors.mutedForeground },
  stepTxtActive: { color: colors.foreground },
}));
