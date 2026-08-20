import { Stack } from 'expo-router';
import { colors } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export default function ScannerLayout() {
  useTheme();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="result-denied" />
      <Stack.Screen name="result-valid" />
    </Stack>
  );
}
