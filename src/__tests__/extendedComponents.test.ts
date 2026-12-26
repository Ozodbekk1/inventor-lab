import { describe, expect, it } from 'vitest';
import { COMPONENT_LIST } from '../core/components/catalog';
import { STARTER_TEMPLATES } from '../core/missions/definitions';
import { SimulationEngine } from '../core/simulation/engine';
import { PlacedComponent } from '../core/components/types';
import { Wire } from '../core/circuit/types';

describe('Extended 26-Component Library & Simulation', () => {
  const engine = new SimulationEngine();

  it('registers all 26 hardware components across all categories', () => {
    expect(COMPONENT_LIST.length).toBe(26);
    const categories = new Set(COMPONENT_LIST.map((c) => c.category));
    expect(categories.has('sensors')).toBe(true);
    expect(categories.has('actuators')).toBe(true);
    expect(categories.has('robotics')).toBe(true);
    expect(categories.has('microcontrollers')).toBe(true);
  });

  it('simulates Smart Greenhouse cascading chain: Dry Soil -> Relay -> Water Pump + LCD', () => {
    const greenhouse = STARTER_TEMPLATES.find((t) => t.id === 'tpl-smart-greenhouse')!;
    expect(greenhouse).toBeDefined();

    // Soil moisture = 22% (dry) -> sensor triggers -> relay energizes -> pump runs -> LCD turns ON
    const dryRes = engine.evaluate(greenhouse.components, greenhouse.wires);
    expect(dryRes.converged).toBe(true);
    expect(dryRes.components['sgh-soil']?.sensor?.triggered).toBe(true);
    expect(dryRes.components['sgh-rel']?.relay?.energized).toBe(true);
    expect(dryRes.components['sgh-pump']?.motor?.running).toBe(true);
    expect((dryRes.components['sgh-pump']?.motor?.flowLpm ?? 0)).toBeGreaterThan(1.5);
    expect(dryRes.components['sgh-lcd']?.lcd?.powered).toBe(true);

    // Raise soil moisture to 75% (moist) -> relay releases -> pump stops automatically!
    const wetComponents = greenhouse.components.map((c) =>
      c.id === 'sgh-soil' ? { ...c, properties: { moisturePct: 75 } } : c,
    );
    const wetRes = engine.evaluate(wetComponents, greenhouse.wires);
    expect(wetRes.components['sgh-soil']?.sensor?.triggered).toBe(false);
    expect(wetRes.components['sgh-rel']?.relay?.energized).toBe(false);
    expect(wetRes.components['sgh-pump']?.motor?.running).toBe(false);
  });

  it('simulates Robotics Showcase: Ultrasonic->Servo, Solar->Fan, and Arduino->2WD Robot Car', () => {
    const showcase = STARTER_TEMPLATES.find((t) => t.id === 'tpl-robotics-showcase')!;
    const res = engine.evaluate(showcase.components, showcase.wires);
    expect(res.converged).toBe(true);

    // Ultrasonic at 18cm triggers -> drives SG90 Servo open to ~180 deg
    expect(res.components['rs-us']?.sensor?.triggered).toBe(true);
    expect(res.components['rs-srv']?.servo?.powered).toBe(true);
    expect(res.components['rs-srv']?.servo?.angleDeg).toBeGreaterThanOrEqual(160);

    // 6V Solar Panel at 95% sun drives Cooling Fan smoothly
    expect(res.components['rs-fan']?.motor?.running).toBe(true);
    expect((res.components['rs-fan']?.motor?.rpm ?? 0)).toBeGreaterThan(2000);

    // Arduino D13 & D12 HIGH drive 2WD Robot Car FORWARD
    expect(res.components['rs-car']?.robot?.motion).toBe('FORWARD');
    expect((res.components['rs-car']?.robot?.leftRpm ?? 0)).toBeGreaterThan(100);
    expect((res.components['rs-car']?.robot?.rightRpm ?? 0)).toBeGreaterThan(100);
  });

  it('blends RGB LED channels, divides voltage on Potentiometer, and computes Capacitor energy', () => {
    const components: PlacedComponent[] = [
      { id: 'bat', type: 'battery_9v', label: '5V', position: { x: 0, y: 0, z: 0 }, rotationY: 0, properties: { voltage: 5 } },
      { id: 'r1', type: 'resistor', label: 'R1', position: { x: 1, y: 0, z: 0 }, rotationY: 0, properties: { resistanceOhms: 220 } },
      { id: 'r2', type: 'resistor', label: 'R2', position: { x: 2, y: 0, z: 0 }, rotationY: 0, properties: { resistanceOhms: 220 } },
      { id: 'rgb', type: 'rgb_led', label: 'RGB', position: { x: 3, y: 0, z: 0 }, rotationY: 0, properties: {} },
      { id: 'pot', type: 'potentiometer', label: 'Pot', position: { x: 4, y: 0, z: 0 }, rotationY: 0, properties: { wiperPct: 50, totalOhms: 1000 } },
      { id: 'cap', type: 'capacitor', label: 'Cap', position: { x: 5, y: 0, z: 0 }, rotationY: 0, properties: { capacitanceUf: 100 } },
    ];
    const wires: Wire[] = [
      // Red + Blue channels lit -> Magenta!
      { id: 'w1', from: { componentId: 'bat', pinId: 'pos' }, to: { componentId: 'r1', pinId: 'a' }, color: '#EF4444' },
      { id: 'w2', from: { componentId: 'r1', pinId: 'b' }, to: { componentId: 'rgb', pinId: 'r' }, color: '#EF4444' },
      { id: 'w3', from: { componentId: 'bat', pinId: 'pos' }, to: { componentId: 'r2', pinId: 'a' }, color: '#3B82F6' },
      { id: 'w4', from: { componentId: 'r2', pinId: 'b' }, to: { componentId: 'rgb', pinId: 'b' }, color: '#3B82F6' },
      { id: 'w5', from: { componentId: 'rgb', pinId: 'cathode' }, to: { componentId: 'bat', pinId: 'neg' }, color: '#1E293B' },
      // Potentiometer at 50% across 5V -> wiper ~2.5V
      { id: 'w6', from: { componentId: 'bat', pinId: 'pos' }, to: { componentId: 'pot', pinId: 'vcc' }, color: '#EF4444' },
      { id: 'w7', from: { componentId: 'pot', pinId: 'gnd' }, to: { componentId: 'bat', pinId: 'neg' }, color: '#1E293B' },
      // 100uF Capacitor across 5V -> E = 0.5 * 100 * 25 = 1250 uJ
      { id: 'w8', from: { componentId: 'bat', pinId: 'pos' }, to: { componentId: 'cap', pinId: 'pos' }, color: '#EF4444' },
      { id: 'w9', from: { componentId: 'cap', pinId: 'neg' }, to: { componentId: 'bat', pinId: 'neg' }, color: '#1E293B' },
    ];

    const res = engine.evaluate(components, wires);
    expect(res.components.rgb?.rgbLed?.lit).toBe(true);
    expect(res.components.rgb?.rgbLed?.r).toBeGreaterThan(0.5);
    expect(res.components.rgb?.rgbLed?.g).toBe(0);
    expect(res.components.rgb?.rgbLed?.b).toBeGreaterThan(0.3);

    expect(res.components.pot?.voltageDropV).toBeGreaterThan(2.35);
    expect(res.components.pot?.voltageDropV).toBeLessThan(2.65);

    expect(res.components.cap?.capacitor?.storedEnergyUj).toBeGreaterThan(1150);
    expect(res.components.cap?.capacitor?.storedEnergyUj).toBeLessThan(1300);
  });

  it('reverses DC motor spin direction when battery polarity is flipped', () => {
    const components: PlacedComponent[] = [
      { id: 'bat', type: 'battery_9v', label: '9V', position: { x: 0, y: 0, z: 0 }, rotationY: 0, properties: { voltage: 9 } },
      { id: 'mot', type: 'dc_motor', label: 'Motor', position: { x: 2, y: 0, z: 0 }, rotationY: 0, properties: {} },
    ];
    const fwd = engine.evaluate(components, [
      { id: 'w1', from: { componentId: 'bat', pinId: 'pos' }, to: { componentId: 'mot', pinId: 'pos' }, color: '#EF4444' },
      { id: 'w2', from: { componentId: 'bat', pinId: 'neg' }, to: { componentId: 'mot', pinId: 'neg' }, color: '#1E293B' },
    ]);
    const rev = engine.evaluate(components, [
      { id: 'w1', from: { componentId: 'bat', pinId: 'pos' }, to: { componentId: 'mot', pinId: 'neg' }, color: '#EF4444' },
      { id: 'w2', from: { componentId: 'bat', pinId: 'neg' }, to: { componentId: 'mot', pinId: 'pos' }, color: '#1E293B' },
    ]);
    expect(fwd.components.mot?.motor?.direction).toBe(1);
    expect(rev.components.mot?.motor?.direction).toBe(-1);
    expect(fwd.components.mot?.motor?.rpm).toBeGreaterThan(350);
  });
});
