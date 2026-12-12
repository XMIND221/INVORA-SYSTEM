import { Stack } from 'expo-router';
import { colors } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export default function AuthLayout() {
  useTheme();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="enter" />
      <Stack.Screen name="verify" />
      <Stack.Screen name="password" />
      <Stack.Screen name="reset" />
    </Stack>
  );
}
