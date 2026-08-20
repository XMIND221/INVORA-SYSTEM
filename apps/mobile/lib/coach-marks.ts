import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFIX = 'invora.coach.';

export async function shouldShowCoachMark(key: string): Promise<boolean> {
  const stored = await AsyncStorage.getItem(`${PREFIX}${key}`);
  return stored !== '1';
}

export async function markCoachSeen(key: string): Promise<void> {
  await AsyncStorage.setItem(`${PREFIX}${key}`, '1');
}

export const COACH_KEYS = {
  distribution: 'distribution',
} as const;
