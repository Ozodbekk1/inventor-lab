import { Wire } from '../circuit/types';
import { PlacedComponent } from '../components/types';
import { EXTRA_MISSIONS } from './extraMissions';
import { EXTRA_TEMPLATES } from './extraTemplates';
import { MissionDefinition, MissionObjectiveResult } from './types';

const CORE_MISSIONS: MissionDefinition[] = [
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

  {
    id: 'mission-auto-door',
    mode: 'learn',
    title: 'Automatic Door (Ultrasonic + Servo)',
    subtitle: 'Sweep a servo motor open when someone approaches within 40 cm',
    difficulty: 'intermediate',
    xpReward: 220,
    achievementId: 'automation_engineer',
    brief:
      'Power both the HC-SR04 Ultrasonic Sensor and SG90 Servo from the Arduino 5V & GND rails, then wire Ultrasonic OUT → Servo SIG. When an object approaches (< 40 cm), the servo arm swings open!',
    steps: [
      'Wire Arduino 5V → Ultrasonic VCC and Servo VCC.',
      'Wire Arduino GND → Ultrasonic GND and Servo GND.',
      'Wire Ultrasonic OUT → Servo SIG.',
      'Press Simulate (▶) and watch the SG90 Servo arm sweep open to 180°!',
    ],
    hints: [
      'Both the Ultrasonic Sensor and the SG90 Servo need 5V power and GND.',
      'Double-tap the Ultrasonic Sensor to adjust Object Distance and test opening/closing the door!',
    ],
    initialComponents: [
      {
        id: 'door-ard',
        type: 'arduino_uno',
        label: 'Arduino UNO',
        position: { x: -4.5, y: 0, z: 0 },
        rotationY: 0,
        properties: { powered: true, d13High: true, d12High: false },
      },
      {
        id: 'door-us',
        type: 'sensor_ultrasonic',
        label: 'Ultrasonic Sensor',
        position: { x: 0.5, y: 0, z: -1.8 },
        rotationY: 0,
        properties: { distanceCm: 20 },
      },
      {
        id: 'door-srv',
        type: 'servo_motor',
        label: 'Door Servo SG90',
        position: { x: 4.0, y: 0, z: 0.5 },
        rotationY: 0,
        properties: { fallbackAngleDeg: 0 },
      },
    ],
    initialWires: [],
    evaluate(components, _wires, sim, isSimulating) {
      const us = components.find((c) => c.type === 'sensor_ultrasonic');
      const srv = components.find((c) => c.type === 'servo_motor');
      const usTriggered = Boolean(isSimulating && sim && us && sim.components[us.id]?.sensor?.triggered);
      const srvOpen = Boolean(
        isSimulating &&
          sim &&
          srv &&
          sim.components[srv.id]?.servo?.powered &&
          (sim.components[srv.id]?.servo?.angleDeg ?? 0) >= 140,
      );
      const objectives: MissionObjectiveResult[] = [
        { id: 'us-pwr', label: 'Power Ultrasonic sensor & detect close object (< 40 cm)', passed: usTriggered },
        { id: 'srv-open', label: 'Drive SG90 Servo open (≥ 140°) via Ultrasonic OUT', passed: srvOpen },
      ];
      const completed = objectives.every((o) => o.passed);
      return {
        missionId: this.id,
        completed,
        objectives,
        score: completed ? 100 : objectives.filter((o) => o.passed).length * 45,
        feedback: completed
          ? 'Door unlocked! Your ultrasonic sensor now drives the SG90 servo cleanly.'
          : 'Connect 5V & GND to both modules, wire Ultrasonic OUT → Servo SIG, and Simulate.',
      };
    },
  },

  {
    id: 'mission-smart-greenhouse',
    mode: 'learn',
    title: 'Smart Greenhouse Irrigation',
    subtitle: 'Trigger a water pump through a relay when soil dries out',
    difficulty: 'intermediate',
    xpReward: 260,
    achievementId: 'greenhouse_botanist',
    brief:
      'Build an automated irrigation loop: power the Soil Moisture Sensor from Arduino 5V, wire its DO/OUT to the 5V Relay COIL+, and switch the 9V Battery into the Mini Water Pump through COM → NO!',
    steps: [
      'Wire Arduino 5V → Soil Sensor VCC and Arduino GND → Soil Sensor GND & Relay COIL-.',
      'Wire Soil Sensor DO/OUT → Relay COIL+.',
      'Wire 9V Battery +V → Relay COM, Relay NO → Water Pump +V, and Water Pump GND → Battery GND.',
      'Press Simulate (▶) to watch the pump spray water when soil is dry!',
    ],
    hints: [
      'The Soil Moisture Sensor outputs 5V on DO/OUT whenever Soil Moisture < 40%.',
      'The Relay isolates the 5V sensor signal from the 9V high-current Water Pump circuit.',
    ],
    initialComponents: [
      {
        id: 'gh-ard',
        type: 'arduino_uno',
        label: 'Arduino UNO',
        position: { x: -5.0, y: 0, z: -1.5 },
        rotationY: 0,
        properties: { powered: true, d13High: true, d12High: false },
      },
      {
        id: 'gh-soil',
        type: 'sensor_soil_moisture',
        label: 'Soil Sensor',
        position: { x: -1.0, y: 0, z: -1.5 },
        rotationY: 0,
        properties: { moisturePct: 20 },
      },
      {
        id: 'gh-relay',
        type: 'relay_module',
        label: '5V Relay',
        position: { x: 2.2, y: 0, z: -1.5 },
        rotationY: 0,
        properties: {},
      },
      {
        id: 'gh-bat',
        type: 'battery_9v',
        label: '9V Pump Battery',
        position: { x: -1.5, y: 0, z: 2.5 },
        rotationY: 0,
        properties: { voltage: 9 },
      },
      {
        id: 'gh-pump',
        type: 'water_pump',
        label: 'Water Pump',
        position: { x: 3.5, y: 0, z: 2.0 },
        rotationY: 0,
        properties: {},
      },
    ],
    initialWires: [],
    evaluate(components, _wires, sim, isSimulating) {
      const soil = components.find((c) => c.type === 'sensor_soil_moisture');
      const relay = components.find((c) => c.type === 'relay_module');
      const pump = components.find((c) => c.type === 'water_pump');
      const soilDry = Boolean(isSimulating && sim && soil && sim.components[soil.id]?.sensor?.triggered);
      const relayOn = Boolean(isSimulating && sim && relay && sim.components[relay.id]?.relay?.energized);
      const pumpOn = Boolean(isSimulating && sim && pump && sim.components[pump.id]?.motor?.running);

      const objectives: MissionObjectiveResult[] = [
        { id: 'soil-trig', label: 'Detect dry soil (< 40%) on powered Soil Sensor', passed: soilDry },
        { id: 'relay-click', label: 'Energize the 5V Relay coil from Soil Sensor OUT', passed: relayOn },
        { id: 'pump-run', label: 'Switch power through Relay NO to run Water Pump', passed: pumpOn },
      ];
      const completed = objectives.every((o) => o.passed);
      return {
        missionId: this.id,
        completed,
        objectives,
        score: completed ? 100 : Math.round((objectives.filter((o) => o.passed).length / objectives.length) * 80),
        feedback: completed
          ? 'Smart Greenhouse online! Dry soil now triggers relay-isolated irrigation automatically.'
          : 'Wire the sensor to the relay coil and route battery power through COM → NO to the pump.',
      };
    },
  },

  {
    id: 'challenge-robot-drive',
    mode: 'challenge',
    title: '2WD Robot Rover Drive',
    subtitle: 'Wire and drive a 2WD robot chassis forward using its L298N driver',
    difficulty: 'advanced',
    xpReward: 280,
    achievementId: 'robotics_pilot',
    brief:
      'Power the 2WD Robot Car + L298N Chassis from a 9V Battery and send HIGH control signals to BOTH L_IN and R_IN (via Arduino D13/5V or a switch) so both wheels spin forward simultaneously!',
    steps: [
      'Wire 9V Battery +V → Robot VCC and Battery GND → Robot GND.',
      'Supply ≥ 2.5V control signals to both L_IN and R_IN (with shared GND!).',
      'Press Simulate (▶) and watch both yellow robot wheels spin forward!',
    ],
    hints: [
      'Make sure the control signal source shares a common GND wire with the Robot Chassis GND.',
      'You can route 5V (or a Toggle Switch from Battery +V) to both L_IN and R_IN.',
    ],
    initialComponents: [
      {
        id: 'rob-bat',
        type: 'battery_9v',
        label: '9V Drive Pack',
        position: { x: -4.5, y: 0, z: 0 },
        rotationY: 0,
        properties: { voltage: 9 },
      },
      {
        id: 'rob-sw',
        type: 'toggle_switch',
        label: 'Drive Enable',
        position: { x: -1.5, y: 0, z: -2.5 },
        rotationY: 0,
        properties: { closed: true },
      },
      {
        id: 'rob-car',
        type: 'robot_chassis',
        label: '2WD Robot Rover',
        position: { x: 2.5, y: 0, z: 0 },
        rotationY: 0,
        properties: {},
      },
    ],
    initialWires: [],
    evaluate(components, _wires, sim, isSimulating) {
      const car = components.find((c) => c.type === 'robot_chassis');
      const rState = isSimulating && sim && car ? sim.components[car.id]?.robot : undefined;
      const noShorts = !sim?.diagnostics.some((d) => d.code === 'DIRECT_SHORT');
      const objectives: MissionObjectiveResult[] = [
        { id: 'rob-pwr', label: 'Supply main power (≥ 4V) to Robot VCC & GND', passed: Boolean(rState?.powered) },
        { id: 'rob-fwd', label: 'Drive BOTH Left & Right wheels FORWARD cleanly', passed: Boolean(rState?.motion === 'FORWARD' && noShorts) },
      ];
      const completed = objectives.every((o) => o.passed);
      return {
        missionId: this.id,
        completed,
        objectives,
        score: completed ? 100 : objectives.filter((o) => o.passed).length * 45,
        feedback: completed
          ? 'Rover rolling forward! Both L298N channels are spinning smoothly.'
          : 'Connect VCC/GND and energize both L_IN and R_IN to drive forward.',
      };
    },
  },
];

export const MISSIONS: MissionDefinition[] = [...CORE_MISSIONS, ...EXTRA_MISSIONS];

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

const CORE_STARTER_TEMPLATES: ProjectTemplate[] = [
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
      { id: 'w-demo-1', from: { componentId: 'demo-ard', pinId: '5v' }, to: { componentId: 'demo-bb', pinId: 'rail_pos_1' }, color: '#EF4444' },
      { id: 'w-demo-2', from: { componentId: 'demo-bb', pinId: 'rail_pos_2' }, to: { componentId: 'demo-sw', pinId: 'a' }, color: '#EF4444' },
      { id: 'w-demo-3', from: { componentId: 'demo-sw', pinId: 'b' }, to: { componentId: 'demo-res', pinId: 'a' }, color: '#F59E0B' },
      { id: 'w-demo-4', from: { componentId: 'demo-res', pinId: 'b' }, to: { componentId: 'demo-bb', pinId: 't4_a' }, color: '#10B981' },
      { id: 'w-demo-5', from: { componentId: 'demo-bb', pinId: 't4_b' }, to: { componentId: 'demo-led', pinId: 'anode' }, color: '#3B82F6' },
      { id: 'w-demo-6', from: { componentId: 'demo-led', pinId: 'cathode' }, to: { componentId: 'demo-bb', pinId: 'rail_neg_4' }, color: '#1E293B' },
      { id: 'w-demo-7', from: { componentId: 'demo-bb', pinId: 'rail_neg_1' }, to: { componentId: 'demo-ard', pinId: 'gnd1' }, color: '#1E293B' },
    ],
  },
  {
    id: 'tpl-smart-greenhouse',
    name: 'Smart Greenhouse Live Demo',
    description:
      'Automated irrigation system: Arduino UNO + Soil Moisture Sensor + 5V SPDT Relay + 9V Battery + spraying Water Pump + live backlit 16×2 LCD!',
    tags: ['Sensors', 'Relay', 'Water Pump', 'LCD'],
    components: [
      { id: 'sgh-ard', type: 'arduino_uno', label: 'Arduino UNO', position: { x: -4.8, y: 0, z: -2.0 }, rotationY: 0, properties: { powered: true, d13High: true, d12High: false } },
      { id: 'sgh-soil', type: 'sensor_soil_moisture', label: 'Soil Sensor', position: { x: -0.8, y: 0, z: -2.0 }, rotationY: 0, properties: { moisturePct: 22 } },
      { id: 'sgh-rel', type: 'relay_module', label: '5V Relay', position: { x: 2.4, y: 0, z: -2.0 }, rotationY: 0, properties: {} },
      { id: 'sgh-lcd', type: 'lcd_1602', label: '16×2 LCD', position: { x: -3.5, y: 0, z: 2.5 }, rotationY: 0, properties: { backlight: 'green', presetMessage: 'GREENHOUSE OK' } },
      { id: 'sgh-bat', type: 'battery_9v', label: '9V Pump Pack', position: { x: 0.8, y: 0, z: 2.5 }, rotationY: 0, properties: { voltage: 9 } },
      { id: 'sgh-pump', type: 'water_pump', label: 'Water Pump', position: { x: 4.5, y: 0, z: 1.5 }, rotationY: 0, properties: {} },
    ],
    wires: [
      { id: 'wsgh-1', from: { componentId: 'sgh-ard', pinId: '5v' }, to: { componentId: 'sgh-soil', pinId: 'vcc' }, color: '#EF4444' },
      { id: 'wsgh-2', from: { componentId: 'sgh-ard', pinId: 'gnd1' }, to: { componentId: 'sgh-soil', pinId: 'gnd' }, color: '#1E293B' },
      { id: 'wsgh-3', from: { componentId: 'sgh-soil', pinId: 'out' }, to: { componentId: 'sgh-rel', pinId: 'coil_pos' }, color: '#10B981' },
      { id: 'wsgh-4', from: { componentId: 'sgh-soil', pinId: 'gnd' }, to: { componentId: 'sgh-rel', pinId: 'coil_neg' }, color: '#1E293B' },
      { id: 'wsgh-5', from: { componentId: 'sgh-bat', pinId: 'pos' }, to: { componentId: 'sgh-rel', pinId: 'com' }, color: '#F59E0B' },
      { id: 'wsgh-6', from: { componentId: 'sgh-rel', pinId: 'no' }, to: { componentId: 'sgh-pump', pinId: 'pos' }, color: '#0EA5E9' },
      { id: 'wsgh-7', from: { componentId: 'sgh-pump', pinId: 'neg' }, to: { componentId: 'sgh-bat', pinId: 'neg' }, color: '#1E293B' },
      { id: 'wsgh-8', from: { componentId: 'sgh-ard', pinId: '5v' }, to: { componentId: 'sgh-lcd', pinId: 'vcc' }, color: '#EF4444' },
      { id: 'wsgh-9', from: { componentId: 'sgh-ard', pinId: 'gnd2' }, to: { componentId: 'sgh-lcd', pinId: 'gnd' }, color: '#1E293B' },
      { id: 'wsgh-10', from: { componentId: 'sgh-soil', pinId: 'out' }, to: { componentId: 'sgh-lcd', pinId: 'sig' }, color: '#3B82F6' },
    ],
  },
  {
    id: 'tpl-robotics-showcase',
    name: 'Robotics & Actuators Showcase',
    description:
      'Live animated playground: 2WD Robot Car + L298N, Ultrasonic → SG90 Servo automatic arm, Solar-powered Cooling Fan, ESP32, and RGB LED!',
    tags: ['Robotics', 'Servo', 'Solar', 'ESP32'],
    components: [
      { id: 'rs-ard', type: 'arduino_uno', label: 'Arduino UNO', position: { x: -4.8, y: 0, z: -2.2 }, rotationY: 0, properties: { powered: true, d13High: true, d12High: true } },
      { id: 'rs-us', type: 'sensor_ultrasonic', label: 'Ultrasonic', position: { x: -0.6, y: 0, z: -2.6 }, rotationY: 0, properties: { distanceCm: 18 } },
      { id: 'rs-srv', type: 'servo_motor', label: 'SG90 Servo', position: { x: 2.8, y: 0, z: -2.4 }, rotationY: 0, properties: { fallbackAngleDeg: 90 } },
      { id: 'rs-solar', type: 'solar_panel', label: '6V Solar Panel', position: { x: -4.6, y: 0, z: 2.4 }, rotationY: 0, properties: { sunlightPct: 95 } },
      { id: 'rs-fan', type: 'cooling_fan', label: 'Cooling Fan', position: { x: -0.6, y: 0, z: 2.4 }, rotationY: 0, properties: {} },
      { id: 'rs-car', type: 'robot_chassis', label: '2WD Robot Car', position: { x: 3.6, y: 0, z: 1.8 }, rotationY: 0, properties: {} },
    ],
    wires: [
      { id: 'wrs-1', from: { componentId: 'rs-ard', pinId: '5v' }, to: { componentId: 'rs-us', pinId: 'vcc' }, color: '#EF4444' },
      { id: 'wrs-2', from: { componentId: 'rs-ard', pinId: 'gnd2' }, to: { componentId: 'rs-us', pinId: 'gnd' }, color: '#1E293B' },
      { id: 'wrs-3', from: { componentId: 'rs-ard', pinId: '5v' }, to: { componentId: 'rs-srv', pinId: 'vcc' }, color: '#EF4444' },
      { id: 'wrs-4', from: { componentId: 'rs-ard', pinId: 'gnd1' }, to: { componentId: 'rs-srv', pinId: 'gnd' }, color: '#1E293B' },
      { id: 'wrs-5', from: { componentId: 'rs-us', pinId: 'out' }, to: { componentId: 'rs-srv', pinId: 'sig' }, color: '#F59E0B' },
      { id: 'wrs-6', from: { componentId: 'rs-solar', pinId: 'pos' }, to: { componentId: 'rs-fan', pinId: 'pos' }, color: '#EF4444' },
      { id: 'wrs-7', from: { componentId: 'rs-solar', pinId: 'neg' }, to: { componentId: 'rs-fan', pinId: 'neg' }, color: '#1E293B' },
      { id: 'wrs-8', from: { componentId: 'rs-ard', pinId: '5v' }, to: { componentId: 'rs-car', pinId: 'vcc' }, color: '#EF4444' },
      { id: 'wrs-9', from: { componentId: 'rs-ard', pinId: 'gnd1' }, to: { componentId: 'rs-car', pinId: 'gnd' }, color: '#1E293B' },
      { id: 'wrs-10', from: { componentId: 'rs-ard', pinId: 'd13' }, to: { componentId: 'rs-car', pinId: 'l_in' }, color: '#3B82F6' },
      { id: 'wrs-11', from: { componentId: 'rs-ard', pinId: 'd12' }, to: { componentId: 'rs-car', pinId: 'r_in' }, color: '#10B981' },
    ],
  },
  {
    id: 'tpl-9v-classic',
    name: 'Classic 9V Battery + LED',
    description:
      'Simple 9V battery, 330 Ω resistor, and glowing Green LED demonstrating Ohm’s Law (~20 mA).',
    tags: ['DC Basics', 'Ohm’s Law'],
    components: [
      { id: 'c9-bat', type: 'battery_9v', label: '9V Battery', position: { x: -3.5, y: 0, z: 0 }, rotationY: 0, properties: { voltage: 9 } },
      { id: 'c9-res', type: 'resistor', label: 'Resistor 330Ω', position: { x: 0, y: 0, z: -1.6 }, rotationY: 0, properties: { resistanceOhms: 330 } },
      { id: 'c9-led', type: 'led', label: 'Green LED', position: { x: 3.2, y: 0, z: 0 }, rotationY: 0, properties: { color: 'green' } },
    ],
    wires: [
      { id: 'w-c9-1', from: { componentId: 'c9-bat', pinId: 'pos' }, to: { componentId: 'c9-res', pinId: 'a' }, color: '#EF4444' },
      { id: 'w-c9-2', from: { componentId: 'c9-res', pinId: 'b' }, to: { componentId: 'c9-led', pinId: 'anode' }, color: '#F59E0B' },
      { id: 'w-c9-3', from: { componentId: 'c9-led', pinId: 'cathode' }, to: { componentId: 'c9-bat', pinId: 'neg' }, color: '#1E293B' },
    ],
  },
  {
    id: 'tpl-robot-car-arduino',
    name: '2WD Robot Car + Arduino UNO',
    description:
      'Clean 4-wire robotics starter: Arduino UNO 5V, GND, D13, and D12 wired straight to the 2WD Robot Car L298N driver. Toggle D13/D12 to steer!',
    tags: ['Robotics', 'Arduino', 'Starter'],
    components: [
      { id: 'rc-ard', type: 'arduino_uno', label: 'Arduino UNO', position: { x: -3.5, y: 0, z: 0 }, rotationY: 0, properties: { powered: true, d13High: true, d12High: true } },
      { id: 'rc-car', type: 'robot_chassis', label: '2WD Robot Car', position: { x: 2.5, y: 0, z: 0 }, rotationY: 0, properties: {} },
    ],
    wires: [
      { id: 'wrc-1', from: { componentId: 'rc-ard', pinId: '5v' }, to: { componentId: 'rc-car', pinId: 'vcc' }, color: '#EF4444' },
      { id: 'wrc-2', from: { componentId: 'rc-ard', pinId: 'gnd1' }, to: { componentId: 'rc-car', pinId: 'gnd' }, color: '#1E293B' },
      { id: 'wrc-3', from: { componentId: 'rc-ard', pinId: 'd13' }, to: { componentId: 'rc-car', pinId: 'l_in' }, color: '#3B82F6' },
      { id: 'wrc-4', from: { componentId: 'rc-ard', pinId: 'd12' }, to: { componentId: 'rc-car', pinId: 'r_in' }, color: '#10B981' },
    ],
  },
  {
    id: 'tpl-motion-alarm',
    name: 'PIR Motion Alarm (Buzzer + LED)',
    description:
      'Smart-home security circuit: HC-SR501 PIR Motion Sensor triggers an audible Piezo Buzzer and warning Red LED whenever motion is detected.',
    tags: ['Smart Home', 'PIR', 'Buzzer'],
    components: [
      { id: 'ma-ard', type: 'arduino_uno', label: 'Arduino UNO', position: { x: -4.5, y: 0, z: 0 }, rotationY: 0, properties: { powered: true, d13High: true, d12High: false } },
      { id: 'ma-pir', type: 'sensor_pir', label: 'PIR Motion', position: { x: -0.5, y: 0, z: -1.8 }, rotationY: 0, properties: { motionDetected: true } },
      { id: 'ma-buz', type: 'buzzer', label: 'Piezo Buzzer', position: { x: 3.0, y: 0, z: -1.5 }, rotationY: 0, properties: {} },
      { id: 'ma-res', type: 'resistor', label: 'Resistor 220Ω', position: { x: 1.5, y: 0, z: 1.8 }, rotationY: 0, properties: { resistanceOhms: 220 } },
      { id: 'ma-led', type: 'led', label: 'Alarm LED', position: { x: 4.5, y: 0, z: 1.8 }, rotationY: 0, properties: { color: 'red' } },
    ],
    wires: [
      { id: 'wma-1', from: { componentId: 'ma-ard', pinId: '5v' }, to: { componentId: 'ma-pir', pinId: 'vcc' }, color: '#EF4444' },
      { id: 'wma-2', from: { componentId: 'ma-ard', pinId: 'gnd1' }, to: { componentId: 'ma-pir', pinId: 'gnd' }, color: '#1E293B' },
      { id: 'wma-3', from: { componentId: 'ma-pir', pinId: 'out' }, to: { componentId: 'ma-buz', pinId: 'pos' }, color: '#F59E0B' },
      { id: 'wma-4', from: { componentId: 'ma-buz', pinId: 'neg' }, to: { componentId: 'ma-ard', pinId: 'gnd2' }, color: '#1E293B' },
      { id: 'wma-5', from: { componentId: 'ma-pir', pinId: 'out' }, to: { componentId: 'ma-res', pinId: 'a' }, color: '#EF4444' },
      { id: 'wma-6', from: { componentId: 'ma-res', pinId: 'b' }, to: { componentId: 'ma-led', pinId: 'anode' }, color: '#F59E0B' },
      { id: 'wma-7', from: { componentId: 'ma-led', pinId: 'cathode' }, to: { componentId: 'ma-ard', pinId: 'gnd1' }, color: '#1E293B' },
    ],
  },
  {
    id: 'tpl-smart-fan',
    name: 'Smart Cooling Fan (DHT22)',
    description:
      'Climate automation: DHT22 Temp & Humidity Sensor drives a 5V Relay when temperature ≥ 30 °C, switching a 9V battery to spin the 7-blade Cooling Fan.',
    tags: ['Smart Home', 'DHT22', 'Fan', 'Relay'],
    components: [
      { id: 'sf-ard', type: 'arduino_uno', label: 'Arduino UNO', position: { x: -4.8, y: 0, z: -1.8 }, rotationY: 0, properties: { powered: true, d13High: true, d12High: false } },
      { id: 'sf-dht', type: 'sensor_temp_humidity', label: 'DHT22 Sensor', position: { x: -0.8, y: 0, z: -1.8 }, rotationY: 0, properties: { tempC: 34, humidityPct: 50 } },
      { id: 'sf-rel', type: 'relay_module', label: '5V Relay', position: { x: 2.5, y: 0, z: -1.8 }, rotationY: 0, properties: {} },
      { id: 'sf-bat', type: 'battery_9v', label: '9V Fan Pack', position: { x: -1.2, y: 0, z: 2.4 }, rotationY: 0, properties: { voltage: 9 } },
      { id: 'sf-fan', type: 'cooling_fan', label: 'Cooling Fan', position: { x: 3.4, y: 0, z: 2.0 }, rotationY: 0, properties: {} },
    ],
    wires: [
      { id: 'wsf-1', from: { componentId: 'sf-ard', pinId: '5v' }, to: { componentId: 'sf-dht', pinId: 'vcc' }, color: '#EF4444' },
      { id: 'wsf-2', from: { componentId: 'sf-ard', pinId: 'gnd1' }, to: { componentId: 'sf-dht', pinId: 'gnd' }, color: '#1E293B' },
      { id: 'wsf-3', from: { componentId: 'sf-dht', pinId: 'out' }, to: { componentId: 'sf-rel', pinId: 'coil_pos' }, color: '#10B981' },
      { id: 'wsf-4', from: { componentId: 'sf-dht', pinId: 'gnd' }, to: { componentId: 'sf-rel', pinId: 'coil_neg' }, color: '#1E293B' },
      { id: 'wsf-5', from: { componentId: 'sf-bat', pinId: 'pos' }, to: { componentId: 'sf-rel', pinId: 'com' }, color: '#F59E0B' },
      { id: 'wsf-6', from: { componentId: 'sf-rel', pinId: 'no' }, to: { componentId: 'sf-fan', pinId: 'pos' }, color: '#06B6D4' },
      { id: 'wsf-7', from: { componentId: 'sf-fan', pinId: 'neg' }, to: { componentId: 'sf-bat', pinId: 'neg' }, color: '#1E293B' },
    ],
  },
  {
    id: 'tpl-empty-bench',
    name: 'Blank Engineering Bench',
    description: 'Start from an empty 3D workbench in Invent Mode with all 26 components.',
    tags: ['Sandbox'],
    components: [],
    wires: [],
  },
];

export const STARTER_TEMPLATES: ProjectTemplate[] = [
  ...CORE_STARTER_TEMPLATES,
  ...EXTRA_TEMPLATES,
];
