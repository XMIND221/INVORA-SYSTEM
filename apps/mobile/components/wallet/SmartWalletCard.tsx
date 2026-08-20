import { memo, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { OfficialAccessPass } from '@/components/access-identity/OfficialAccessPass';
import { EventCountdown } from '@/components/wallet/EventCountdown';
import { WalletStatusBadge } from '@/components/wallet/WalletStatusBadge';
import {
  accessPassLiveFromWallet,
  accessPassTypeFromLabel,
} from '@/lib/access-identity/from-pass';
import { getSmartWalletStatus, inferPassVisualType, PASS_THEMES } from '@/lib/wallet-premium';
import type { StyleKit } from '@/lib/style-kits/types';
import type { WalletAccess } from '@/types/wallet';
import { fonts, radius, spacing } from '@/constants/theme';
import { InvoraIcon } from '@/components/ux/InvoraIcon';

export const SmartWalletCard = memo(function SmartWalletCard({
  access,
  onPress,
  variant = 'compact',
  featured = false,
  styleKit: _styleKit,
}: {
  access: WalletAccess;
  onPress?: () => void;
  variant?: 'compact' | 'full' | 'hero';
  featured?: boolean;
  styleKit?: StyleKit;
}) {
  const passType = accessPassTypeFromLabel(access.accessTypeLabel || access.accessType || '');
  const visualHint = inferPassVisualType(access);
  const theme = PASS_THEMES[visualHint];
  const smartStatus = getSmartWalletStatus(access);
  const live = useMemo(() => accessPassLiveFromWallet(access), [access]);

  if (variant === 'full' || variant === 'hero') {
    return (
      <View style={[styles.fullWrap, featured && styles.heroWrap]}>
        <OfficialAccessPass
          type={passType}
          live={live}
          size={variant === 'hero' ? 'lg' : 'md'}
        />
        <View style={styles.fullMeta}>
          <View style={styles.fullHeader}>
            <View style={styles.typeRow}>
              <InvoraIcon name={theme.icon} size={14} color={theme.accent} />
              <Text style={[styles.typeBadge, { color: theme.accent }]}>{theme.badge}</Text>
            </View>
            <WalletStatusBadge status={smartStatus} />
          </View>
          <EventCountdown eventDate={access.eventDate} />
          <Text style={styles.code}>{access.accessCode}</Text>
          {access.organizerName ? (
            <Text style={styles.organizer}>Organisateur · {access.organizerName}</Text>
          ) : null}
        </View>
      </View>
    );
  }

  const content = (
    <View style={styles.compactShell}>
      <OfficialAccessPass type={passType} live={live} size="sm" />
      <View style={styles.compactFooter}>
        <WalletStatusBadge status={smartStatus} />
        <Text style={styles.accessCode}>{access.accessCode}</Text>
      </View>
    </View>
  );

  if (onPress) {
    return (
      <PressableClean onPress={onPress} style={styles.pressable} pressedOpacity={0.94}>
        {content}
      </PressableClean>
    );
  }

  return content;
});

const styles = StyleSheet.create({
  pressable: { marginBottom: spacing.sm },
  compactShell: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: '#0A0A0A',
    alignItems: 'center',
    paddingTop: spacing.sm,
  },
  compactFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  accessCode: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1,
    color: 'rgba(255,255,255,0.55)',
  },
  fullWrap: {
    alignItems: 'center',
    gap: spacing.md,
  },
  heroWrap: {
    paddingVertical: spacing.sm,
  },
  fullMeta: {
    width: '100%',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  fullHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  typeRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  typeBadge: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  code: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    letterSpacing: 1.4,
    color: 'rgba(255,255,255,0.75)',
  },
  organizer: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
  },
});
