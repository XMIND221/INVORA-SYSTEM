import { Stack } from 'expo-router';
import { RouteGuard } from '@/components/RouteGuard';
import { colors } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export default function FinanceLayout() {
  useTheme();
  return (
    <RouteGuard routeKey="finance">
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="retraits" />
      <Stack.Screen name="transactions" />
      <Stack.Screen name="partenaire" />
    </Stack>
    </RouteGuard>
  );
}
