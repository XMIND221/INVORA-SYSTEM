import AsyncStorage from '@react-native-async-storage/async-storage';
import type { VoraxLesson, VoraxMemory } from '@/lib/vorax-iq/types';

const memoryKey = (eventId: string) => `vorax-iq.v1.event.${eventId}`;
const LESSONS_KEY = 'vorax-iq.v1.lessons';
const LOG_LIMIT = 40;

export function emptyVoraxMemory(): VoraxMemory {
  return {
    version: 1,
    decisions: {},
    custom: [],
    contacts: [],
    notes: '',
    reminders: {},
    log: [],
    lesson: '',
  };
}

export async function loadVoraxMemory(eventId: string): Promise<VoraxMemory> {
  try {
    const raw = await AsyncStorage.getItem(memoryKey(eventId));
    if (!raw) return emptyVoraxMemory();
    const parsed = JSON.parse(raw) as Partial<VoraxMemory>;
    return { ...emptyVoraxMemory(), ...parsed, version: 1 };
  } catch {
    return emptyVoraxMemory();
  }
}

export async function saveVoraxMemory(eventId: string, memory: VoraxMemory): Promise<void> {
  try {
    await AsyncStorage.setItem(
      memoryKey(eventId),
      JSON.stringify({ ...memory, log: memory.log.slice(0, LOG_LIMIT) }),
    );
  } catch {
    /* soft-fail */
  }
}

export async function loadVoraxLessons(): Promise<VoraxLesson[]> {
  try {
    const raw = await AsyncStorage.getItem(LESSONS_KEY);
    const parsed = raw ? (JSON.parse(raw) as VoraxLesson[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveVoraxLesson(lesson: VoraxLesson): Promise<VoraxLesson[]> {
  const list = (await loadVoraxLessons()).filter((l) => l.eventId !== lesson.eventId);
  const next = lesson.text.trim() ? [lesson, ...list].slice(0, 30) : list;
  try {
    await AsyncStorage.setItem(LESSONS_KEY, JSON.stringify(next));
  } catch {
    /* soft-fail */
  }
  return next;
}

export function newVoraxId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
