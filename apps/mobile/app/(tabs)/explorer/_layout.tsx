import { Stack } from 'expo-router';
import { colors } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export default function ExplorerLayout() {
  useTheme();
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
