import { Wire } from '../circuit/types';
import { PlacedComponent } from '../components/types';
import { SimulationResult } from '../simulation/types';

export type GameMode = 'learn' | 'invent' | 'challenge';

export type MissionDifficulty = 'beginner' | 'intermediate' | 'advanced';

export interface MissionObjectiveResult {
  id: string;
  label: string;
  passed: boolean;
  detail?: string;
}

export interface MissionValidationResult {
  missionId: string;
  completed: boolean;
  objectives: MissionObjectiveResult[];
  score: number;
  feedback: string;
}

export interface MissionDefinition {
  id: string;
  mode: 'learn' | 'challenge';
  title: string;
  subtitle: string;
  difficulty: MissionDifficulty;
  xpReward: number;
  achievementId?: string;
  brief: string;
  steps: string[];
  hints: string[];
  constraints?: string[];
  initialComponents: PlacedComponent[];
  initialWires: Wire[];
  evaluate: (
    components: PlacedComponent[],
    wires: Wire[],
    sim: SimulationResult | null,
    isSimulating: boolean,
  ) => MissionValidationResult;
}
