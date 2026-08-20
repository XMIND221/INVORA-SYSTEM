/**
 * @deprecated Hub live = MotherCardHubWorkspace. Ne pas réintégrer sans revue produit.
 */
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import type { HubModuleId } from '@/lib/invora-role-taxonomy';
import { hubSectionHref, EVENT_OS_HUB_SECTIONS } from '@/lib/event-os-hub-sections';
import type { EventHubPhase } from '@/lib/event-hub-os';
import type { MotherCardUniverse } from '@/lib/mother-card';
import { studioHubModuleLabel } from '@/lib/hub-module-copy';
import { canAccessDistribution } from '@/lib/hub-distribution-access';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { InvoraIcon } from '@/components/ux/InvoraIcon';

type Props = {
  eventId: string;
  universe: MotherCardUniverse;
  phase?: EventHubPhase;
  accent?: string;
  mesAccesSubtitle?: string;
  communicationSubtitle?: string;
  scannerSubtitle?: string;
  teamSubtitle?: string;
  statsSubtitle?: string;
  salesSubtitle?: string;
  isCollaborative?: boolean;
  collaboratorsSubtitle?: string;
  activitySubtitle?: string;
  canAccessModule?: (module: HubModuleId) => boolean;
};

const byId = new Map(EVENT_OS_HUB_SECTIONS.map((s) => [s.id, s]));

/** Hub section id → module id for access control */
const SECTION_MODULE: Partial<Record<string, HubModuleId>> = {
  'mes-acces': 'mes-acces',
  communication: 'studio',
  supports: 'supports',
  scanner: 'scanner-share',
  team: 'equipe',
  stats: 'statistiques',
  sales: 'wallet',
};

export function HubCommandCenter({
  eventId,
  universe,
  phase,
  accent,
  mesAccesSubtitle,
  communicationSubtitle,
  scannerSubtitle,
  teamSubtitle,
  statsSubtitle,
  salesSubtitle,
  isCollaborative = false,
  collaboratorsSubtitle,
  activitySubtitle,
  canAccessModule,
}: Props) {
  useTheme();
  const canAccess = canAccessModule ?? (() => true);
  const router = useRouter();
  const tileAccent = accent ?? (universe === 'inviter' ? colors.gold : colors.vendre);
  const isEventDay = phase === 'event_day';

  const mesAcces = byId.get('mes-acces')!;
  const communication = byId.get('communication')!;
  const supports = byId.get('supports')!;
  const scanner = byId.get('scanner')!;
  const team = byId.get('team')!;
  const stats = byId.get('stats')!;
  const sales = byId.get('sales');

  function open(section: typeof mesAcces) {
    hapticLight();
    router.push(hubSectionHref(eventId, section, universe) as never);
  }

  function openRoute(route: string) {
    hapticLight();
    router.push(`/(tabs)/evenements/${eventId}/${route}` as never);
  }

  const secondaryA = isEventDay ? scanner : communication;
  const secondaryB = isEventDay ? communication : scanner;
  const secondaryASub = isEventDay ? scannerSubtitle : communicationSubtitle;
  const secondaryBSub = isEventDay ? communicationSubtitle : scannerSubtitle;
  const commLabel = studioHubModuleLabel(universe);
  const secondaryALabel = isEventDay ? 'Jour J · Live' : commLabel;
  const secondaryBLabel = isEventDay ? commLabel : 'Jour J';

  function canShowHubSection(sectionId: string): boolean {
    if (sectionId === 'communication') {
      return canAccessDistribution(canAccess, universe);
    }
    const mod = SECTION_MODULE[sectionId];
    return mod ? canAccess(mod) : true;
  }

  const showMesAcces = canAccess('mes-acces');
  const showSecondaryA = canShowHubSection(secondaryA.id);
  const showSecondaryB = canShowHubSection(secondaryB.id);
  const showSupports = canAccess('supports');
  const showSales = universe === 'vendre' && sales && canAccess('wallet');

  return (
    <View style={styles.wrap}>
      <Text style={styles.sectionLabel}>Pilotage</Text>

      {showMesAcces ? (
      <PressableClean
        style={[styles.pillar, { borderColor: `${tileAccent}55` }]}
        onPress={() => open(mesAcces)}
        pressedOpacity={0.94}
      >
        <View style={[styles.pillarIcon, { backgroundColor: `${tileAccent}18`, borderColor: `${tileAccent}44` }]}>
          <InvoraIcon name="key" size={24} color={tileAccent} />
        </View>
        <View style={styles.pillarCopy}>
          <Text style={styles.pillarTitle}>{mesAcces.label}</Text>
          <Text style={styles.pillarSub}>
            {mesAccesSubtitle ??
              (universe === 'inviter'
                ? 'Invités · distribution · confirmations'
                : 'Billets · stock · QR achat · ventes')}
          </Text>
        </View>
        <InvoraIcon name="chevron-forward" size={20} color={colors.mutedForeground} />
      </PressableClean>
      ) : null}

      {showSecondaryA || showSecondaryB ? (
      <View style={styles.midRow}>
        {showSecondaryA ? (
        <HubMediumTile
          icon={secondaryA.icon}
          label={secondaryALabel}
          subtitle={
            secondaryASub ??
            (isEventDay ? 'Entrées · scanners · contrôle live' : 'Checklist · codes · équipe terrain')
          }
          accent={isEventDay ? colors.success : tileAccent}
          highlight={isEventDay}
          onPress={() => open(secondaryA)}
        />
        ) : null}
        {showSecondaryB ? (
        <HubMediumTile
          icon={secondaryB.icon}
          label={secondaryBLabel}
          subtitle={secondaryBSub ?? (isEventDay ? 'Carte & promotion' : 'Carte officielle · promotion')}
          accent={tileAccent}
          highlight={false}
          onPress={() => open(secondaryB)}
        />
        ) : null}
      </View>
      ) : null}

      {showSupports ? (
      <PressableClean style={styles.toolsRow} onPress={() => open(supports)} pressedOpacity={0.92}>
        <InvoraIcon name="layers" size={18} color={tileAccent} />
        <Text style={styles.toolsTxt}>Supports · Cartes · billets · badges</Text>
        <InvoraIcon name="chevron-forward" size={16} color={colors.mutedForeground} />
      </PressableClean>
      ) : null}

      {showSales ? (
        <PressableClean style={styles.salesRow} onPress={() => open(sales!)} pressedOpacity={0.92}>
          <InvoraIcon name="cash" size={18} color={tileAccent} />
          <Text style={styles.salesTxt}>{salesSubtitle ?? 'Ventes · Revenus & encaissements'}</Text>
          <InvoraIcon name="chevron-forward" size={16} color={colors.mutedForeground} />
        </PressableClean>
      ) : null}

      <Text style={[styles.sectionLabel, { marginTop: spacing.sm }]}>Opérations</Text>
      <View style={styles.opsGrid}>
        {isCollaborative && canAccess('collaborateurs') ? (
          <HubCompactTile
            icon="briefcase"
            label="Collaborateurs"
            subtitle={collaboratorsSubtitle ?? 'Responsables · back-office'}
            onPress={() => openRoute('collaborateurs')}
          />
        ) : null}
        {canAccess('equipe') ? (
          <HubCompactTile
            icon={team.icon}
            label="Équipe"
            subtitle={teamSubtitle ?? 'Personnel terrain · badges'}
            onPress={() => open(team)}
          />
        ) : null}
        {canAccess('activite') ? (
          <HubCompactTile
            icon="pulse"
            label="Activité"
            subtitle={activitySubtitle ?? 'Journal · actions'}
            onPress={() => openRoute('activite')}
          />
        ) : null}
        {canAccess('statistiques') ? (
          <HubCompactTile
            icon={stats.icon}
            label="Statistiques"
            subtitle={statsSubtitle ?? 'Bilan · export'}
            onPress={() => open(stats)}
          />
        ) : null}
      </View>
    </View>
  );
}

function HubMediumTile({
  icon,
  label,
  subtitle,
  accent,
  highlight,
  onPress,
}: {
  icon: InvoraIconName;
  label: string;
  subtitle: string;
  accent: string;
  highlight?: boolean;
  onPress: () => void;
}) {
  return (
    <PressableClean
      style={[styles.mediumTile, highlight && { borderColor: `${accent}66`, backgroundColor: `${accent}08` }]}
      onPress={onPress}
      pressedOpacity={0.92}
    >
      <View style={[styles.mediumIcon, { borderColor: `${accent}44` }]}>
        <InvoraIcon name={icon} size={20} color={accent} />
      </View>
      <Text style={styles.mediumTitle}>{label}</Text>
      <Text style={styles.mediumSub} numberOfLines={2}>
        {subtitle}
      </Text>
    </PressableClean>
  );
}

function HubCompactTile({
  icon,
  label,
  subtitle,
  onPress,
}: {
  icon: InvoraIconName;
  label: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <PressableClean style={styles.compactTile} onPress={onPress} pressedOpacity={0.92}>
      <InvoraIcon name={icon} size={18} color={colors.mutedForeground} />
      <Text style={styles.compactTitle}>{label}</Text>
      <Text style={styles.compactSub} numberOfLines={2}>
        {subtitle}
      </Text>
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { marginBottom: spacing.md, gap: spacing.sm },
  sectionLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    color: colors.mutedForeground,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  pillar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
    minHeight: 88,
  },
  pillarIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillarCopy: { flex: 1, minWidth: 0, gap: 4 },
  pillarTitle: { fontFamily: fonts.sansSemiBold, fontSize: 17, color: colors.foreground },
  pillarSub: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, color: colors.mutedForeground },
  midRow: { flexDirection: 'row', gap: spacing.sm },
  mediumTile: {
    flex: 1,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.sm,
    minHeight: 108,
    gap: 6,
  },
  mediumIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface2,
  },
  mediumTitle: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  mediumSub: { fontFamily: fonts.sans, fontSize: 11, lineHeight: 15, color: colors.mutedForeground },
  salesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  salesTxt: { flex: 1, fontFamily: fonts.sansMedium, fontSize: 13, color: colors.foreground },
  toolsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  toolsTxt: { flex: 1, fontFamily: fonts.sansMedium, fontSize: 13, color: colors.foreground },
  opsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  compactTile: {
    width: '48%',
    flexGrow: 1,
    flexBasis: '46%',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: spacing.xs,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.sm,
    minHeight: 72,
  },
  compactTitle: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.foreground },
  compactSub: {
    fontFamily: fonts.sans,
    fontSize: 10,
    color: colors.mutedForeground,
    lineHeight: 14,
  },
}));
