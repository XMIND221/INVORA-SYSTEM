import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import type { DigitalPass, DigitalPassType } from '@/types/digital-pass';
import { formatPassStatus } from '@/lib/digital-pass-display';
import type { StyleKit } from '@/lib/style-kits/types';
import { StyleKitOrnamentLayer } from '@/components/creative/ornaments/StyleKitOrnaments';
import { colors, fonts, radius, shadows, spacing } from '@/constants/theme';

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
  styleKit?: StyleKit;
};

export function DigitalPassCard({ pass, variant = 'full', showQr = true, styleKit }: Props) {
  const accent = styleKit?.palette.accent ?? STATUS_COLORS[pass.status] ?? colors.mutedForeground;
  const statusLabel = formatPassStatus(pass.status);
  const typeLabel = PASS_LABELS[pass.passType] ?? pass.passType;
  const qrValue = pass.qrPayload || pass.reference || pass.publicToken;

  if (variant === 'compact') {
    return (
      <View style={[styles.compactCard, shadows.card]}>
        {pass.event.coverUrl ? (
          <Image source={{ uri: pass.event.coverUrl }} style={styles.compactCover} resizeMode="cover" />
        ) : null}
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

  const cardGradient = styleKit
    ? [styleKit.palette.primary, `${styleKit.palette.primary}DD`, '#09090b']
    : ['#1c1c1e', '#111114', '#09090b'];

  return (
    <View style={styles.fullWrap}>
      <LinearGradient colors={cardGradient as [string, string, ...string[]]} style={styles.fullCard}>
        {pass.event.coverUrl ? (
          <Image source={{ uri: pass.event.coverUrl }} style={styles.cover} resizeMode="cover" />
        ) : (
          <View style={styles.coverPlaceholder} />
        )}
        <View style={styles.fullOverlay}>
          {styleKit ? <StyleKitOrnamentLayer kit={styleKit} width={360} height={640} /> : null}
          <View style={styles.fullHeader}>
            <Text style={styles.brand}>INVORA PASS</Text>
            <View style={[styles.badge, { borderColor: accent }]}>
              <Text style={[styles.badgeText, { color: accent }]}>{typeLabel}</Text>
            </View>
          </View>
          <Text style={styles.serifTitle} numberOfLines={2}>
            {pass.event.title}
          </Text>
          <Text style={styles.meta}>{formatDate(pass.event.startsAt)}</Text>
          {pass.event.location ? <Text style={styles.meta}>{pass.event.location}</Text> : null}
          <Text style={styles.organizer}>Organisateur · {pass.event.organizerName}</Text>
          <View style={styles.infoRow}>
            <View>
              <Text style={styles.infoLabel}>Titulaire</Text>
              <Text style={styles.infoValue}>{pass.holderName}</Text>
            </View>
            <View>
              <Text style={styles.infoLabel}>Accès</Text>
              <Text style={styles.infoValue}>{pass.accessTypeLabel}</Text>
            </View>
          </View>
          {showQr ? (
            <View style={styles.qrWrap}>
              <QRCode value={qrValue} size={196} backgroundColor="#fff" color="#080808" />
            </View>
          ) : null}
          <Text style={styles.ref}>{pass.reference}</Text>
          <Text style={styles.sig}>SIG · {pass.signature.slice(0, 12)}…</Text>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  fullWrap: { width: '100%' },
  fullCard: {
    borderRadius: radius.xl,
    overflow: 'hidden',
    minHeight: 420,
  },
  cover: { ...StyleSheet.absoluteFillObject, opacity: 0.35 },
  coverPlaceholder: { ...StyleSheet.absoluteFillObject, backgroundColor: '#1a1a1a' },
  fullOverlay: { padding: spacing.lg, paddingTop: spacing.xl },
  fullHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brand: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 2,
    color: 'rgba(255,255,255,0.7)',
  },
  badge: {
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  badgeText: { fontFamily: fonts.sansSemiBold, fontSize: 11 },
  serifTitle: {
    marginTop: spacing.md,
    fontFamily: fonts.serif,
    fontSize: 26,
    lineHeight: 32,
    color: '#fff',
  },
  meta: {
    marginTop: 6,
    fontFamily: fonts.sans,
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
  },
  organizer: {
    marginTop: 4,
    fontFamily: fonts.sans,
    fontSize: 12,
    color: 'rgba(255,255,255,0.55)',
  },
  infoRow: {
    marginTop: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  infoLabel: {
    fontFamily: fonts.sans,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.45)',
  },
  infoValue: {
    marginTop: 2,
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: '#fff',
  },
  qrWrap: {
    marginTop: spacing.lg,
    alignSelf: 'center',
    padding: spacing.md,
    backgroundColor: '#fff',
    borderRadius: radius.md,
  },
  ref: {
    marginTop: spacing.md,
    textAlign: 'center',
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    letterSpacing: 1.2,
    color: '#fff',
  },
  sig: {
    marginTop: 4,
    textAlign: 'center',
    fontFamily: fonts.sans,
    fontSize: 10,
    color: 'rgba(255,255,255,0.35)',
  },
  compactCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  compactCover: { width: '100%', height: 72 },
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
});
