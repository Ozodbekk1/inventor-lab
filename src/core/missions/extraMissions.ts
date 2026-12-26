import { LedColor, PropertyValue } from '../components/types';
import { MissionDefinition, MissionObjectiveResult } from './types';

function makeLedMission(opts: {
  id: string;
  mode: 'learn' | 'challenge';
  title: string;
  subtitle: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  xpReward: number;
  voltage: number;
  ohms: number;
  color: LedColor;
  withSwitch?: boolean;
}): MissionDefinition {
  const { id, mode, title, subtitle, difficulty, xpReward, voltage, ohms, color, withSwitch } = opts;
  const initialComponents: MissionDefinition['initialComponents'] = [
    { id: `${id}-bat`, type: 'battery_9v', label: `${voltage}V Source`, position: { x: -4.0, y: 0, z: 0 }, rotationY: 0, properties: { voltage } },
    { id: `${id}-res`, type: 'resistor', label: `${ohms}Ω Resistor`, position: { x: 0, y: 0, z: -1.6 }, rotationY: 0, properties: { resistanceOhms: ohms } },
    { id: `${id}-led`, type: 'led', label: `${color.toUpperCase()} LED`, position: { x: 3.6, y: 0, z: 0 }, rotationY: 0, properties: { color } },
  ];
  if (withSwitch) {
    initialComponents.push({
      id: `${id}-sw`,
      type: 'toggle_switch',
      label: 'Control Switch',
      position: { x: -1.4, y: 0, z: 1.8 },
      rotationY: 0,
      properties: { closed: false },
    });
  }

  return {
    id,
    mode,
    title,
    subtitle,
    difficulty,
    xpReward,
    brief: `Build a safe ${voltage}V loop powering the ${color.toUpperCase()} LED through a ${ohms} Ω resistor${withSwitch ? ' controlled by the Toggle Switch' : ''}.`,
    steps: [
      `Wire ${voltage}V +V → ${withSwitch ? 'Switch COM → OUT → ' : ''}Resistor Lead A.`,
      'Wire Resistor Lead B → LED + Anode.',
      'Wire LED - Cathode → Battery GND.',
      'Tap Simulate (▶) to verify safe current flow!',
    ],
    hints: [
      'Always wire the resistor in series with the LED to limit current below 26 mA.',
      withSwitch ? 'Remember to flip the Toggle Switch ON while simulating!' : 'Check polarity: +V goes to LED + Anode.',
    ],
    initialComponents,
    initialWires: [],
    evaluate(components, wires, sim, isSimulating) {
      const noShorts = !sim?.diagnostics.some((d) => d.code === 'DIRECT_SHORT');
      const ledLit = Boolean(
        isSimulating &&
          sim &&
          Object.values(sim.components).some(
            (c) => c.led && (c.led.status === 'lit' || c.led.status === 'dim') && c.led.currentMa >= 2 && c.led.currentMa <= 28,
          ),
      );
      const swOk = !withSwitch || Boolean(
        isSimulating &&
          sim &&
          components.some((c) => c.type === 'toggle_switch' && sim.components[c.id]?.switchClosed),
      );
      const objectives: MissionObjectiveResult[] = [
        { id: 'wires', label: `Connect at least ${withSwitch ? 4 : 3} wires cleanly`, passed: wires.length >= (withSwitch ? 4 : 3) && noShorts },
        { id: 'lit', label: 'Light the LED safely in Simulation', passed: ledLit && swOk },
      ];
      const completed = objectives.every((o) => o.passed);
      return {
        missionId: this.id,
        completed,
        objectives,
        score: completed ? 100 : objectives.filter((o) => o.passed).length * 45,
        feedback: completed ? `Great job! ${title} passed.` : 'Wire the loop without shorts and tap Simulate.',
      };
    },
  };
}

function makeMcuMission(opts: {
  id: string;
  mode: 'learn' | 'challenge';
  title: string;
  subtitle: string;
  mcu: 'arduino_uno' | 'esp32_devkit' | 'raspberry_pi';
  color: LedColor;
  xpReward: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}): MissionDefinition {
  const { id, mode, title, subtitle, mcu, color, xpReward, difficulty } = opts;
  const props: Record<string, PropertyValue> =
    mcu === 'arduino_uno'
      ? { powered: true, d13High: true, d12High: false }
      : mcu === 'esp32_devkit'
        ? { powered: true, gpio2High: true, gpio4High: false }
        : { powered: true, gpio17High: true, gpio27High: false };
  const sigPin = mcu === 'arduino_uno' ? 'D13' : mcu === 'esp32_devkit' ? 'IO2' : 'GPIO17';

  return {
    id,
    mode,
    title,
    subtitle,
    difficulty,
    xpReward,
    brief: `Power the ${color.toUpperCase()} LED safely from the ${mcu.replace('_', ' ').toUpperCase()} pin ${sigPin} through the 220 Ω resistor back to GND.`,
    steps: [
      `Wire ${sigPin} → Resistor Lead A.`,
      'Wire Resistor Lead B → LED + Anode.',
      'Wire LED - Cathode → GND.',
      'Tap Simulate (▶) to verify!',
    ],
    hints: [`Make sure the board power toggle is ON and ${sigPin} is set HIGH.`],
    initialComponents: [
      { id: `${id}-mcu`, type: mcu, label: mcu.replace('_', ' ').toUpperCase(), position: { x: -3.8, y: 0, z: 0 }, rotationY: 0, properties: props },
      { id: `${id}-res`, type: 'resistor', label: '220Ω Resistor', position: { x: 0.6, y: 0, z: -1.6 }, rotationY: 0, properties: { resistanceOhms: 220 } },
      { id: `${id}-led`, type: 'led', label: `${color.toUpperCase()} LED`, position: { x: 3.8, y: 0, z: 0 }, rotationY: 0, properties: { color } },
    ],
    initialWires: [],
    evaluate(_components, wires, sim, isSimulating) {
      const noShorts = !sim?.diagnostics.some((d) => d.code === 'DIRECT_SHORT');
      const ledOn = Boolean(
        isSimulating &&
          sim &&
          Object.values(sim.components).some(
            (c) => c.led && (c.led.status === 'lit' || c.led.status === 'dim') && c.led.currentMa >= 1.5 && c.led.currentMa <= 28,
          ),
      );
      const objectives: MissionObjectiveResult[] = [
        { id: 'wires', label: 'Connect 3 wires without shorts', passed: wires.length >= 3 && noShorts },
        { id: 'led', label: `Light the ${color.toUpperCase()} LED from ${sigPin}`, passed: ledOn },
      ];
      const completed = objectives.every((o) => o.passed);
      return {
        missionId: this.id,
        completed,
        objectives,
        score: completed ? 100 : objectives.filter((o) => o.passed).length * 45,
        feedback: completed ? `Awesome! ${sigPin} drives your LED cleanly.` : 'Check your GPIO pin, resistor, and GND return.',
      };
    },
  };
}

function makeSolarMission(opts: {
  id: string;
  mode: 'learn' | 'challenge';
  title: string;
  subtitle: string;
  load: 'dc_motor' | 'cooling_fan' | 'water_pump' | 'buzzer';
  sunlightPct: number;
  xpReward: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}): MissionDefinition {
  const { id, mode, title, subtitle, load, sunlightPct, xpReward, difficulty } = opts;
  return {
    id,
    mode,
    title,
    subtitle,
    difficulty,
    xpReward,
    brief: `Wire the 6V Solar Panel directly to power the ${load.replace('_', ' ').toUpperCase()} using clean photovoltaic energy.`,
    steps: [
      'Wire Solar Panel +PV → Load positive pin.',
      'Wire Load GND → Solar Panel -PV.',
      'Tap Simulate (▶) and watch it run!',
    ],
    hints: ['Ensure sunlight intensity is high enough (≥ 70%) to drive the load smoothly.'],
    initialComponents: [
      { id: `${id}-sol`, type: 'solar_panel', label: '6V Solar Panel', position: { x: -3.2, y: 0, z: 0 }, rotationY: 0, properties: { sunlightPct } },
      { id: `${id}-load`, type: load, label: load.replace('_', ' ').toUpperCase(), position: { x: 2.8, y: 0, z: 0 }, rotationY: 0, properties: load === 'buzzer' ? { soundEnabled: false } : {} },
    ],
    initialWires: [],
    evaluate(_components, wires, sim, isSimulating) {
      const running = Boolean(
        isSimulating &&
          sim &&
          Object.values(sim.components).some((c) => c.motor?.running || c.buzzer?.sounding),
      );
      const objectives: MissionObjectiveResult[] = [
        { id: 'w', label: 'Wire +PV and -PV to the load', passed: wires.length >= 2 },
        { id: 'run', label: 'Energize the solar load in Simulation', passed: running },
      ];
      const completed = objectives.every((o) => o.passed);
      return {
        missionId: this.id,
        completed,
        objectives,
        score: completed ? 100 : objectives.filter((o) => o.passed).length * 45,
        feedback: completed ? 'Clean energy success! Powered 100% by sunlight.' : 'Connect both solar terminals and tap Simulate.',
      };
    },
  };
}

function makeSensorMission(opts: {
  id: string;
  mode: 'learn' | 'challenge';
  title: string;
  subtitle: string;
  sensor: 'sensor_ultrasonic' | 'sensor_temp_humidity' | 'sensor_soil_moisture' | 'sensor_pir';
  sensorProps: Record<string, number | boolean>;
  xpReward: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}): MissionDefinition {
  const { id, mode, title, subtitle, sensor, sensorProps, xpReward, difficulty } = opts;
  return {
    id,
    mode,
    title,
    subtitle,
    difficulty,
    xpReward,
    brief: `Power the ${sensor.replace('sensor_', '').replace('_', ' ').toUpperCase()} module from Arduino 5V/GND and trigger its active HIGH output signal.`,
    steps: [
      'Wire Arduino 5V → Sensor VCC.',
      'Wire Arduino GND → Sensor GND.',
      'Tap Simulate (▶) and confirm the sensor triggers!',
    ],
    hints: ['Check that the sensor VCC receives ≥ 3.8V and GND is connected back to Arduino.'],
    initialComponents: [
      { id: `${id}-ard`, type: 'arduino_uno', label: 'Arduino UNO', position: { x: -3.6, y: 0, z: 0 }, rotationY: 0, properties: { powered: true, d13High: true, d12High: false } },
      { id: `${id}-sen`, type: sensor, label: 'Sensor Module', position: { x: 2.2, y: 0, z: 0 }, rotationY: 0, properties: sensorProps },
    ],
    initialWires: [],
    evaluate(components, _wires, sim, isSimulating) {
      const sen = components.find((c) => c.type === sensor);
      const state = isSimulating && sim && sen ? sim.components[sen.id]?.sensor : undefined;
      const objectives: MissionObjectiveResult[] = [
        { id: 'pwr', label: 'Power the sensor module (VCC & GND)', passed: Boolean(state?.powered) },
        { id: 'trig', label: 'Trigger the sensor output signal', passed: Boolean(state?.triggered) },
      ];
      const completed = objectives.every((o) => o.passed);
      return {
        missionId: this.id,
        completed,
        objectives,
        score: completed ? 100 : objectives.filter((o) => o.passed).length * 45,
        feedback: completed ? `Sensor online! ${state?.readingText ?? ''}` : 'Wire 5V → VCC and GND → GND, then Simulate.',
      };
    },
  };
}

function makeRobotMission(opts: {
  id: string;
  mode: 'learn' | 'challenge';
  title: string;
  subtitle: string;
  targetMotion: 'FORWARD' | 'TURN LEFT' | 'TURN RIGHT';
  xpReward: number;
  difficulty: 'intermediate' | 'advanced';
}): MissionDefinition {
  const { id, mode, title, subtitle, targetMotion, xpReward, difficulty } = opts;
  return {
    id,
    mode,
    title,
    subtitle,
    difficulty,
    xpReward,
    brief: `Wire the Arduino UNO to the 2WD Robot Car + L298N and steer the rover into ${targetMotion} motion!`,
    steps: [
      'Wire Arduino 5V → Robot VCC and GND → Robot GND.',
      'Wire Arduino D13 → L_IN and D12 → R_IN.',
      `Toggle D13/D12 in Arduino Info so the robot executes ${targetMotion}.`,
    ],
    hints: [
      'FORWARD = both D13 & D12 ON. TURN RIGHT = D13 ON only. TURN LEFT = D12 ON only.',
    ],
    initialComponents: [
      { id: `${id}-ard`, type: 'arduino_uno', label: 'Arduino UNO', position: { x: -3.6, y: 0, z: 0 }, rotationY: 0, properties: { powered: true, d13High: false, d12High: false } },
      { id: `${id}-car`, type: 'robot_chassis', label: '2WD Robot Car', position: { x: 2.6, y: 0, z: 0 }, rotationY: 0, properties: {} },
    ],
    initialWires: [],
    evaluate(components, _wires, sim, isSimulating) {
      const car = components.find((c) => c.type === 'robot_chassis');
      const rState = isSimulating && sim && car ? sim.components[car.id]?.robot : undefined;
      const objectives: MissionObjectiveResult[] = [
        { id: 'pwr', label: 'Power the L298N driver (VCC & GND)', passed: Boolean(rState?.powered) },
        { id: 'mot', label: `Achieve ${targetMotion} wheel motion`, passed: Boolean(rState?.motion === targetMotion) },
      ];
      const completed = objectives.every((o) => o.passed);
      return {
        missionId: this.id,
        completed,
        objectives,
        score: completed ? 100 : objectives.filter((o) => o.passed).length * 45,
        feedback: completed ? `Rover maneuver complete: ${targetMotion}!` : `Check VCC/GND and toggle D13/D12 for ${targetMotion}.`,
      };
    },
  };
}

export const EXTRA_MISSIONS: MissionDefinition[] = [
  // 1-14: DC & LED Labs (Learn & Challenge)
  makeLedMission({ id: 'm-led-green-9v', mode: 'learn', title: '9V Green Indicator', subtitle: 'Safe 330Ω green LED loop', difficulty: 'beginner', xpReward: 90, voltage: 9, ohms: 330, color: 'green' }),
  makeLedMission({ id: 'm-led-yellow-9v', mode: 'learn', title: 'Amber Hazard Beacon', subtitle: 'Yellow LED on 9V battery', difficulty: 'beginner', xpReward: 90, voltage: 9, ohms: 330, color: 'yellow' }),
  makeLedMission({ id: 'm-led-blue-9v', mode: 'learn', title: 'Blue Power Light', subtitle: 'Blue LED with 470Ω resistor', difficulty: 'beginner', xpReward: 100, voltage: 9, ohms: 470, color: 'blue' }),
  makeLedMission({ id: 'm-led-white-9v', mode: 'learn', title: 'White Workbench Lamp', subtitle: 'White LED safe DC circuit', difficulty: 'beginner', xpReward: 100, voltage: 9, ohms: 470, color: 'white' }),
  makeLedMission({ id: 'm-led-5v-red', mode: 'learn', title: '5V USB Red LED', subtitle: 'USB-voltage indicator build', difficulty: 'beginner', xpReward: 100, voltage: 5, ohms: 220, color: 'red' }),
  makeLedMission({ id: 'm-led-5v-green', mode: 'learn', title: '5V USB Green LED', subtitle: 'Safe 220Ω green indicator', difficulty: 'beginner', xpReward: 100, voltage: 5, ohms: 220, color: 'green' }),
  makeLedMission({ id: 'm-led-12v-red', mode: 'challenge', title: '12V Auto Red Brake', subtitle: 'Limit 12V supply with 1kΩ', difficulty: 'intermediate', xpReward: 140, voltage: 12, ohms: 1000, color: 'red' }),
  makeLedMission({ id: 'm-led-12v-blue', mode: 'challenge', title: '12V Marine Blue Light', subtitle: 'High-voltage safe LED regulation', difficulty: 'intermediate', xpReward: 150, voltage: 12, ohms: 1000, color: 'blue' }),
  makeLedMission({ id: 'm-sw-red-9v', mode: 'learn', title: 'Switched Red Alarm', subtitle: 'Toggle switch + 9V Red LED', difficulty: 'beginner', xpReward: 120, voltage: 9, ohms: 330, color: 'red', withSwitch: true }),
  makeLedMission({ id: 'm-sw-green-9v', mode: 'learn', title: 'Switched Green Lamp', subtitle: 'Toggle switch + Green LED', difficulty: 'beginner', xpReward: 120, voltage: 9, ohms: 330, color: 'green', withSwitch: true }),
  makeLedMission({ id: 'm-sw-blue-9v', mode: 'learn', title: 'Switched Blue Beacon', subtitle: 'Control a blue LED cleanly', difficulty: 'beginner', xpReward: 130, voltage: 9, ohms: 470, color: 'blue', withSwitch: true }),
  makeLedMission({ id: 'm-sw-white-9v', mode: 'learn', title: 'Pocket Flashlight', subtitle: 'Latching switch + White LED', difficulty: 'beginner', xpReward: 130, voltage: 9, ohms: 470, color: 'white', withSwitch: true }),
  makeLedMission({ id: 'm-ch-12v-sw-yellow', mode: 'challenge', title: '12V Dashboard Toggle', subtitle: 'Switched 12V amber warning', difficulty: 'advanced', xpReward: 190, voltage: 12, ohms: 1000, color: 'yellow', withSwitch: true }),
  makeLedMission({ id: 'm-ch-12v-sw-white', mode: 'challenge', title: '12V Dome Light Puzzle', subtitle: 'Safe switched interior lamp', difficulty: 'advanced', xpReward: 200, voltage: 12, ohms: 1000, color: 'white', withSwitch: true }),

  // 15-26: Arduino, ESP32 & Raspberry Pi Missions
  makeMcuMission({ id: 'm-ard-red', mode: 'learn', title: 'Arduino D13 Red Lab', subtitle: 'External Pin 13 LED driver', mcu: 'arduino_uno', color: 'red', xpReward: 110, difficulty: 'beginner' }),
  makeMcuMission({ id: 'm-ard-green', mode: 'learn', title: 'Arduino D13 Green Lab', subtitle: 'Drive green status indicator', mcu: 'arduino_uno', color: 'green', xpReward: 110, difficulty: 'beginner' }),
  makeMcuMission({ id: 'm-ard-yellow', mode: 'learn', title: 'Arduino D13 Yellow Lab', subtitle: 'Amber warning output on D13', mcu: 'arduino_uno', color: 'yellow', xpReward: 120, difficulty: 'beginner' }),
  makeMcuMission({ id: 'm-ard-blue', mode: 'learn', title: 'Arduino D13 Blue Lab', subtitle: 'Blue LED on 5V digital output', mcu: 'arduino_uno', color: 'blue', xpReward: 120, difficulty: 'beginner' }),
  makeMcuMission({ id: 'm-esp-red', mode: 'learn', title: 'ESP32 IO2 Red Status', subtitle: '3.3V IoT LED driver lab', mcu: 'esp32_devkit', color: 'red', xpReward: 140, difficulty: 'intermediate' }),
  makeMcuMission({ id: 'm-esp-green', mode: 'learn', title: 'ESP32 IO2 Heartbeat', subtitle: 'Wi-Fi node online indicator', mcu: 'esp32_devkit', color: 'green', xpReward: 140, difficulty: 'intermediate' }),
  makeMcuMission({ id: 'm-esp-blue', mode: 'challenge', title: 'ESP32 Blue Pairing LED', subtitle: 'Low-voltage blue LED puzzle', mcu: 'esp32_devkit', color: 'blue', xpReward: 180, difficulty: 'intermediate' }),
  makeMcuMission({ id: 'm-esp-white', mode: 'challenge', title: 'ESP32 Night Node', subtitle: '3.3V white LED efficiency test', mcu: 'esp32_devkit', color: 'white', xpReward: 190, difficulty: 'advanced' }),
  makeMcuMission({ id: 'm-rpi-red', mode: 'learn', title: 'Raspberry Pi Red GPIO', subtitle: 'GPIO17 output test build', mcu: 'raspberry_pi', color: 'red', xpReward: 140, difficulty: 'intermediate' }),
  makeMcuMission({ id: 'm-rpi-green', mode: 'learn', title: 'Raspberry Pi Ready LED', subtitle: 'Drive green status from Pi 4B', mcu: 'raspberry_pi', color: 'green', xpReward: 140, difficulty: 'intermediate' }),
  makeMcuMission({ id: 'm-rpi-yellow', mode: 'challenge', title: 'Pi Alert Indicator', subtitle: 'GPIO17 amber warning puzzle', mcu: 'raspberry_pi', color: 'yellow', xpReward: 180, difficulty: 'intermediate' }),
  makeMcuMission({ id: 'm-rpi-blue', mode: 'challenge', title: 'Pi Low-Power Blue LED', subtitle: '3.3V SBC drive challenge', mcu: 'raspberry_pi', color: 'blue', xpReward: 200, difficulty: 'advanced' }),

  // 27-34: Solar Clean Energy Labs & Challenges
  makeSolarMission({ id: 'm-sol-fan', mode: 'learn', title: 'Solar Cooling Fan', subtitle: 'Spin a 7-blade fan with sun', load: 'cooling_fan', sunlightPct: 95, xpReward: 130, difficulty: 'beginner' }),
  makeSolarMission({ id: 'm-sol-motor', mode: 'learn', title: 'Solar DC Gearmotor', subtitle: 'Power a maker wheel off-grid', load: 'dc_motor', sunlightPct: 90, xpReward: 130, difficulty: 'beginner' }),
  makeSolarMission({ id: 'm-sol-pump', mode: 'learn', title: 'Solar Water Pump', subtitle: 'Sun-powered irrigation pump', load: 'water_pump', sunlightPct: 100, xpReward: 150, difficulty: 'intermediate' }),
  makeSolarMission({ id: 'm-sol-buzzer', mode: 'learn', title: 'Solar Daylight Alert', subtitle: 'Activate buzzer with PV cell', load: 'buzzer', sunlightPct: 90, xpReward: 140, difficulty: 'beginner' }),
  makeSolarMission({ id: 'm-sol-ch-fan', mode: 'challenge', title: 'Cloudy Day Fan Puzzle', subtitle: 'Verify fan runs at 75% sun', load: 'cooling_fan', sunlightPct: 75, xpReward: 190, difficulty: 'intermediate' }),
  makeSolarMission({ id: 'm-sol-ch-motor', mode: 'challenge', title: 'Solar Rover Wheel Test', subtitle: 'High-efficiency PV motor drive', load: 'dc_motor', sunlightPct: 80, xpReward: 190, difficulty: 'intermediate' }),
  makeSolarMission({ id: 'm-sol-ch-pump', mode: 'challenge', title: 'Eco-Farm Pump Challenge', subtitle: 'Maximize flow on 6V panel', load: 'water_pump', sunlightPct: 95, xpReward: 220, difficulty: 'advanced' }),
  makeSolarMission({ id: 'm-sol-ch-buzzer', mode: 'challenge', title: 'Solar Noon Beep Alarm', subtitle: 'Trigger silent visual pulse', load: 'buzzer', sunlightPct: 85, xpReward: 180, difficulty: 'intermediate' }),

  // 35-46: Sensor Trigger Labs & Challenges
  makeSensorMission({ id: 'm-sen-us-1', mode: 'learn', title: 'Ultrasonic Close Check', subtitle: 'Detect object at 20 cm', sensor: 'sensor_ultrasonic', sensorProps: { distanceCm: 20 }, xpReward: 130, difficulty: 'beginner' }),
  makeSensorMission({ id: 'm-sen-us-2', mode: 'learn', title: 'Parking Sensor Setup', subtitle: 'HC-SR04 trigger at 12 cm', sensor: 'sensor_ultrasonic', sensorProps: { distanceCm: 12 }, xpReward: 140, difficulty: 'beginner' }),
  makeSensorMission({ id: 'm-sen-us-ch', mode: 'challenge', title: 'Proximity Threshold Lab', subtitle: 'Catch obstacle under 40 cm', sensor: 'sensor_ultrasonic', sensorProps: { distanceCm: 35 }, xpReward: 190, difficulty: 'intermediate' }),
  makeSensorMission({ id: 'm-sen-dht-1', mode: 'learn', title: 'DHT22 Heat Alert', subtitle: 'Trigger output at 34 °C', sensor: 'sensor_temp_humidity', sensorProps: { tempC: 34, humidityPct: 55 }, xpReward: 130, difficulty: 'beginner' }),
  makeSensorMission({ id: 'm-sen-dht-2', mode: 'learn', title: 'Greenhouse Climate Lab', subtitle: 'Read warm humid air (38 °C)', sensor: 'sensor_temp_humidity', sensorProps: { tempC: 38, humidityPct: 75 }, xpReward: 140, difficulty: 'intermediate' }),
  makeSensorMission({ id: 'm-sen-dht-ch', mode: 'challenge', title: 'Server Room Overheat', subtitle: 'Spot critical 45 °C spike', sensor: 'sensor_temp_humidity', sensorProps: { tempC: 45, humidityPct: 30 }, xpReward: 200, difficulty: 'advanced' }),
  makeSensorMission({ id: 'm-sen-soil-1', mode: 'learn', title: 'Dry Soil Detector', subtitle: 'Detect dry soil at 18%', sensor: 'sensor_soil_moisture', sensorProps: { moisturePct: 18 }, xpReward: 130, difficulty: 'beginner' }),
  makeSensorMission({ id: 'm-sen-soil-2', mode: 'learn', title: 'Desert Planter Test', subtitle: 'Critically dry reading (8%)', sensor: 'sensor_soil_moisture', sensorProps: { moisturePct: 8 }, xpReward: 140, difficulty: 'beginner' }),
  makeSensorMission({ id: 'm-sen-soil-ch', mode: 'challenge', title: 'Irrigation Threshold', subtitle: 'Trigger just under 40% (32%)', sensor: 'sensor_soil_moisture', sensorProps: { moisturePct: 32 }, xpReward: 190, difficulty: 'intermediate' }),
  makeSensorMission({ id: 'm-sen-pir-1', mode: 'learn', title: 'PIR Entry Sensor', subtitle: 'Detect doorway motion', sensor: 'sensor_pir', sensorProps: { motionDetected: true }, xpReward: 130, difficulty: 'beginner' }),
  makeSensorMission({ id: 'm-sen-pir-2', mode: 'learn', title: 'Hallway Motion Trigger', subtitle: 'Wire 5V PIR detector cleanly', sensor: 'sensor_pir', sensorProps: { motionDetected: true }, xpReward: 140, difficulty: 'beginner' }),
  makeSensorMission({ id: 'm-sen-pir-ch', mode: 'challenge', title: 'Security Zone Arming', subtitle: 'Verify 4.5V HIGH alert line', sensor: 'sensor_pir', sensorProps: { motionDetected: true }, xpReward: 180, difficulty: 'intermediate' }),

  // 47-52: 2WD Robot Car Driving Challenges
  makeRobotMission({ id: 'm-rob-fwd-1', mode: 'learn', title: 'Robot Car: First Drive', subtitle: 'Drive both wheels FORWARD', targetMotion: 'FORWARD', xpReward: 200, difficulty: 'intermediate' }),
  makeRobotMission({ id: 'm-rob-right-1', mode: 'learn', title: 'Robot Car: Pivot Right', subtitle: 'Spin left wheel only', targetMotion: 'TURN RIGHT', xpReward: 200, difficulty: 'intermediate' }),
  makeRobotMission({ id: 'm-rob-left-1', mode: 'learn', title: 'Robot Car: Pivot Left', subtitle: 'Spin right wheel only', targetMotion: 'TURN LEFT', xpReward: 200, difficulty: 'intermediate' }),
  makeRobotMission({ id: 'm-rob-ch-fwd', mode: 'challenge', title: 'Rover Sprint Challenge', subtitle: 'Dual-channel forward drive', targetMotion: 'FORWARD', xpReward: 250, difficulty: 'advanced' }),
  makeRobotMission({ id: 'm-rob-ch-right', mode: 'challenge', title: 'Obstacle Dodge Right', subtitle: 'Precision right-pivot test', targetMotion: 'TURN RIGHT', xpReward: 250, difficulty: 'advanced' }),
  makeRobotMission({ id: 'm-rob-ch-left', mode: 'challenge', title: 'Obstacle Dodge Left', subtitle: 'Precision left-pivot test', targetMotion: 'TURN LEFT', xpReward: 250, difficulty: 'advanced' }),
];
