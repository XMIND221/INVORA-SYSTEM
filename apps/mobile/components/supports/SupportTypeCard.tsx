import { StyleSheet, Text, View } from 'react-native';
import { InvoraSupportDocument } from '@/components/invora-card/InvoraSupportDocument';
import { PressableClean } from '@/components/PressableClean';
import { RoleRegisterCallout } from '@/components/supports/RoleRegisterCallout';
import type { InvoraSupportSpec } from '@/lib/invora-support-catalog';
import type { InvoraSupportDocumentProps } from '@/components/invora-card/InvoraSupportDocument';
import { accessRoleMeta } from '@/lib/access-role-meta';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  support: InvoraSupportSpec;
  document: InvoraSupportDocumentProps;
  accent: string;
  variant?: 'stage' | 'rail';
  selected?: boolean;
  compactMeta?: boolean;
  onRegister?: () => void;
  registerLabel?: string;
  issuedCount?: number;
  onView: () => void;
};

const SIZE = {
  stage: 200,
  rail: 68,
} as const;

function shortName(label: string): string {
  return label
    .replace(/^Carte\s+/i, '')
    .replace(/^Billet\s+/i, '')
    .replace(/^Badge\s+/i, '');
}

function kindLabel(kind: InvoraSupportSpec['documentKind']): string {
  switch (kind) {
    case 'ticket':
      return 'Billet';
    case 'team_badge':
      return 'Badge';
    default:
      return 'Pass';
  }
}

/** Aperçu Access Identity — scène phare ou rail. */
export function SupportTypeCard({
  support,
  document,
  accent,
  variant = 'rail',
  selected,
  compactMeta,
  onRegister,
  issuedCount,
  onView,
}: Props) {
  useTheme();
  const previewW = SIZE[variant];
  const aspect = support.width / support.height;
  const previewH = Math.round(previewW / aspect);
  const scale = previewW / support.width;
  const roleAccent = accessRoleMeta(support.accessCode).accent;
  const isStage = variant === 'stage';
  const showStageMeta = isStage && !compactMeta;
  const showRegister = isStage && !!onRegister;

  return (
    <View
      style={[
        isStage ? styles.stageWrap : styles.railWrap,
        selected && !isStage && { borderColor: `${accent}66` },
      ]}
    >
      <View
        style={[
          styles.cardShadow,
          isStage && styles.cardShadowStage,
          { shadowColor: roleAccent },
        ]}
      >
        <View
          style={[
            styles.previewFrame,
            {
              width: previewW,
              height: previewH,
              borderColor: isStage ? `${roleAccent}33` : `${roleAccent}28`,
            },
          ]}
        >
          <PressableClean
            style={StyleSheet.absoluteFill}
            onPress={() => {
              hapticLight();
              onView();
            }}
            pressedOpacity={0.97}
          >
            <View
              style={{
                width: support.width,
                height: support.height,
                transform: [{ scale }],
                transformOrigin: 'top left' as const,
              }}
            >
              <InvoraSupportDocument {...document} width={support.width} height={support.height} />
            </View>
          </PressableClean>

          {showRegister ? (
            <RoleRegisterCallout
              roleLabel={support.roleLabel}
              accent={accent}
              isTeam={support.documentKind === 'team_badge'}
              issuedCount={issuedCount}
              onPress={() => {
                hapticLight();
                onRegister?.();
              }}
            />
          ) : null}
        </View>
      </View>

      {showStageMeta ? (
        <View style={styles.stageMeta}>
          <Text style={[styles.stageKind, { color: accent }]}>{kindLabel(support.documentKind)}</Text>
          <Text style={styles.stageTitle} numberOfLines={1}>
            {shortName(support.label)}
          </Text>
          <Text style={styles.stageHint} numberOfLines={1}>
            {support.roleLabel} · Access Identity
          </Text>
        </View>
      ) : null}

      {!isStage ? (
        <PressableClean
          onPress={() => {
            hapticLight();
            onView();
          }}
          pressedOpacity={0.9}
        >
          <Text style={[styles.railLabel, selected && { color: accent }]} numberOfLines={1}>
            {shortName(support.label)}
          </Text>
        </PressableClean>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  stageWrap: {
    alignItems: 'center',
    gap: spacing.sm,
    width: '100%',
  },
  railWrap: {
    width: 80,
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 4,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  cardShadow: {
    borderRadius: radius.lg,
  },
  cardShadowStage: {
    shadowOpacity: 0.35,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 18 },
    elevation: 12,
  },
  previewFrame: {
    overflow: 'hidden',
    borderRadius: radius.lg,
    borderWidth: 1,
    backgroundColor: '#080808',
    position: 'relative',
  },
  stageMeta: {
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.md,
  },
  stageKind: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
  },
  stageTitle: {
    fontFamily: fonts.serif,
    fontSize: 22,
    lineHeight: 26,
    color: colors.foreground,
    textAlign: 'center',
  },
  stageHint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
  railLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    color: colors.mutedForeground,
    textAlign: 'center',
    width: '100%',
  },
}));



















