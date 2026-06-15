import { Stack } from 'expo-router';
import { colors } from '@/constants/theme';

export default function EventIdLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="invitations" />
      <Stack.Screen name="invites" />
      <Stack.Screen name="billets" />
      <Stack.Screen name="participants" />
      <Stack.Screen name="badges" />
      <Stack.Screen name="pass-digitaux" />
      <Stack.Screen name="equipe" />
      <Stack.Screen name="scanner-share" />
      <Stack.Screen name="wallet" />
      <Stack.Screen name="partenaires" />
      <Stack.Screen name="statistiques" />
      <Stack.Screen name="parametres" />
      <Stack.Screen name="studio" />
    </Stack>
  );
}
