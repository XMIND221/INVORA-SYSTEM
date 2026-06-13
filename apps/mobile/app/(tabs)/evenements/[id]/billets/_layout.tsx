import { Stack } from 'expo-router';
import { colors } from '@/constants/theme';

export default function BilletsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="create" />
      <Stack.Screen name="[typeId]" />
    </Stack>
  );
}
