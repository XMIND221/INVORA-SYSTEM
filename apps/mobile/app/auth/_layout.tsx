import { Stack } from 'expo-router';
import { colors } from '@/constants/theme';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="enter" />
      <Stack.Screen name="verify" />
      <Stack.Screen name="password" />
    </Stack>
  );
}
