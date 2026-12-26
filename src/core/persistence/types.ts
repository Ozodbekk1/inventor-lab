import { Wire } from '../circuit/types';
import { PlacedComponent } from '../components/types';

export interface SavedProject {
  id: string;
  name: string;
  description: string;
  updatedAt: string;
  components: PlacedComponent[];
  wires: Wire[];
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface UserProgress {
  schemaVersion: number;
  xp: number;
  completedMissionIds: string[];
  unlockedAchievementIds: string[];
  savedProjects: SavedProject[];
}

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first_spark',
    title: 'First Spark',
    description: 'Complete your first LED circuit safely with a resistor.',
    icon: '⚡',
  },
  {
    id: 'switch_master',
    title: 'Switch Master',
    description: 'Control an LED loop using a tactile push button.',
    icon: '🎛️',
  },
  {
    id: 'prototyper',
    title: 'Breadboard Pro',
    description: 'Route an Arduino circuit through breadboard conductive buses.',
    icon: '🧩',
  },
  {
    id: 'circuit_architect',
    title: 'Circuit Architect',
    description: 'Solve the Dual LED Power Balance engineering challenge.',
    icon: '🏆',
  },
  {
    id: 'automation_engineer',
    title: 'Automation Engineer',
    description: 'Build an automatic door driven by an Ultrasonic sensor and SG90 Servo.',
    icon: '🚪',
  },
  {
    id: 'greenhouse_botanist',
    title: 'Smart Botanist',
    description: 'Automate irrigation with a Soil Moisture sensor, Relay, and Water Pump.',
    icon: '🌱',
  },
  {
    id: 'robotics_pilot',
    title: 'Robotics Pilot',
    description: 'Power and drive the 2WD Robot Car Chassis forward cleanly.',
    icon: '🤖',
  },
];

export function computeLevelFromXp(xp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressRatio: number;
} {
  const xpPerLevel = 250;
  const level = Math.floor(xp / xpPerLevel) + 1;
  const currentLevelXp = xp % xpPerLevel;
  return {
    level,
    currentLevelXp,
    nextLevelXp: xpPerLevel,
    progressRatio: currentLevelXp / xpPerLevel,
  };
}
