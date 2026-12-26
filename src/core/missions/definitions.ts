import { Wire } from '../circuit/types';
import { PlacedComponent } from '../components/types';
import { MissionDefinition, MissionObjectiveResult } from './types';

export const MISSIONS: MissionDefinition[] = [
  {
    id: 'mission-first-led',
    mode: 'learn',
    title: 'First Spark: LED Circuit',
    subtitle: 'Power an LED safely with a current-limiting resistor',
    difficulty: 'beginner',
    xpReward: 100,
    achievementId: 'first_spark',
    brief:
      'Connect the 9V Battery, 330 Ω Resistor, and Red LED in a complete loop. Remember: current flows from +V through the resistor, into the LED + Anode, out the - Cathode, and back to GND.',
    steps: [
      'Tap the Wire tool (⚡) on the left rail.',
      'Wire Battery +V → Resistor Lead A.',
      'Wire Resistor Lead B → LED + Anode.',
      'Wire LED - Cathode → Battery GND.',
      'Press Simulate (▶) to energize your circuit!',
    ],
    hints: [
      'LEDs are polarized: connect the + Anode (longer lead / red socket) toward the positive side of the battery.',
      'Without a resistor in series, 9V pushes over 400 mA through the LED and burns it out instantly.',
      'Check all 3 wires: Battery +V → Resistor A, Resistor B → LED + Anode, LED - Cathode → Battery GND.',
    ],
    initialComponents: [
      {
        id: 'bat-1',
        type: 'battery_9v',
        label: 'Battery 1',
        position: { x: -4, y: 0, z: 0 },
        rotationY: 0,
        properties: { voltage: 9 },
      },
      {
        id: 'res-1',
        type: 'resistor',
        label: 'Resistor 1',
        position: { x: 0, y: 0, z: -1.5 },
        rotationY: 0,
        properties: { resistanceOhms: 330 },
      },
      {
        id: 'led-1',
        type: 'led',
        label: 'Red LED 1',
        position: { x: 3.5, y: 0, z: 0 },
        rotationY: 0,
        properties: { color: 'red' },
      },
    ],
    initialWires: [],
    evaluate(components, wires, sim, isSimulating) {
      const hasBattery = components.some((c) => c.type === 'battery_9v');
      const hasResistor = components.some((c) => c.type === 'resistor');
      const hasLed = components.some((c) => c.type === 'led');
      const noShorts = !sim?.diagnostics.some((d) => d.code === 'DIRECT_SHORT');
      const safeLitLed = Boolean(
        isSimulating &&
          sim &&
          Object.values(sim.components).some(
            (s) =>
              s.led &&
              s.led.status === 'lit' &&
              s.led.currentMa >= 4 &&
              s.led.currentMa <= 26,
          ),
      );
      const resistorCarryingCurrent = Boolean(
        isSimulating &&
          sim &&
          components
            .filter((c) => c.type === 'resistor')
            .some((r) => (sim.components[r.id]?.currentA ?? 0) >= 0.004),
      );

      const objectives: MissionObjectiveResult[] = [
        {
          id: 'parts',
          label: 'Have Battery, Resistor, and LED on the bench',
          passed: hasBattery && hasResistor && hasLed,
        },
        {
          id: 'wired',
          label: 'Connect at least 3 wires without a short circuit',
          passed: wires.length >= 3 && noShorts,
        },
        {
          id: 'resistor-active',
          label: 'Route current through the current-limiting resistor',
          passed: resistorCarryingCurrent,
        },
        {
          id: 'led-lit',
          label: 'Run Simulation and light LED safely (4–26 mA)',
          passed: safeLitLed,
        },
      ];

      const completed = objectives.every((o) => o.passed);
      return {
        missionId: this.id,
        completed,
        objectives,
        score: completed ? 100 : Math.round((objectives.filter((o) => o.passed).length / objectives.length) * 80),
        feedback: completed
          ? 'Brilliant! Real Ohm’s Law in action — your LED glows safely at ~20 mA.'
          : 'Complete all wiring steps and tap Simulate to verify current flow.',
      };
    },
  },

  {
    id: 'mission-button-led',
    mode: 'learn',
    title: 'Button-Controlled LED',
    subtitle: 'Add a tactile push button to control current flow',
    difficulty: 'beginner',
    xpReward: 150,
    achievementId: 'switch_master',
    brief:
      'Build a circuit where pressing the Tactile Push Button turns the Green LED on. Wire Battery +V → Button → Resistor → LED → Battery GND, then simulate and press the button!',
    steps: [
      'Wire Battery +V → Push Button Term A.',
      'Wire Push Button Term B → Resistor Lead A.',
      'Wire Resistor Lead B → LED + Anode.',
      'Wire LED - Cathode → Battery GND.',
      'Start Simulation, select the Push Button, and toggle "Button Pressed" ON.',
    ],
    hints: [
      'A push button acts like a break in the wire until pressed (100 MΩ open vs 0.05 Ω closed).',
      'Tap the Push Button on the bench to select it, then flip "Button Pressed (Closed)" in the Properties panel.',
      'Make sure current flows through BOTH the button and the resistor in series with the LED.',
    ],
    initialComponents: [
      {
        id: 'bat-2',
        type: 'battery_9v',
        label: 'Battery 1',
        position: { x: -4.5, y: 0, z: 0.5 },
        rotationY: 0,
        properties: { voltage: 9 },
      },
      {
        id: 'btn-2',
        type: 'push_button',
        label: 'Push Button',
        position: { x: -1.5, y: 0, z: -1.5 },
        rotationY: 0,
        properties: { pressed: false },
      },
      {
        id: 'res-2',
        type: 'resistor',
        label: 'Resistor 330Ω',
        position: { x: 1.5, y: 0, z: -1.5 },
        rotationY: 0,
        properties: { resistanceOhms: 330 },
      },
      {
        id: 'led-2',
        type: 'led',
        label: 'Green LED',
        position: { x: 4, y: 0, z: 0.5 },
        rotationY: 0,
        properties: { color: 'green' },
      },
    ],
    initialWires: [],
    evaluate(components, _wires, sim, isSimulating) {
      const hasSwitch = components.some(
        (c) => c.type === 'push_button' || c.type === 'toggle_switch',
      );
      const switchCarryingCurrent = Boolean(
        isSimulating &&
          sim &&
          components
            .filter((c) => c.type === 'push_button' || c.type === 'toggle_switch')
            .some(
              (sw) =>
                sim.components[sw.id]?.switchClosed === true &&
                (sim.components[sw.id]?.currentA ?? 0) >= 0.004,
            ),
      );
      const safeLitLed = Boolean(
        isSimulating &&
          sim &&
          Object.values(sim.components).some(
            (s) => s.led && s.led.status === 'lit' && s.led.currentMa >= 4 && s.led.currentMa <= 26,
          ),
      );
      const noErrors = !sim?.diagnostics.some((d) => d.severity === 'error');

      const objectives: MissionObjectiveResult[] = [
        {
          id: 'has-switch',
          label: 'Include a Push Button or Toggle Switch',
          passed: hasSwitch,
        },
        {
          id: 'switch-series',
          label: 'Close the switch with current flowing through it',
          passed: switchCarryingCurrent,
        },
        {
          id: 'led-safe',
          label: 'Light the LED safely with no shorts or burnout',
          passed: safeLitLed && noErrors,
        },
      ];

      const completed = objectives.every((o) => o.passed);
      return {
        missionId: this.id,
        completed,
        objectives,
        score: completed ? 100 : Math.round((objectives.filter((o) => o.passed).length / objectives.length) * 80),
        feedback: completed
          ? 'Awesome control! Your button now gates the entire LED loop cleanly.'
          : 'Wire the button in series, start Simulation, and press the button ON.',
      };
    },
  },

  {
    id: 'mission-arduino-breadboard',
    mode: 'learn',
    title: 'Arduino + Breadboard Bus',
    subtitle: 'Power an LED from Arduino 5V through real breadboard strips',
    difficulty: 'intermediate',
    xpReward: 200,
    achievementId: 'prototyper',
    brief:
      'Use the Arduino UNO 5V rail (or Digital Pin D13) and the Solderless Breadboard’s internal conductive strips to power the Blue LED safely through a 220 Ω resistor.',
    steps: [
      'Wire Arduino 5V (or D13) → Breadboard +1 rail.',
      'Wire Breadboard +2 → Resistor Lead A (uses internal + rail!).',
      'Wire Resistor Lead B → Breadboard A3, and Breadboard B3 → LED + Anode (uses column 3 strip!).',
      'Wire LED - Cathode → Breadboard -1, and Breadboard -2 → Arduino GND.',
      'Hit Simulate (▶) to verify breadboard continuity!',
    ],
    hints: [
      'On the breadboard, all + sockets share one horizontal bus, all - sockets share another, and A/B columns connect vertically.',
      'Blue LEDs need ~3.1V forward voltage — a 5V Arduino pin with a 220 Ω resistor delivers ~8 mA, safe and bright.',
      'Make sure Arduino USB Power is ON in its Properties panel.',
    ],
    initialComponents: [
      {
        id: 'ard-3',
        type: 'arduino_uno',
        label: 'Arduino UNO',
        position: { x: -4.2, y: 0, z: 0 },
        rotationY: 0,
        properties: { powered: true, d13High: true, d12High: false },
      },
      {
        id: 'bb-3',
        type: 'breadboard_mini',
        label: 'Breadboard',
        position: { x: 1.4, y: 0, z: 0 },
        rotationY: 0,
        properties: {},
      },
      {
        id: 'res-3',
        type: 'resistor',
        label: 'Resistor 220Ω',
        position: { x: 1.4, y: 0, z: -3.1 },
        rotationY: 0,
        properties: { resistanceOhms: 220 },
      },
      {
        id: 'led-3',
        type: 'led',
        label: 'Blue LED',
        position: { x: 4.9, y: 0, z: 0 },
        rotationY: 0,
        properties: { color: 'blue' },
      },
    ],
    initialWires: [],
    evaluate(components, wires, sim, isSimulating) {
      const arduino = components.find((c) => c.type === 'arduino_uno');
      const breadboard = components.find((c) => c.type === 'breadboard_mini');
      const bbWires = breadboard
        ? wires.filter((w) => w.from.componentId === breadboard.id || w.to.componentId === breadboard.id)
        : [];
      const arduinoActive = Boolean(
        isSimulating && sim && arduino && (sim.components[arduino.id]?.currentA ?? 0) >= 0.003,
      );
      const safeLed = Boolean(
        isSimulating &&
          sim &&
          Object.values(sim.components).some(
            (s) => s.led && (s.led.status === 'lit' || s.led.status === 'dim') && s.led.currentMa >= 3 && s.led.currentMa <= 26,
          ),
      );
      const noErrors = !sim?.diagnostics.some((d) => d.severity === 'error');

      const objectives: MissionObjectiveResult[] = [
        {
          id: 'bb-connected',
          label: 'Route at least 2 wires through the Breadboard',
          passed: bbWires.length >= 2,
        },
        {
          id: 'arduino-supply',
          label: 'Draw power from Arduino UNO 5V / D13 rail',
          passed: arduinoActive,
        },
        {
          id: 'led-on',
          label: 'Light LED safely without shorts or burnout',
          passed: safeLed && noErrors,
        },
      ];

      const completed = objectives.every((o) => o.passed);
      return {
        missionId: this.id,
        completed,
        objectives,
        score: completed ? 100 : Math.round((objectives.filter((o) => o.passed).length / objectives.length) * 80),
        feedback: completed
          ? 'Prototyping pro! You routed power across real breadboard conductive rails from an Arduino UNO.'
          : 'Route your Arduino power and LED connections through the breadboard rails and press Simulate.',
      };
    },
  },

  {
    id: 'challenge-dual-led',
    mode: 'challenge',
    title: 'Dual LED Power Balance',
    subtitle: 'Illuminate 2 LEDs simultaneously from a single 9V source',
    difficulty: 'advanced',
    xpReward: 250,
    achievementId: 'circuit_architect',
    brief:
      'Engineering Challenge: Light BOTH the Red LED and the Blue LED simultaneously using at most ONE 9V battery. Both LEDs must run cleanly between 6 mA and 24 mA with zero overcurrent warnings. Multiple topologies work (parallel branches OR series chain)!',
    constraints: [
      'Maximum 1 power source (9V Battery)',
      'Both LEDs must glow safely between 6 mA and 24 mA',
      'Zero short-circuit or overcurrent diagnostics',
    ],
    steps: [
      'Design either a parallel circuit (2 separate resistor+LED branches) or a series chain (Battery → Resistor → Red LED → Blue LED → GND).',
      'Place any extra resistors or breadboard from the Inventory Drawer (+).',
      'Tune resistor values in Properties so both LEDs stay between 6–24 mA.',
      'Press Simulate (▶) to pass the challenge!',
    ],
    hints: [
      'Series shortcut: Red (2.0V) + Blue (3.1V) = 5.1V total drop. Remaining voltage from 9V is 3.9V. With a 220 Ω resistor, I ≈ 3.9 / 250 ≈ 15.6 mA — both glow brightly!',
      'Parallel method: Give each LED its own 330 Ω or 470 Ω resistor connected across the 9V battery.',
    ],
    initialComponents: [
      {
        id: 'bat-c1',
        type: 'battery_9v',
        label: '9V Battery',
        position: { x: -4.5, y: 0, z: 0 },
        rotationY: 0,
        properties: { voltage: 9 },
      },
      {
        id: 'res-c1',
        type: 'resistor',
        label: 'Resistor 1',
        position: { x: -1, y: 0, z: -2 },
        rotationY: 0,
        properties: { resistanceOhms: 220 },
      },
      {
        id: 'led-c1',
        type: 'led',
        label: 'Red LED',
        position: { x: 2.5, y: 0, z: -1.5 },
        rotationY: 0,
        properties: { color: 'red' },
      },
      {
        id: 'led-c2',
        type: 'led',
        label: 'Blue LED',
        position: { x: 2.5, y: 0, z: 1.5 },
        rotationY: 0,
        properties: { color: 'blue' },
      },
    ],
    initialWires: [],
    evaluate(components, _wires, sim, isSimulating) {
      const powerCount = components.filter(
        (c) => c.type === 'battery_9v' || c.type === 'arduino_uno',
      ).length;
      const safeLeds = isSimulating && sim
        ? Object.values(sim.components).filter(
            (s) =>
              s.led &&
              s.led.status === 'lit' &&
              s.led.currentMa >= 6 &&
              s.led.currentMa <= 24,
          )
        : [];
      const noWarningsOrErrors = !sim?.diagnostics.some(
        (d) => d.severity === 'error' || d.severity === 'warning',
      );

      const objectives: MissionObjectiveResult[] = [
        {
          id: 'single-source',
          label: 'Use at most 1 power source',
          passed: powerCount === 1,
        },
        {
          id: 'two-leds-lit',
          label: 'Light at least 2 LEDs safely (6–24 mA each)',
          passed: safeLeds.length >= 2,
          detail: `${safeLeds.length}/2 LEDs in optimal range`,
        },
        {
          id: 'clean-sim',
          label: 'Zero electrical warnings or errors',
          passed: Boolean(isSimulating && sim && noWarningsOrErrors),
        },
      ];

      const completed = objectives.every((o) => o.passed);
      return {
        missionId: this.id,
        completed,
        objectives,
        score: completed ? 100 : Math.round((objectives.filter((o) => o.passed).length / objectives.length) * 75),
        feedback: completed
          ? 'Challenge mastered! Both LEDs are perfectly current-balanced.'
          : 'Balance resistance so both LEDs run between 6 and 24 mA on a single supply.',
      };
    },
  },
];

export function getMissionById(id: string): MissionDefinition | undefined {
  return MISSIONS.find((m) => m.id === id);
}

/**
 * Starter templates for the Project Gallery so users can inspect a live working
 * circuit immediately or start a fresh sandbox.
 */
export interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  tags: string[];
  components: PlacedComponent[];
  wires: Wire[];
}

export const STARTER_TEMPLATES: ProjectTemplate[] = [
  {
    id: 'tpl-working-led-demo',
    name: 'Working Arduino + Breadboard LED',
    description:
      'Complete vertical slice showcase: Arduino UNO 5V rail wired through a solderless breadboard, toggle switch, 220 Ω resistor, and glowing Red LED.',
    tags: ['Starter', 'Arduino', 'Breadboard'],
    components: [
      {
        id: 'demo-ard',
        type: 'arduino_uno',
        label: 'Arduino UNO',
        position: { x: -4.4, y: 0, z: 0 },
        rotationY: 0,
        properties: { powered: true, d13High: true, d12High: false },
      },
      {
        id: 'demo-bb',
        type: 'breadboard_mini',
        label: 'Breadboard',
        position: { x: 1.2, y: 0, z: 0 },
        rotationY: 0,
        properties: {},
      },
      {
        id: 'demo-sw',
        type: 'toggle_switch',
        label: 'Power Switch',
        position: { x: -1.4, y: 0, z: -3.1 },
        rotationY: 0,
        properties: { closed: true },
      },
      {
        id: 'demo-res',
        type: 'resistor',
        label: 'Resistor 220Ω',
        position: { x: 1.8, y: 0, z: -3.1 },
        rotationY: 0,
        properties: { resistanceOhms: 220 },
      },
      {
        id: 'demo-led',
        type: 'led',
        label: 'Status LED',
        position: { x: 4.8, y: 0, z: -0.5 },
        rotationY: 0,
        properties: { color: 'red' },
      },
    ],
    wires: [
      {
        id: 'w-demo-1',
        from: { componentId: 'demo-ard', pinId: '5v' },
        to: { componentId: 'demo-bb', pinId: 'rail_pos_1' },
        color: '#EF4444',
      },
      {
        id: 'w-demo-2',
        from: { componentId: 'demo-bb', pinId: 'rail_pos_2' },
        to: { componentId: 'demo-sw', pinId: 'a' },
        color: '#EF4444',
      },
      {
        id: 'w-demo-3',
        from: { componentId: 'demo-sw', pinId: 'b' },
        to: { componentId: 'demo-res', pinId: 'a' },
        color: '#F59E0B',
      },
      {
        id: 'w-demo-4',
        from: { componentId: 'demo-res', pinId: 'b' },
        to: { componentId: 'demo-bb', pinId: 't4_a' },
        color: '#10B981',
      },
      {
        id: 'w-demo-5',
        from: { componentId: 'demo-bb', pinId: 't4_b' },
        to: { componentId: 'demo-led', pinId: 'anode' },
        color: '#3B82F6',
      },
      {
        id: 'w-demo-6',
        from: { componentId: 'demo-led', pinId: 'cathode' },
        to: { componentId: 'demo-bb', pinId: 'rail_neg_4' },
        color: '#1E293B',
      },
      {
        id: 'w-demo-7',
        from: { componentId: 'demo-bb', pinId: 'rail_neg_1' },
        to: { componentId: 'demo-ard', pinId: 'gnd1' },
        color: '#1E293B',
      },
    ],
  },
  {
    id: 'tpl-9v-classic',
    name: 'Classic 9V Battery + LED',
    description:
      'Simple 9V battery, 330 Ω resistor, and glowing Green LED demonstrating Ohm’s Law (~20 mA).',
    tags: ['DC Basics', 'Ohm’s Law'],
    components: [
      {
        id: 'c9-bat',
        type: 'battery_9v',
        label: '9V Battery',
        position: { x: -3.5, y: 0, z: 0 },
        rotationY: 0,
        properties: { voltage: 9 },
      },
      {
        id: 'c9-res',
        type: 'resistor',
        label: 'Resistor 330Ω',
        position: { x: 0, y: 0, z: -1.6 },
        rotationY: 0,
        properties: { resistanceOhms: 330 },
      },
      {
        id: 'c9-led',
        type: 'led',
        label: 'Green LED',
        position: { x: 3.2, y: 0, z: 0 },
        rotationY: 0,
        properties: { color: 'green' },
      },
    ],
    wires: [
      {
        id: 'w-c9-1',
        from: { componentId: 'c9-bat', pinId: 'pos' },
        to: { componentId: 'c9-res', pinId: 'a' },
        color: '#EF4444',
      },
      {
        id: 'w-c9-2',
        from: { componentId: 'c9-res', pinId: 'b' },
        to: { componentId: 'c9-led', pinId: 'anode' },
        color: '#F59E0B',
      },
      {
        id: 'w-c9-3',
        from: { componentId: 'c9-led', pinId: 'cathode' },
        to: { componentId: 'c9-bat', pinId: 'neg' },
        color: '#1E293B',
      },
    ],
  },
  {
    id: 'tpl-empty-bench',
    name: 'Blank Engineering Bench',
    description: 'Start from an empty 3D workbench in Invent Mode.',
    tags: ['Sandbox'],
    components: [],
    wires: [],
  },
];
