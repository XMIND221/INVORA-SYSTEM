import { Stack } from 'expo-router';
import { colors } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export default function AuthLayout() {
  useTheme();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="enter" />
      <Stack.Screen name="callback" />
      <Stack.Screen name="verify" />
      <Stack.Screen name="password" />
      <Stack.Screen name="reset" />
      <Stack.Screen name="create-password" options={{ gestureEnabled: false }} />
    </Stack>
  );
}
