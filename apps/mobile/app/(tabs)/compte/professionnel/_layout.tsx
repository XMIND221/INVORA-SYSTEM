import { Redirect, Stack } from 'expo-router';
import { colors } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { showEstablishmentSurfaces } from '@/lib/invora-v1';

export default function ProfessionnelLayout() {
  useTheme();
  if (!showEstablishmentSurfaces()) return <Redirect href="/(tabs)/accueil" />;
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="demande" />
      <Stack.Screen name="etablissement" />
    </Stack>
  );
}
