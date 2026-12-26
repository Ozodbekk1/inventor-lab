import { describe, expect, it } from 'vitest';
import { Wire } from '../core/circuit/types';
import { getMissionById } from '../core/missions/definitions';
import { SimulationEngine } from '../core/simulation/engine';

describe('Learn & Challenge Mission Validators', () => {
  const engine = new SimulationEngine();

  it('validates Mission 1 (First Spark) accurately', () => {
    const mission = getMissionById('mission-first-led')!;
    expect(mission).toBeDefined();

    // Unwired initially -> must not pass
    const initSim = engine.evaluate(mission.initialComponents, []);
    const initEval = mission.evaluate(mission.initialComponents, [], initSim, true);
    expect(initEval.completed).toBe(false);

    // Properly wired -> must pass when simulating
    const goodWires: Wire[] = [
      { id: 'w1', from: { componentId: 'bat-1', pinId: 'pos' }, to: { componentId: 'res-1', pinId: 'a' }, color: '#EF4444' },
      { id: 'w2', from: { componentId: 'res-1', pinId: 'b' }, to: { componentId: 'led-1', pinId: 'anode' }, color: '#F59E0B' },
      { id: 'w3', from: { componentId: 'led-1', pinId: 'cathode' }, to: { componentId: 'bat-1', pinId: 'neg' }, color: '#1E293B' },
    ];
    const goodSim = engine.evaluate(mission.initialComponents, goodWires);
    const passEval = mission.evaluate(mission.initialComponents, goodWires, goodSim, true);
    expect(passEval.completed).toBe(true);
    expect(passEval.score).toBe(100);
  });

  it('accepts series solution for Challenge 1 (Dual LED Power Balance)', () => {
    const challenge = getMissionById('challenge-dual-led')!;
    const seriesWires: Wire[] = [
      { id: 'w1', from: { componentId: 'bat-c1', pinId: 'pos' }, to: { componentId: 'res-c1', pinId: 'a' }, color: '#EF4444' },
      { id: 'w2', from: { componentId: 'res-c1', pinId: 'b' }, to: { componentId: 'led-c1', pinId: 'anode' }, color: '#F59E0B' },
      { id: 'w3', from: { componentId: 'led-c1', pinId: 'cathode' }, to: { componentId: 'led-c2', pinId: 'anode' }, color: '#3B82F6' },
      { id: 'w4', from: { componentId: 'led-c2', pinId: 'cathode' }, to: { componentId: 'bat-c1', pinId: 'neg' }, color: '#1E293B' },
    ];
    const sim = engine.evaluate(challenge.initialComponents, seriesWires);
    const result = challenge.evaluate(challenge.initialComponents, seriesWires, sim, true);
    expect(result.completed).toBe(true);
  });
});
