import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { memo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import QRCode from 'react-native-qrcode-svg';
import { EventCountdown } from '@/components/wallet/EventCountdown';
import { WalletStatusBadge } from '@/components/wallet/WalletStatusBadge';
import {
  PASS_THEMES,
  getSmartWalletStatus,
  inferPassVisualType,
} from '@/lib/wallet-premium';
import type { StyleKit } from '@/lib/style-kits/types';
import { StyleKitOrnamentLayer } from '@/components/creative/ornaments/StyleKitOrnaments';
import type { WalletAccess } from '@/types/wallet';
import { fonts, radius, shadows, spacing } from '@/constants/theme';

function formatDate(iso?: string) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const SmartWalletCard = memo(function SmartWalletCard({
  access,
  onPress,
  variant = 'compact',
  featured = false,
  styleKit,
}: {
  access: WalletAccess;
  onPress?: () => void;
  variant?: 'compact' | 'full' | 'hero';
  featured?: boolean;
  styleKit?: StyleKit;
}) {
  const passType = inferPassVisualType(access);
  const baseTheme = PASS_THEMES[passType];
  const theme = styleKit
    ? {
        ...baseTheme,
        gradient: [styleKit.palette.primary, `${styleKit.palette.primary}CC`, '#0A0A0A'] as [string, string, string],
        accent: styleKit.palette.accent,
      }
    : baseTheme;
  const smartStatus = getSmartWalletStatus(access);
  const qrValue = access.qrCode || access.accessCode || access.accessId;

  if (variant === 'full' || variant === 'hero') {
    const card = (
      <View style={[styles.fullWrap, featured && styles.heroWrap]}>
        <LinearGradient colors={theme.gradient} style={styles.fullCard}>
          {styleKit ? <StyleKitOrnamentLayer kit={styleKit} width={360} height={520} /> : null}
          {access.eventCoverUrl ? (
            <Image source={{ uri: access.eventCoverUrl }} style={styles.cover} resizeMode="cover" />
          ) : null}
          <View style={styles.fullOverlay}>
            <View style={styles.fullHeader}>
              <View style={styles.typeRow}>
                <Ionicons
                  name={theme.icon as keyof typeof Ionicons.glyphMap}
                  size={14}
                  color={theme.accent}
                />
                <Text style={[styles.typeBadge, { color: theme.accent }]}>{theme.badge}</Text>
              </View>
              <WalletStatusBadge status={smartStatus} />
            </View>
            <Text style={styles.serifTitle} numberOfLines={2}>
              {access.eventTitle}
            </Text>
            <Text style={styles.meta}>{formatDate(access.eventDate)}</Text>
            {access.eventLocation ? <Text style={styles.meta}>{access.eventLocation}</Text> : null}
            <EventCountdown eventDate={access.eventDate} />
            <View style={styles.qrWrap}>
              <QRCode value={qrValue} size={variant === 'hero' ? 180 : 210} backgroundColor="#fff" color="#080808" />
            </View>
            <Text style={styles.code}>{access.accessCode}</Text>
            <Text style={styles.holder}>{access.holderName}</Text>
            {access.organizerName ? (
              <Text style={styles.organizer}>Organisateur · {access.organizerName}</Text>
            ) : null}
          </View>
        </LinearGradient>
      </View>
    );
    return card;
  }

  const content = (
    <LinearGradient colors={theme.gradient} style={[styles.compactCard, shadows.card]}>
      {access.eventCoverUrl ? (
        <Image source={{ uri: access.eventCoverUrl }} style={styles.compactCover} resizeMode="cover" />
      ) : null}
      <View style={styles.compactBody}>
        <View style={styles.compactTop}>
          <View style={styles.compactLeft}>
            <View style={styles.typeRow}>
              <Ionicons
                name={theme.icon as keyof typeof Ionicons.glyphMap}
                size={12}
                color={theme.accent}
              />
              <Text style={[styles.compactEyebrow, { color: theme.accent }]}>{theme.badge}</Text>
            </View>
            <Text style={styles.compactTitle} numberOfLines={1}>
              {access.eventTitle}
            </Text>
            <Text style={styles.compactMeta}>{formatDate(access.eventDate)}</Text>
            <EventCountdown eventDate={access.eventDate} />
          </View>
          <View style={styles.miniQr}>
            <QRCode value={qrValue} size={54} backgroundColor="#fff" color="#080808" />
          </View>
        </View>
        <View style={styles.compactFooter}>
          <WalletStatusBadge status={smartStatus} />
          <Text style={styles.accessCode}>{access.accessCode}</Text>
        </View>
      </View>
    </LinearGradient>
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
  compactCard: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  compactCover: { width: '100%', height: 80, opacity: 0.85 },
  compactBody: { padding: spacing.md },
  compactTop: { flexDirection: 'row', gap: spacing.md },
  compactLeft: { flex: 1, minWidth: 0, gap: 4 },
  typeRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  compactEyebrow: {
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    fontFamily: fonts.sansMedium,
  },
  compactTitle: {
    fontSize: 17,
    fontFamily: fonts.sansSemiBold,
    color: '#fff',
  },
  compactMeta: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.65)',
    fontFamily: fonts.sans,
  },
  miniQr: {
    padding: 4,
    backgroundColor: '#fff',
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  compactFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  accessCode: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.5)',
    fontFamily: fonts.sans,
  },
  fullWrap: { marginVertical: spacing.sm },
  heroWrap: { marginBottom: spacing.md },
  fullCard: {
    borderRadius: radius.xl,
    overflow: 'hidden',
    minHeight: 380,
  },
  cover: { ...StyleSheet.absoluteFillObject, opacity: 0.35 },
  fullOverlay: { padding: spacing.lg, paddingTop: spacing.xl },
  fullHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  typeBadge: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  serifTitle: {
    marginTop: spacing.md,
    fontFamily: fonts.serif,
    fontSize: 28,
    lineHeight: 34,
    color: '#fff',
  },
  meta: {
    marginTop: 4,
    fontFamily: fonts.sans,
    fontSize: 13,
    color: 'rgba(255,255,255,0.72)',
  },
  qrWrap: {
    marginTop: spacing.lg,
    alignSelf: 'center',
    padding: spacing.md,
    backgroundColor: '#fff',
    borderRadius: radius.md,
  },
  code: {
    marginTop: spacing.md,
    textAlign: 'center',
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    letterSpacing: 1.2,
    color: '#fff',
  },
  holder: {
    textAlign: 'center',
    marginTop: spacing.xs,
    fontSize: 12,
    color: 'rgba(255,255,255,0.55)',
    fontFamily: fonts.sans,
  },
  organizer: {
    textAlign: 'center',
    marginTop: 4,
    fontSize: 11,
    color: 'rgba(255,255,255,0.4)',
    fontFamily: fonts.sans,
  },
});
