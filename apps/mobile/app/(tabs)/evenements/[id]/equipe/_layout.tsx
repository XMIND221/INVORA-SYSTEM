import { Stack } from 'expo-router';

export default function EquipeLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="roles" />
      <Stack.Screen name="members" />
      <Stack.Screen name="distribute" />
      <Stack.Screen name="journal" />
    </Stack>
  );
}
