import { Stack } from 'expo-router';
import { RouteGuard } from '@/components/RouteGuard';
import { colors } from '@/constants/theme';

export default function FinanceLayout() {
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
