import { Stack } from 'expo-router';
import { colors } from '@/constants/theme';

export default function PublicLayout() {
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
      <Stack.Screen name="ticket" />
      <Stack.Screen name="scanner" />
      <Stack.Screen name="team" />
      <Stack.Screen name="partner" />
      <Stack.Screen name="profile/[slug]" />
    </Stack>
  );
}
