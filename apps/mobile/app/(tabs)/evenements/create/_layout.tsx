import { Stack } from 'expo-router';
import { RouteGuard } from '@/components/RouteGuard';
import { colors } from '@/constants/theme';

export default function CreateExperienceLayout() {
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
          <Stack.Screen name="universe" />
          <Stack.Screen name="category" />
          <Stack.Screen name="photo" />
          <Stack.Screen name="info" />
          <Stack.Screen name="location" />
          <Stack.Screen name="participants" />
          <Stack.Screen name="variant" />
          <Stack.Screen name="preview" />
          <Stack.Screen name="publish" />
        </Stack>
    </RouteGuard>
  );
}
