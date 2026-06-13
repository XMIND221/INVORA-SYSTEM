import { Stack } from 'expo-router';
import { colors } from '@/constants/theme';

export default function CompteLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="identite" />
      <Stack.Screen name="activite" />
      <Stack.Screen name="profil-public" />
      <Stack.Screen name="securite" />
      <Stack.Screen name="preferences" />
    </Stack>
  );
}
