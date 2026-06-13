import { Platform, Vibration } from 'react-native';

/** Retour haptique léger sur action principale (fallback natif, sans dépendance). */
export function hapticLight(): void {
  if (Platform.OS === 'android') {
    Vibration.vibrate(12);
  } else if (Platform.OS === 'ios') {
    Vibration.vibrate(8);
  }
}
