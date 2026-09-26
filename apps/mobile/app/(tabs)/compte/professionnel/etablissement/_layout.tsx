import { Redirect, Stack } from 'expo-router';
import { LoadingState } from '@/components/states/LoadingState';
import { useVenueAccessGate } from '@/hooks/useVenueAccessGate';
import { colors } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

/** Stack établissement — accès réservé au dossier pro approuvé. */
export default function EtablissementLayout() {
  useTheme();
  const gate = useVenueAccessGate();

  if (gate.status === 'loading') {
    return <LoadingState message="Vérification de l’espace établissement…" />;
  }

  if (gate.status === 'redirect') {
    return <Redirect href={gate.href as never} />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen
        name="modifier"
        options={{ contentStyle: { backgroundColor: colors.bgBase } }}
      />
    </Stack>
  );
}
