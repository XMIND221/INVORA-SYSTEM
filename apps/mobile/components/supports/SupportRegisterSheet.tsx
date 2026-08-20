import { useQuery } from '@tanstack/react-query';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AddGuestPanel } from '@/components/invitations/AddGuestPanel';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import type { InvoraSupportSpec } from '@/lib/invora-support-catalog';
import { listEventGuests } from '@/services/inviter-guest.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  visible: boolean;
  eventId: string;
  support: InvoraSupportSpec | null;
  accent: string;
  onClose: () => void;
  onRegistered?: () => void;
};

/**
 * Enregistrement direct depuis Supports — type d'accès pré-sélectionné.
 * Flux pro : identité du format → formulaire compact → derniers inscrits.
 */
export function SupportRegisterSheet({
  visible,
  eventId,
  support,
  accent,
  onClose,
  onRegistered,
}: Props) {
  useTheme();
  const accessCode = support?.accessCode ?? 'standard';

  const guestsQuery = useQuery({
    queryKey: ['event-guests', eventId, accessCode],
    queryFn: async () => {
      const all = await listEventGuests(eventId);
      return all.filter((g) => g.accessTypeCode === accessCode.toLowerCase());
    },
    enabled: visible && !!eventId && !!support,
  });

  const guests = guestsQuery.data ?? [];

  if (!support) return null;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.wrap}>
          <View style={styles.header}>
            <View style={styles.headerCopy}>
              <SectionEyebrow>Enregistrement</SectionEyebrow>
              <Text style={styles.title}>{support.roleLabel}</Text>
              <Text style={styles.sub} numberOfLines={2}>
                {support.label} · Access Identity
              </Text>
            </View>
            <PressableClean onPress={onClose} style={styles.closeBtn} pressedOpacity={0.85}>
              <InvoraIcon name="close" size={22} color={colors.foreground} />
            </PressableClean>
          </View>

          <View style={styles.statsRow}>
            <Stat label="Inscrits" value={String(guests.length)} accent={accent} />
            <Stat label="Format" value={support.documentKind === 'ticket' ? 'Billet' : 'Pass'} accent={accent} />
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollBody}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            automaticallyAdjustKeyboardInsets
            contentInsetAdjustmentBehavior="automatic"
            showsVerticalScrollIndicator={false}
          >
            <AddGuestPanel
              eventId={eventId}
              defaultAccessCode={accessCode}
              registerOnly
              compact
              embedded
              hideTitle
              hideTypeChips
              onAdded={() => {
                void guestsQuery.refetch();
                onRegistered?.();
              }}
            />

            {guests.length > 0 ? (
              <View style={styles.listBlock}>
                <SectionEyebrow>{`Derniers inscrits · ${support.roleLabel}`}</SectionEyebrow>
                {guests.slice(0, 8).map((g) => (
                  <View key={g.id} style={styles.guestRow}>
                    <View style={[styles.avatar, { backgroundColor: `${accent}22` }]}>
                      <Text style={[styles.avatarTxt, { color: accent }]}>
                        {g.guestName
                          .split(/\s+/)
                          .map((p) => p[0] ?? '')
                          .join('')
                          .slice(0, 2)
                          .toUpperCase() || '?'}
                      </Text>
                    </View>
                    <View style={styles.guestBody}>
                      <Text style={styles.guestName} numberOfLines={1}>
                        {g.guestName}
                      </Text>
                      <Text style={styles.guestMeta} numberOfLines={1}>
                        {g.phone || g.email || g.statusLabel}
                      </Text>
                    </View>
                    <Text style={styles.guestStatus}>{g.statusLabel}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.emptyHint}>
                Aucun inscrit sur {support.roleLabel} — ajoutez la première personne ci-dessus.
              </Text>
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent: string }) {
  useTheme();
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, { color: accent }]} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  flex: { flex: 1, backgroundColor: colors.background },
  wrap: { flex: 1, padding: spacing.md, gap: spacing.md },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  headerCopy: { flex: 1, gap: 4 },
  title: { fontFamily: fonts.serif, fontSize: 24, color: colors.foreground },
  sub: { fontFamily: fonts.sans, fontSize: 13, color: colors.mutedForeground },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsRow: { flexDirection: 'row', gap: spacing.sm },
  stat: {
    flex: 1,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    padding: spacing.sm,
    gap: 2,
  },
  statLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  statValue: { fontFamily: fonts.sansSemiBold, fontSize: 16 },
  scroll: { flex: 1 },
  scrollBody: { gap: spacing.md, paddingBottom: spacing.xl },
  listBlock: { gap: spacing.sm },
  guestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 8,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarTxt: { fontFamily: fonts.sansSemiBold, fontSize: 11 },
  guestBody: { flex: 1, minWidth: 0, gap: 2 },
  guestName: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  guestMeta: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  guestStatus: { fontFamily: fonts.sansMedium, fontSize: 11, color: colors.mutedForeground },
  emptyHint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.mutedForeground,
    textAlign: 'center',
    paddingVertical: spacing.md,
  },
}));
