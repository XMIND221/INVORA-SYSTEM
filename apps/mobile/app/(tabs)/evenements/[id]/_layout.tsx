import { Stack } from 'expo-router';
import { HubRouteGuard } from '@/components/event-hub/HubRouteGuard';
import { colors } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export default function EventIdLayout() {
  useTheme();
  return (
    <>
      <HubRouteGuard />
      <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ animation: 'fade' }} />
      <Stack.Screen name="apercu" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="preparer" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="prevenir" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="jour-j" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="mes-acces" />
      <Stack.Screen name="invitations" />
      <Stack.Screen name="invites" />
      <Stack.Screen name="billets" />
      <Stack.Screen name="participants" />
      <Stack.Screen name="badges" />
      <Stack.Screen name="pass-digitaux" />
      <Stack.Screen name="equipe" />
      <Stack.Screen name="collaborateurs" />
      <Stack.Screen name="activite" />
      <Stack.Screen name="scanner-share" />
      <Stack.Screen name="scanner" />
      <Stack.Screen name="wallet" />
      <Stack.Screen name="partenaires" />
      <Stack.Screen name="statistiques" />
      <Stack.Screen name="parametres" />
      <Stack.Screen name="studio" />
      <Stack.Screen name="cartes-sociales" />
      <Stack.Screen name="supports" />
      <Stack.Screen name="vorax" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="plan-de-salle" options={{ animation: 'slide_from_right' }} />
    </Stack>
    </>
  );
}
