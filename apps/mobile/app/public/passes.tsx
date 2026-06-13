import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { DigitalPassCard } from '@/components/public/DigitalPassCard';
import { PublicBackLink } from '@/components/public/PublicBackLink';
import { PressableClean } from '@/components/PressableClean';
import { Screen } from '@/components/Screen';
import { CtaButton } from '@/components/ux/CtaButton';
import { EmptyState } from '@/components/states/EmptyState';
import { LoadingState } from '@/components/states/LoadingState';
import { useGuestPasses } from '@/hooks/useGuestPasses';
import { passLookupHref } from '@/lib/digital-pass-display';
import type { DigitalPass } from '@/types/digital-pass';
import { colors, fonts, spacing } from '@/constants/theme';

export default function PublicPassesScreen() {
  const router = useRouter();
  const passesQuery = useGuestPasses();

  const openPass = useCallback(
    (pass: DigitalPass) => {
      router.push(passLookupHref(pass) as never);
    },
    [router],
  );

  return (
    <Screen
      title="Mes accès"
      description="Passes enregistrés sur cet appareil — disponibles hors ligne."
      scroll={false}
    >
      <PublicBackLink />
      {passesQuery.isLoading ? <LoadingState skeleton count={2} /> : null}

      {!passesQuery.isLoading && (passesQuery.data?.length ?? 0) === 0 ? (
        <EmptyState
          icon="wallet-outline"
          title="Aucun accès enregistré"
          description="Entrez un code invitation ou billet pour sauvegarder votre pass ici."
          actionLabel="Entrer un code"
          onAction={() => router.push('/public/pass' as never)}
        />
      ) : null}

      {passesQuery.data && passesQuery.data.length > 0 ? (
        <>
          <Text style={styles.hint}>
            {passesQuery.data.length} accès sur cet appareil · touchez pour ouvrir le QR
          </Text>
          <FlatList
            data={passesQuery.data}
            keyExtractor={(item) => item.passId}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <PressableClean onPress={() => openPass(item)} pressedOpacity={0.94}>
                <DigitalPassCard pass={item} variant="compact" />
              </PressableClean>
            )}
          />
        </>
      ) : null}

      <View style={styles.footer}>
        <CtaButton
          label="Ajouter un accès"
          variant="secondary"
          onPress={() => router.push('/public/pass' as never)}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hint: {
    marginBottom: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  list: { gap: spacing.sm, paddingBottom: spacing.md },
  footer: { marginTop: spacing.sm },
});
