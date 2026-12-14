import { Redirect, Stack } from 'expo-router';
import { colors } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { showEstablishmentSurfaces } from '@/lib/invora-v1';

export default function ExplorerLayout() {
  useTheme();
  if (!showEstablishmentSurfaces()) return <Redirect href="/(tabs)/accueil" />;
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: colors.bgBase, flex: 1 },
        freezeOnBlur: true,
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="place/[placeId]" />
      <Stack.Screen name="etablissement/[eventId]" />
      <Stack.Screen name="etablissement/checkout/index" />
      <Stack.Screen name="etablissement/checkout/[offerId]" />
    </Stack>
  );
}
