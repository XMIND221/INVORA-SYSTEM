import AsyncStorage from '@react-native-async-storage/async-storage';
import { EMPTY_EXPERIENCE_DRAFT, type ExperienceCreateDraft } from '@/types/experience-create';

const STORAGE_KEY = '@invora/create-draft/v1';

export async function loadCreateDraft(): Promise<ExperienceCreateDraft | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ExperienceCreateDraft;
    if (!parsed || typeof parsed !== 'object') return null;
    if (JSON.stringify(parsed) === JSON.stringify(EMPTY_EXPERIENCE_DRAFT)) return null;
    return { ...EMPTY_EXPERIENCE_DRAFT, ...parsed };
  } catch {
    return null;
  }
}

export async function saveCreateDraft(draft: ExperienceCreateDraft): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {
    /* stockage local best-effort */
  }
}

export async function clearCreateDraft(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
