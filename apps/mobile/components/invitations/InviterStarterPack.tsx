import { useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { CtaButton } from '@/components/ux/CtaButton';
import { guestRolesForCategory } from '@/lib/category-access-profiles';
import { normalizeCategorySlug, type CreativeCategorySlug } from '@/lib/creative-categories';
import { accessRoleMeta } from '@/lib/access-role-meta';
import { createStarterAccessPack } from '@/services/inviter-guest.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  categorySlug?: CreativeCategorySlug | string | null;
  activeCodes: string[];
  onCreated: () => void;
};

export function InviterStarterPack({ eventId, categorySlug, activeCodes, onCreated }: Props) {
  useTheme();
  const [busy, setBusy] = useState(false);
  const slug = normalizeCategorySlug(String(categorySlug ?? 'entreprise'));
  const packRoles = useMemo(() => guestRolesForCategory('inviter', slug), [slug]);
  const missing = packRoles.filter((r) => !activeCodes.includes(r.code));

  if (missing.length === 0) return null;

  async function handleCreatePack() {
    setBusy(true);
    try {
      await createStarterAccessPack(eventId, slug);
      onCreated();
      Alert.alert(
        'Accès créés',
        `${missing.map((r) => r.label).join(', ')} — ajustez les quantités si besoin.`,
      );
    } catch (e) {
      Alert.alert('Création impossible', e instanceof Error ? e.message : 'Réessayez.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Modèles d'accès</Text>
      <Text style={styles.hint}>
        Active les types recommandés pour votre catégorie — quantités par défaut, modifiables ensuite.
      </Text>
      <View style={styles.chips}>
        {packRoles.map((role) => {
          const v = accessRoleMeta(role.code);
          const done = activeCodes.includes(role.code);
          return (
            <View
              key={role.code}
              style={[styles.chip, { backgroundColor: v.soft, opacity: done ? 0.45 : 1 }]}
            >
              <Text style={[styles.chipText, { color: v.accent }]}>{role.label.toUpperCase()}</Text>
            </View>
          );
        })}
      </View>
      <CtaButton
        label={`Créer ${missing.length} type${missing.length > 1 ? 's' : ''} manquant${missing.length > 1 ? 's' : ''}`}
        variant="secondary"
        onPress={() => void handleCreatePack()}
        disabled={busy}
      />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  title: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.foreground },
  hint: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.mutedForeground },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  chip: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radius.pill },
  chipText: { fontFamily: fonts.sansSemiBold, fontSize: 11, letterSpacing: 0.5, textTransform: 'uppercase' },
}));
