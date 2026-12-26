import { describe, expect, it } from 'vitest';
import {
  arePinsElectricallyConnected,
  buildCircuitGraph,
  validateWireConnection,
} from '../core/circuit/graph';
import { Wire } from '../core/circuit/types';
import { PlacedComponent } from '../core/components/types';
import { getPinWorldPosition } from '../renderer3d/pinWorldPosition';

describe('Circuit Graph & Validation', () => {
  const sampleComponents: PlacedComponent[] = [
    {
      id: 'bat1',
      type: 'battery_9v',
      label: 'Battery 1',
      position: { x: 0, y: 0, z: 0 },
      rotationY: 0,
      properties: { voltage: 9 },
    },
    {
      id: 'bb1',
      type: 'breadboard_mini',
      label: 'Breadboard 1',
      position: { x: 4, y: 0, z: 0 },
      rotationY: 0,
      properties: {},
    },
    {
      id: 'res1',
      type: 'resistor',
      label: 'Resistor 1',
      position: { x: 2, y: 0, z: -2 },
      rotationY: 90,
      properties: { resistanceOhms: 330 },
    },
  ];

  it('merges internal breadboard buses while keeping center channel isolated', () => {
    const graph = buildCircuitGraph(sampleComponents, []);

    // Same top column strip A1 and B1 must be internally connected
    expect(
      arePinsElectricallyConnected(
        graph,
        { componentId: 'bb1', pinId: 't1_a' },
        { componentId: 'bb1', pinId: 't1_b' },
      ),
    ).toBe(true);

    // Top A1 and Bottom C1 across center ravine must be electrically isolated
    expect(
      arePinsElectricallyConnected(
        graph,
        { componentId: 'bb1', pinId: 't1_a' },
        { componentId: 'bb1', pinId: 'b1_c' },
      ),
    ).toBe(false);

    // Horizontal + rail sockets share one net
    expect(
      arePinsElectricallyConnected(
        graph,
        { componentId: 'bb1', pinId: 'rail_pos_1' },
        { componentId: 'bb1', pinId: 'rail_pos_4' },
      ),
    ).toBe(true);
  });

  it('rejects self-loops, duplicate wires, and wiring two sockets on the same breadboard strip', () => {
    const selfLoop = validateWireConnection(
      sampleComponents,
      [],
      { componentId: 'bat1', pinId: 'pos' },
      { componentId: 'bat1', pinId: 'pos' },
    );
    expect(selfLoop.valid).toBe(false);

    const sameStrip = validateWireConnection(
      sampleComponents,
      [],
      { componentId: 'bb1', pinId: 't2_a' },
      { componentId: 'bb1', pinId: 't2_b' },
    );
    expect(sameStrip.valid).toBe(false);

    const existing: Wire[] = [
      {
        id: 'w1',
        from: { componentId: 'bat1', pinId: 'pos' },
        to: { componentId: 'res1', pinId: 'a' },
        color: '#EF4444',
      },
    ];
    const duplicate = validateWireConnection(
      sampleComponents,
      existing,
      { componentId: 'res1', pinId: 'a' },
      { componentId: 'bat1', pinId: 'pos' },
    );
    expect(duplicate.valid).toBe(false);
  });

  it('detects direct battery short circuit in static netlist diagnostics', () => {
    const wires: Wire[] = [
      {
        id: 'w-short',
        from: { componentId: 'bat1', pinId: 'pos' },
        to: { componentId: 'bat1', pinId: 'neg' },
        color: '#EF4444',
      },
    ];
    const graph = buildCircuitGraph(sampleComponents, wires);
    expect(graph.diagnostics.some((d) => d.code === 'DIRECT_SHORT')).toBe(true);
  });

  it('transforms 3D pin world coordinates accurately under 90-degree Y rotation', () => {
    // Resistor at (2, 0, -2) rotated 90 deg around Y:
    // Lead A local (-1.05, 0.32, 0) -> x' = 2 + (-1.05)*0 = 2, z' = -2 - (-1.05)*1 = -0.95
    const posA = getPinWorldPosition(sampleComponents[2]!, 'a');
    expect(posA).not.toBeNull();
    expect(posA!.x).toBeCloseTo(2, 4);
    expect(posA!.y).toBeCloseTo(0.32, 4);
    expect(posA!.z).toBeCloseTo(-0.95, 4);
  });
});
