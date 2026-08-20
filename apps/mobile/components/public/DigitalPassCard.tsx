import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { OfficialAccessPass } from '@/components/access-identity/OfficialAccessPass';
import {
  accessPassLiveFromDigitalPass,
  accessPassTypeFromLabel,
} from '@/lib/access-identity/from-pass';
import { formatPassStatus } from '@/lib/digital-pass-display';
import { toScannableQr } from '@/lib/qr-payload';
import type { DigitalPass, DigitalPassType } from '@/types/digital-pass';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const PASS_LABELS: Record<DigitalPassType, string> = {
  INVITATION: 'Invitation',
  BILLET: 'Billet',
  VIP: 'VIP',
  PARTENAIRE: 'Partenaire',
  STAFF: 'Staff',
  MEDIA: 'Média',
};

const STATUS_COLORS: Record<string, string> = {
  active: colors.success,
  used: colors.warning,
  expired: colors.warning,
  cancelled: colors.danger,
  pending: colors.mutedForeground,
};

function formatDate(iso: string | null) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

type Props = {
  pass: DigitalPass;
  variant?: 'compact' | 'full';
  showQr?: boolean;
};

/**
 * Carte d'accès digitale — rendu officiel Access Identity Studio
 * (cover dynamique = couverture événement, QR + données live).
 */
export function DigitalPassCard({ pass, variant = 'full', showQr = true }: Props) {
  useTheme();
  const accent = STATUS_COLORS[pass.status] ?? colors.mutedForeground;
  const statusLabel = formatPassStatus(pass.status);
  const typeLabel = PASS_LABELS[pass.passType] ?? pass.passType;
  const qrValue =
    toScannableQr(pass.qrPayload || pass.reference || pass.publicToken) ||
    pass.reference ||
    pass.publicToken;

  const passType = useMemo(
    () => accessPassTypeFromLabel(pass.accessTypeLabel || pass.passType),
    [pass.accessTypeLabel, pass.passType],
  );
  const live = useMemo(() => accessPassLiveFromDigitalPass(pass), [pass]);

  if (variant === 'compact') {
    return (
      <View style={[styles.compactCard]}>
        <View style={styles.compactTop}>
          <View style={styles.compactLeft}>
            <Text style={styles.compactEyebrow}>{typeLabel}</Text>
            <Text style={styles.compactTitle} numberOfLines={1}>
              {pass.event.title}
            </Text>
            <Text style={styles.compactMeta}>
              {formatDate(pass.event.startsAt)} · {pass.accessTypeLabel}
            </Text>
          </View>
          {showQr ? (
            <View style={styles.miniQr}>
              <QRCode value={qrValue} size={52} backgroundColor="#fff" color="#080808" />
            </View>
          ) : null}
        </View>
        <View style={styles.compactFooter}>
          <View style={[styles.statusDot, { backgroundColor: accent }]} />
          <Text style={[styles.statusText, { color: accent }]}>{statusLabel}</Text>
          <Text style={styles.accessCode}>{pass.reference}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.fullWrap}>
      <OfficialAccessPass type={passType} live={live} size="lg" />
      <Text style={styles.ref}>{pass.reference}</Text>
      <Text style={styles.sig}>SIG · {pass.signature.slice(0, 12)}…</Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  fullWrap: { width: '100%', alignItems: 'center', gap: spacing.sm },
  ref: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    letterSpacing: 1.2,
    color: colors.foreground,
  },
  sig: {
    fontFamily: fonts.sans,
    fontSize: 10,
    color: colors.mutedForeground,
  },
  compactCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  compactTop: {
    flexDirection: 'row',
    padding: spacing.md,
    gap: spacing.sm,
  },
  compactLeft: { flex: 1 },
  compactEyebrow: {
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
  },
  compactTitle: {
    marginTop: 2,
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: colors.foreground,
  },
  compactMeta: {
    marginTop: 2,
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  miniQr: {
    padding: 4,
    backgroundColor: '#fff',
    borderRadius: radius.sm,
  },
  compactFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontFamily: fonts.sansMedium, fontSize: 12, textTransform: 'capitalize' },
  accessCode: {
    marginLeft: 'auto',
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    color: colors.mutedForeground,
  },
}));
