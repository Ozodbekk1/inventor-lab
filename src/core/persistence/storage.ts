import { UserProgress } from './types';

const STORAGE_KEY = 'inventor_lab_progress_v1';

export const DEFAULT_PROGRESS: UserProgress = {
  schemaVersion: 1,
  xp: 0,
  completedMissionIds: [],
  unlockedAchievementIds: [],
  savedProjects: [],
};

/**
 * Storage adapter abstraction so core persistence stays testable in Node
 * and works across React Native (AsyncStorage) and Web (localStorage/AsyncStorage).
 */
export interface IKeyValueStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

async function resolveDefaultStore(): Promise<IKeyValueStore> {
  // Dynamically load AsyncStorage when running inside Expo/React Native
  try {
    const mod = await import('@react-native-async-storage/async-storage');
    if (
      typeof mod?.default?.getItem === 'function' &&
      typeof mod?.default?.setItem === 'function'
    ) {
      return mod.default;
    }
  } catch {
    // Fallback below (e.g. Node test environment)
  }

  const memory = new Map<string, string>();
  return {
    async getItem(key: string) {
      if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis) {
        try {
          return globalThis.localStorage.getItem(key);
        } catch {
          return memory.get(key) ?? null;
        }
      }
      return memory.get(key) ?? null;
    },
    async setItem(key: string, value: string) {
      if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis) {
        try {
          globalThis.localStorage.setItem(key, value);
          return;
        } catch {
          // fallback
        }
      }
      memory.set(key, value);
    },
  };
}

export async function loadUserProgress(
  customStore?: IKeyValueStore,
): Promise<UserProgress> {
  try {
    const store = customStore ?? (await resolveDefaultStore());
    const raw = await store.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      schemaVersion: 1,
      xp: typeof parsed.xp === 'number' ? parsed.xp : 0,
      completedMissionIds: Array.isArray(parsed.completedMissionIds)
        ? parsed.completedMissionIds
        : [],
      unlockedAchievementIds: Array.isArray(parsed.unlockedAchievementIds)
        ? parsed.unlockedAchievementIds
        : [],
      savedProjects: Array.isArray(parsed.savedProjects) ? parsed.savedProjects : [],
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export async function saveUserProgress(
  progress: UserProgress,
  customStore?: IKeyValueStore,
): Promise<void> {
  try {
    const store = customStore ?? (await resolveDefaultStore());
    await store.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Fail gracefully if storage quota is full or unavailable
  }
}
