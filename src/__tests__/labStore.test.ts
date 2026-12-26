import { beforeEach, describe, expect, it } from 'vitest';
import { useLabStore } from '../store/useLabStore';

describe('useLabStore Workspace & Undo/Redo', () => {
  beforeEach(() => {
    useLabStore.getState().loadTemplate('tpl-empty-bench');
  });

  it('adds components with grid snapping, wires them, simulates, and supports undo/redo', () => {
    const store = useLabStore.getState();
    const bat = store.addComponent('battery_9v', { x: -2.1, y: 0, z: 0.2 });
    const res = store.addComponent('resistor', { x: 0.1, y: 0, z: 0 });
    const led = store.addComponent('led', { x: 2.2, y: 0, z: 0 });

    // Verify grid snap (0.5 increments)
    expect(bat.position.x).toBe(-2);
    expect(bat.position.z).toBe(0);

    // Wire Battery -> Resistor -> LED -> Battery via handlePinPress
    useLabStore.getState().handlePinPress({ componentId: bat.id, pinId: 'pos' });
    useLabStore.getState().handlePinPress({ componentId: res.id, pinId: 'a' });
    useLabStore.getState().addWire(
      { componentId: res.id, pinId: 'b' },
      { componentId: led.id, pinId: 'anode' },
    );
    useLabStore.getState().addWire(
      { componentId: led.id, pinId: 'cathode' },
      { componentId: bat.id, pinId: 'neg' },
    );

    expect(useLabStore.getState().wires).toHaveLength(3);

    // Start simulation and verify LED illuminates
    useLabStore.getState().setSimulating(true);
    const sim = useLabStore.getState().simulationResult;
    expect(sim?.components[led.id]?.led?.status).toBe('lit');

    // Undo last wire -> LED must turn off cleanly
    useLabStore.getState().undo();
    expect(useLabStore.getState().wires).toHaveLength(2);
    expect(useLabStore.getState().simulationResult?.components[led.id]?.led?.status).toBe('off');

    // Redo last wire -> LED lights back up
    useLabStore.getState().redo();
    expect(useLabStore.getState().wires).toHaveLength(3);
    expect(useLabStore.getState().simulationResult?.components[led.id]?.led?.status).toBe('lit');

    // Deleting resistor removes connected wires cleanly
    useLabStore.getState().selectComponent(res.id);
    expect(useLabStore.getState().inspectorOpen).toBe(false);
    useLabStore.getState().inspectComponent(res.id);
    expect(useLabStore.getState().inspectorOpen).toBe(true);
    useLabStore.getState().deleteSelected();
    expect(useLabStore.getState().inspectorOpen).toBe(false);
    expect(useLabStore.getState().components).toHaveLength(2);
    expect(useLabStore.getState().wires).toHaveLength(1);
  });
});
