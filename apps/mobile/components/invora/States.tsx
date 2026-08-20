import { Link, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { Universe } from '@/lib/invora-mock';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIon, type InvoraIonName } from './IconSymbol';
import { IconWell } from './Primitives';

export function EventOsMenuRow({
  icon,
  title,
  subtitle,
  href,
  universe,
  badge,
}: {
  icon: InvoraIonName | string;
  title: string;
  subtitle?: string;
  href: Href;
  universe?: Universe;
  badge?: ReactNode;
}) {
  useTheme();
  return (
    <Link href={href} asChild>
      <Pressable style={styles.row}>
        <IconWell icon={icon as never} universe={universe} size="sm" />
        <View style={styles.rowText}>
          <Text style={styles.rowTitle} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.rowSub} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {badge}
        <InvoraIon name="chevronRight" size={16} color={colors.mutedForeground} />
      </Pressable>
    </Link>
  );
}

export function EmptyState({
  icon = 'inbox',
  title,
  hint,
  action,
}: {
  icon?: string;
  title: string;
  hint?: string;
  action?: ReactNode;
}) {
  useTheme();
  return (
    <View style={styles.center}>
      <View style={styles.iconBox}>
        <InvoraIon name={icon as never} size={24} color={colors.mutedForeground} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      {hint ? <Text style={styles.emptyHint}>{hint}</Text> : null}
      {action}
    </View>
  );
}

export function ErrorState({
  message = 'Une erreur est survenue',
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <View style={styles.center}>
      <View style={[styles.iconBox, styles.errorBox]}>
        <InvoraIon name="alert" size={24} color={colors.destructive} />
      </View>
      <Text style={styles.emptyTitle}>Oups</Text>
      <Text style={styles.emptyHint}>{message}</Text>
      {onRetry ? (
        <CtaButton label="Réessayer" onPress={onRetry} variant="secondary" />
      ) : null}
    </View>
  );
}

export function OfflineState({ onRetry }: { onRetry?: () => void }) {
  return (
    <View style={styles.center}>
      <View style={[styles.iconBox, styles.offlineBox]}>
        <InvoraIon name="wifiOff" size={24} color={colors.warning} />
      </View>
      <Text style={styles.emptyTitle}>Hors ligne</Text>
      <Text style={styles.emptyHint}>Vérifiez votre connexion pour continuer.</Text>
      {onRetry ? (
        <CtaButton label="Réessayer" onPress={onRetry} variant="secondary" />
      ) : null}
    </View>
  );
}

export function SkeletonCard({ h = 96, style }: { h?: number; style?: object }) {
  useTheme();
  return <View style={[styles.skeleton, { height: h }, style]} />;
}

export function LoadingState({ variant = 'list' }: { variant?: 'list' | 'hub' | 'wallet' }) {
  useTheme();
  if (variant === 'hub') {
    return (
      <View style={styles.loadingPad}>
        <SkeletonCard h={260} />
        <SkeletonCard h={120} style={styles.gap} />
        <View style={styles.hRow}>
          <SkeletonCard h={180} style={styles.doorSkel} />
          <SkeletonCard h={180} style={styles.doorSkel} />
        </View>
        <SkeletonCard h={80} style={styles.gap} />
      </View>
    );
  }
  if (variant === 'wallet') {
    return (
      <View style={styles.loadingPad}>
        <SkeletonCard h={140} style={styles.gap} />
        <SkeletonCard h={140} style={styles.gap} />
        <SkeletonCard h={140} />
      </View>
    );
  }
  return (
    <View style={styles.loadingPad}>
      <SkeletonCard h={48} style={styles.gap} />
      <SkeletonCard h={100} style={styles.gap} />
      <SkeletonCard h={100} style={styles.gap} />
      <SkeletonCard h={100} />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  rowText: { flex: 1, minWidth: 0 },
  rowTitle: { fontSize: 14, fontWeight: '600', color: colors.foreground },
  rowSub: { fontSize: 12, color: colors.mutedForeground, marginTop: 2 },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 48,
    gap: 12,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBox: { backgroundColor: 'rgba(239,68,68,0.15)' },
  offlineBox: { backgroundColor: colors.surface2 },
  emptyTitle: {
    fontFamily: fonts.serifItalic,
    fontSize: 20,
    color: colors.foreground,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  emptyHint: {
    fontSize: 14,
    color: colors.mutedForeground,
    textAlign: 'center',
    maxWidth: 280,
  },
  skeleton: {
    width: '100%',
    borderRadius: 16,
    backgroundColor: colors.surface2,
    opacity: 0.7,
  },
  loadingPad: { paddingHorizontal: 20, paddingTop: 16, width: '100%' },
  gap: { marginTop: 16 },
  hRow: { flexDirection: 'row', gap: 12, marginTop: 16 },
  doorSkel: { width: '78%' as unknown as number, flexShrink: 0 },
}));
