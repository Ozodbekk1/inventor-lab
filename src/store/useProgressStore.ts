import { create } from 'zustand';
import {
  DEFAULT_PROGRESS,
  loadUserProgress,
  saveUserProgress,
} from '../core/persistence/storage';
import { SavedProject, UserProgress } from '../core/persistence/types';
import { Wire } from '../core/circuit/types';
import { PlacedComponent } from '../core/components/types';

interface ProgressState extends UserProgress {
  hydrated: boolean;
  hydrate: () => Promise<void>;
  completeMission: (missionId: string, xpReward: number, achievementId?: string) => boolean;
  saveProject: (params: {
    id?: string;
    name: string;
    description?: string;
    components: PlacedComponent[];
    wires: Wire[];
  }) => SavedProject;
  duplicateProject: (projectId: string) => SavedProject | null;
  deleteProject: (projectId: string) => void;
}

function persistSnapshot(state: ProgressState): void {
  const payload: UserProgress = {
    schemaVersion: 1,
    xp: state.xp,
    completedMissionIds: state.completedMissionIds,
    unlockedAchievementIds: state.unlockedAchievementIds,
    savedProjects: state.savedProjects,
  };
  void saveUserProgress(payload);
}

export const useProgressStore = create<ProgressState>((set, get) => ({
  ...DEFAULT_PROGRESS,
  hydrated: false,

  hydrate: async () => {
    if (get().hydrated) return;
    const loaded = await loadUserProgress();
    set({ ...loaded, hydrated: true });
  },

  completeMission: (missionId, xpReward, achievementId) => {
    const state = get();
    if (state.completedMissionIds.includes(missionId)) {
      return false;
    }
    const nextAchievements =
      achievementId && !state.unlockedAchievementIds.includes(achievementId)
        ? [...state.unlockedAchievementIds, achievementId]
        : state.unlockedAchievementIds;

    set({
      xp: state.xp + xpReward,
      completedMissionIds: [...state.completedMissionIds, missionId],
      unlockedAchievementIds: nextAchievements,
    });
    persistSnapshot(get());
    return true;
  },

  saveProject: ({ id, name, description, components, wires }) => {
    const state = get();
    const projectId = id ?? `proj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const project: SavedProject = {
      id: projectId,
      name: name.trim() || 'Untitled Circuit',
      description:
        description ??
        `${components.length} components · ${wires.length} wires`,
      updatedAt: new Date().toISOString(),
      components: JSON.parse(JSON.stringify(components)) as PlacedComponent[],
      wires: JSON.parse(JSON.stringify(wires)) as Wire[],
    };

    const existingIdx = state.savedProjects.findIndex((p) => p.id === projectId);
    const savedProjects =
      existingIdx >= 0
        ? state.savedProjects.map((p, i) => (i === existingIdx ? project : p))
        : [project, ...state.savedProjects];

    set({ savedProjects });
    persistSnapshot(get());
    return project;
  },

  duplicateProject: (projectId) => {
    const state = get();
    const source = state.savedProjects.find((p) => p.id === projectId);
    if (!source) return null;
    const copy: SavedProject = {
      ...JSON.parse(JSON.stringify(source)),
      id: `proj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: `${source.name} (Copy)`,
      updatedAt: new Date().toISOString(),
    };
    set({ savedProjects: [copy, ...state.savedProjects] });
    persistSnapshot(get());
    return copy;
  },

  deleteProject: (projectId) => {
    set((state) => ({
      savedProjects: state.savedProjects.filter((p) => p.id !== projectId),
    }));
    persistSnapshot(get());
  },
}));
