import { Stack } from 'expo-router';

export default function MesAccesLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="distribute" />
      <Stack.Screen name="[code]" />
    </Stack>
  );
}
