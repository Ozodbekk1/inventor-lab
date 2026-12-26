import { describe, expect, it } from 'vitest';
import { Wire } from '../core/circuit/types';
import { PlacedComponent } from '../core/components/types';
import { STARTER_TEMPLATES } from '../core/missions/definitions';
import { SimulationEngine } from '../core/simulation/engine';

describe('DC Modified Nodal Analysis Simulation Engine', () => {
  const engine = new SimulationEngine();

  it('calculates accurate Ohm’s Law current for 9V + 330Ω + Red LED (~20.3 mA)', () => {
    const components: PlacedComponent[] = [
      {
        id: 'bat',
        type: 'battery_9v',
        label: 'Battery',
        position: { x: 0, y: 0, z: 0 },
        rotationY: 0,
        properties: { voltage: 9 },
      },
      {
        id: 'res',
        type: 'resistor',
        label: 'Resistor',
        position: { x: 2, y: 0, z: 0 },
        rotationY: 0,
        properties: { resistanceOhms: 330 },
      },
      {
        id: 'led',
        type: 'led',
        label: 'Red LED',
        position: { x: 4, y: 0, z: 0 },
        rotationY: 0,
        properties: { color: 'red' },
      },
    ];
    const wires: Wire[] = [
      { id: 'w1', from: { componentId: 'bat', pinId: 'pos' }, to: { componentId: 'res', pinId: 'a' }, color: '#EF4444' },
      { id: 'w2', from: { componentId: 'res', pinId: 'b' }, to: { componentId: 'led', pinId: 'anode' }, color: '#F59E0B' },
      { id: 'w3', from: { componentId: 'led', pinId: 'cathode' }, to: { componentId: 'bat', pinId: 'neg' }, color: '#1E293B' },
    ];

    const result = engine.evaluate(components, wires);
    expect(result.converged).toBe(true);

    // Expected I = (9.0 - 2.0) / (330 + 15 + 0.5) = 7 / 345.5 ≈ 20.26 mA
    const ledState = result.components.led!;
    expect(ledState.led?.status).toBe('lit');
    expect(ledState.led?.currentMa).toBeGreaterThan(19.5);
    expect(ledState.led?.currentMa).toBeLessThan(21.0);
    expect(ledState.led?.brightness).toBeGreaterThan(0.95);

    const resState = result.components.res!;
    // Resistor voltage drop = I * 330 ≈ 6.686 V
    expect(resState.voltageDropV).toBeGreaterThan(6.5);
    expect(resState.voltageDropV).toBeLessThan(6.9);
  });

  it('burns out an LED wired directly across 9V without a resistor', () => {
    const components: PlacedComponent[] = [
      {
        id: 'bat',
        type: 'battery_9v',
        label: 'Battery',
        position: { x: 0, y: 0, z: 0 },
        rotationY: 0,
        properties: { voltage: 9 },
      },
      {
        id: 'led',
        type: 'led',
        label: 'Unprotected LED',
        position: { x: 3, y: 0, z: 0 },
        rotationY: 0,
        properties: { color: 'red' },
      },
    ];
    const wires: Wire[] = [
      { id: 'w1', from: { componentId: 'bat', pinId: 'pos' }, to: { componentId: 'led', pinId: 'anode' }, color: '#EF4444' },
      { id: 'w2', from: { componentId: 'led', pinId: 'cathode' }, to: { componentId: 'bat', pinId: 'neg' }, color: '#1E293B' },
    ];

    const result = engine.evaluate(components, wires);
    expect(result.components.led?.led?.status).toBe('burned_out');
    expect(result.components.led?.led?.currentMa).toBeGreaterThan(100);
    expect(result.diagnostics.some((d) => d.code === 'LED_BURNED_OUT')).toBe(true);
  });

  it('detects reverse-biased LED polarity with zero current', () => {
    const components: PlacedComponent[] = [
      {
        id: 'bat',
        type: 'battery_9v',
        label: 'Battery',
        position: { x: 0, y: 0, z: 0 },
        rotationY: 0,
        properties: { voltage: 9 },
      },
      {
        id: 'res',
        type: 'resistor',
        label: 'Resistor',
        position: { x: 2, y: 0, z: 0 },
        rotationY: 0,
        properties: { resistanceOhms: 330 },
      },
      {
        id: 'led',
        type: 'led',
        label: 'Backwards LED',
        position: { x: 4, y: 0, z: 0 },
        rotationY: 0,
        properties: { color: 'red' },
      },
    ];
    // Wired backwards: + -> resistor -> cathode, anode -> neg
    const wires: Wire[] = [
      { id: 'w1', from: { componentId: 'bat', pinId: 'pos' }, to: { componentId: 'res', pinId: 'a' }, color: '#EF4444' },
      { id: 'w2', from: { componentId: 'res', pinId: 'b' }, to: { componentId: 'led', pinId: 'cathode' }, color: '#F59E0B' },
      { id: 'w3', from: { componentId: 'led', pinId: 'anode' }, to: { componentId: 'bat', pinId: 'neg' }, color: '#1E293B' },
    ];

    const result = engine.evaluate(components, wires);
    expect(result.components.led?.led?.status).toBe('reverse_biased');
    expect(result.components.led?.led?.currentMa).toBe(0);
    expect(result.diagnostics.some((d) => d.code === 'REVERSE_BIASED_LED')).toBe(true);
  });

  it('gates LED current cleanly with an open vs pressed Push Button', () => {
    const components: PlacedComponent[] = [
      {
        id: 'bat',
        type: 'battery_9v',
        label: 'Battery',
        position: { x: 0, y: 0, z: 0 },
        rotationY: 0,
        properties: { voltage: 9 },
      },
      {
        id: 'btn',
        type: 'push_button',
        label: 'Button',
        position: { x: 1, y: 0, z: 0 },
        rotationY: 0,
        properties: { pressed: false },
      },
      {
        id: 'res',
        type: 'resistor',
        label: 'Resistor',
        position: { x: 2, y: 0, z: 0 },
        rotationY: 0,
        properties: { resistanceOhms: 330 },
      },
      {
        id: 'led',
        type: 'led',
        label: 'Green LED',
        position: { x: 3, y: 0, z: 0 },
        rotationY: 0,
        properties: { color: 'green' },
      },
    ];
    const wires: Wire[] = [
      { id: 'w1', from: { componentId: 'bat', pinId: 'pos' }, to: { componentId: 'btn', pinId: 'a' }, color: '#EF4444' },
      { id: 'w2', from: { componentId: 'btn', pinId: 'b' }, to: { componentId: 'res', pinId: 'a' }, color: '#F59E0B' },
      { id: 'w3', from: { componentId: 'res', pinId: 'b' }, to: { componentId: 'led', pinId: 'anode' }, color: '#10B981' },
      { id: 'w4', from: { componentId: 'led', pinId: 'cathode' }, to: { componentId: 'bat', pinId: 'neg' }, color: '#1E293B' },
    ];

    const openRes = engine.evaluate(components, wires);
    expect(openRes.components.led?.led?.status).toBe('off');
    expect(openRes.components.led?.led?.currentMa).toBe(0);

    // Press the button
    const pressedComponents = components.map((c) =>
      c.id === 'btn' ? { ...c, properties: { pressed: true } } : c,
    );
    const closedRes = engine.evaluate(pressedComponents, wires);
    expect(closedRes.components.led?.led?.status).toBe('lit');
    expect(closedRes.components.led?.led?.currentMa).toBeGreaterThan(18);
  });

  it('simulates the Working Arduino + Breadboard LED starter template cleanly', () => {
    const demo = STARTER_TEMPLATES[0]!;
    const result = engine.evaluate(demo.components, demo.wires);
    expect(result.converged).toBe(true);
    expect(result.diagnostics.filter((d) => d.severity === 'error')).toHaveLength(0);

    // 5V Arduino - 2.0V Red LED across 220Ω + 15Ω + 0.2Ω + 0.05Ω ≈ 12.75 mA
    const ledState = result.components['demo-led']!;
    expect(ledState.led?.status).toBe('lit');
    expect(ledState.led?.currentMa).toBeGreaterThan(11.5);
    expect(ledState.led?.currentMa).toBeLessThan(14.0);
  });

  it('flags resistor thermal overpower above 250 mW', () => {
    const components: PlacedComponent[] = [
      {
        id: 'bat',
        type: 'battery_9v',
        label: '12V Battery',
        position: { x: 0, y: 0, z: 0 },
        rotationY: 0,
        properties: { voltage: 12 },
      },
      {
        id: 'res',
        type: 'resistor',
        label: 'Hot Resistor',
        position: { x: 2, y: 0, z: 0 },
        rotationY: 0,
        properties: { resistanceOhms: 100 },
      },
    ];
    const wires: Wire[] = [
      { id: 'w1', from: { componentId: 'bat', pinId: 'pos' }, to: { componentId: 'res', pinId: 'a' }, color: '#EF4444' },
      { id: 'w2', from: { componentId: 'res', pinId: 'b' }, to: { componentId: 'bat', pinId: 'neg' }, color: '#1E293B' },
    ];
    const result = engine.evaluate(components, wires);
    expect(result.components.res?.overpowered).toBe(true);
    expect(result.diagnostics.some((d) => d.code === 'RESISTOR_OVERPOWER')).toBe(true);
  });
});
