import { Stack } from 'expo-router';
import { colors } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export default function PublicLayout() {
  useTheme();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: 'fade',
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="pass" />
      <Stack.Screen name="passes" />
      <Stack.Screen name="access" />
      <Stack.Screen name="claim" />
      <Stack.Screen name="ticket" />
      <Stack.Screen name="scanner" />
      <Stack.Screen name="team" />
      <Stack.Screen name="collaborate" />
      <Stack.Screen name="partner" />
      <Stack.Screen name="parrainage" />
      <Stack.Screen name="profile/[slug]" />
    </Stack>
  );
}
