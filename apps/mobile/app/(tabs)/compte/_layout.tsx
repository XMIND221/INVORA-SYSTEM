import { Stack } from 'expo-router';
import { colors } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export default function CompteLayout() {
  useTheme();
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
      <Stack.Screen name="notifications" />
      <Stack.Screen name="agenda" />
      <Stack.Screen name="favoris" />
      <Stack.Screen name="historique" />
      <Stack.Screen name="credits" />
      <Stack.Screen name="messages" />
      <Stack.Screen name="admin-paiements" />
      <Stack.Screen name="super-admin" />
      <Stack.Screen name="support" />
      <Stack.Screen name="professionnel" />
      <Stack.Screen name="parrainage" />
    </Stack>
  );
}
