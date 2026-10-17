import { Stack } from 'expo-router';
import { RouteGuard } from '@/components/RouteGuard';
import { colors } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export default function CreateExperienceLayout() {
  useTheme();
  return (
    <RouteGuard routeKey="evenements/create">
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="brief" />
        <Stack.Screen name="intent" />
        <Stack.Screen name="gestion" />
        <Stack.Screen name="essentiel" />
        <Stack.Screen name="participants" />
        <Stack.Screen name="publish" />
        <Stack.Screen name="universe" />
        <Stack.Screen name="category" />
        <Stack.Screen name="info" />
        <Stack.Screen name="location" />
        <Stack.Screen name="photo" />
        <Stack.Screen name="card" />
        <Stack.Screen name="variant" />
        <Stack.Screen name="preview" />
      </Stack>
    </RouteGuard>
  );
}
