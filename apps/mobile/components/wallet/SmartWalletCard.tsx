import { memo, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { BuyerPassView } from '@/components/wallet/BuyerPassView';
import { EventCountdown } from '@/components/wallet/EventCountdown';
import { WalletStatusBadge } from '@/components/wallet/WalletStatusBadge';
import { isVenueVisitorAccess } from '@/lib/venue-visitor-pass/from-wallet';
import { getSmartWalletStatus, inferPassVisualType, PASS_THEMES } from '@/lib/wallet-premium';
import type { StyleKit } from '@/lib/style-kits/types';
import type { WalletAccess } from '@/types/wallet';
import { fonts, radius, spacing, colors, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { fetchLiveEntryQr } from '@/services/access-cancellation.service';

export const SmartWalletCard = memo(function SmartWalletCard({
  access,
  onPress,
  variant = 'compact',
  featured = false,
  styleKit: _styleKit,
  qrOverride,
  startFlipped,
}: {
  access: WalletAccess;
  onPress?: () => void;
  variant?: 'compact' | 'full' | 'hero';
  featured?: boolean;
  styleKit?: StyleKit;
  qrOverride?: string | null;
  startFlipped?: boolean;
}) {
  useTheme();
  const [liveQr, setLiveQr] = useState<string | null>(null);
  const [allowStaticQr, setAllowStaticQr] = useState(false);
  useEffect(() => {
    if (qrOverride) return;
    let stop = false;
    setLiveQr(null);
    setAllowStaticQr(false);
    const load = async () => {
      const result = await fetchLiveEntryQr(access.publicToken);
      if (stop) return;
      if (result.kind === 'live') {
        setLiveQr(result.payload);
        setAllowStaticQr(false);
        return;
      }
      if (result.kind === 'legacy') {
        setLiveQr(null);
        setAllowStaticQr(true);
        return;
      }
      if (result.kind === 'hidden') {
        setLiveQr(null);
        setAllowStaticQr(false);
        return;
      }
      setAllowStaticQr(false);
    };
    void load();
    const timer = setInterval(() => void load(), 60_000);
    return () => {
      stop = true;
      clearInterval(timer);
    };
  }, [access.publicToken, qrOverride]);
  const shownQr = qrOverride ?? liveQr;
  const blockStaticQr = !qrOverride && !shownQr && !allowStaticQr;
  const visualHint = inferPassVisualType(access);
  const theme = PASS_THEMES[visualHint];
  const smartStatus = getSmartWalletStatus(access);
  const venue = isVenueVisitorAccess(access);
  const size = variant === 'hero' ? 'lg' : variant === 'full' ? 'md' : 'sm';
  const pass = (
    <BuyerPassView
      access={access}
      size={size}
      qrOverride={shownQr}
      blockStaticQr={blockStaticQr}
      startFlipped={startFlipped}
    />
  );

  if (variant === 'full' || variant === 'hero') {
    return (
      <View style={[styles.fullWrap, featured && styles.heroWrap]}>
        {pass}
        <View style={styles.fullMeta}>
          <View style={styles.fullHeader}>
            <View style={styles.typeRow}>
              <InvoraIcon name={theme.icon} size={14} color={theme.accent} />
              <Text style={[styles.typeBadge, { color: theme.accent }]}>
                {venue ? 'Accès visiteur' : theme.badge}
              </Text>
            </View>
            <WalletStatusBadge status={smartStatus} />
          </View>
          <EventCountdown eventDate={access.eventDate} />
          <Text style={styles.code}>{access.accessCode}</Text>
          {access.organizerName ? (
            <Text style={styles.organizer}>
              {venue ? 'Établissement' : 'Organisateur'} · {access.organizerName}
            </Text>
          ) : null}
        </View>
      </View>
    );
  }

  const content = (
    <View style={styles.compactShell}>
      {pass}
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

const styles = createThemedStyles(() => ({
  pressable: { marginBottom: spacing.sm },
  compactShell: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgBase,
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
    color: colors.textMuted,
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
    color: colors.textSecondary,
  },
  organizer: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
  },
}));
