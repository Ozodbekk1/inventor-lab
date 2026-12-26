import { ComponentDefinition } from './types';

/**
 * Sensors, Actuators, and Robotics component definitions:
 * Ultrasonic, Temp/Humidity, Soil Moisture, Light (LDR), PIR Motion,
 * DC Motor, Servo Motor, Cooling Fan, Water Pump, and 2WD Robot Chassis.
 */
export const SENSORS_ROBOTICS_CATALOG: Record<string, ComponentDefinition> = {
  sensor_ultrasonic: {
    type: 'sensor_ultrasonic',
    name: 'HC-SR04 Ultrasonic',
    shortName: 'Ultrasonic',
    category: 'sensors',
    specBadge: '5V · 5–200cm',
    description:
      'Twin-transducer acoustic distance sensor. When powered, outputs 5V on OUT when an object moves closer than 40 cm (ideal for automatic doors & robots!).',
    footprint: { width: 2.6, height: 1.25, depth: 1.3 },
    accentColor: '#0EA5E9',
    unlockLevel: 1,
    pins: [
      { id: 'vcc', label: 'VCC', kind: 'power_pos', polarity: 'positive', localPosition: { x: -0.54, y: 0.24, z: 0.56 } },
      { id: 'out', label: 'OUT', kind: 'signal_out', localPosition: { x: 0, y: 0.24, z: 0.56 } },
      { id: 'gnd', label: 'GND', kind: 'ground', polarity: 'negative', localPosition: { x: 0.54, y: 0.24, z: 0.56 } },
    ],
    properties: [
      { key: 'distanceCm', label: 'Object Distance', unit: 'cm', control: 'number', defaultValue: 25, min: 5, max: 200, step: 10 },
    ],
    simulationModelNote:
      'Draws ~15 mA when V_cc ≥ 3.8V; outputs proportional analog/trigger voltage on OUT (5V when distance ≤ 40 cm, scaling down to 0.3V at 200 cm).',
  },

  sensor_temp_humidity: {
    type: 'sensor_temp_humidity',
    name: 'DHT22 Temp & Humidity',
    shortName: 'Temp/Humid',
    category: 'sensors',
    specBadge: '3–5V · °C/%',
    description:
      'Digital/analog climate sensor measuring ambient temperature and relative humidity. Outputs high signal when temp ≥ 30 °C to drive cooling fans.',
    footprint: { width: 1.4, height: 1.65, depth: 0.9 },
    accentColor: '#38BDF8',
    unlockLevel: 1,
    pins: [
      { id: 'vcc', label: 'VCC', kind: 'power_pos', polarity: 'positive', localPosition: { x: -0.38, y: 0.24, z: 0.35 } },
      { id: 'out', label: 'DATA', kind: 'signal_out', localPosition: { x: 0, y: 0.24, z: 0.35 } },
      { id: 'gnd', label: 'GND', kind: 'ground', polarity: 'negative', localPosition: { x: 0.38, y: 0.24, z: 0.35 } },
    ],
    properties: [
      { key: 'tempC', label: 'Temperature', unit: '°C', control: 'number', defaultValue: 32, min: 0, max: 50, step: 2 },
      { key: 'humidityPct', label: 'Humidity', unit: '%', control: 'number', defaultValue: 55, min: 10, max: 95, step: 5 },
    ],
    simulationModelNote:
      'Draws ~2 mA when V_cc ≥ 3.0V; outputs scaled voltage (0–5V across 0–50 °C) on DATA pin.',
  },

  sensor_soil_moisture: {
    type: 'sensor_soil_moisture',
    name: 'Soil Moisture Sensor',
    shortName: 'Soil Sensor',
    category: 'sensors',
    specBadge: '5V · Dry Trig',
    description:
      'Two-prong gold-plated soil hygrometer probe. Outputs 5V HIGH on OUT when soil gets dry (< 40% moisture) to trigger a water pump or relay.',
    footprint: { width: 1.5, height: 0.55, depth: 3.0 },
    accentColor: '#10B981',
    unlockLevel: 1,
    pins: [
      { id: 'vcc', label: 'VCC', kind: 'power_pos', polarity: 'positive', localPosition: { x: -0.42, y: 0.34, z: -1.32 } },
      { id: 'out', label: 'DO/OUT', kind: 'signal_out', localPosition: { x: 0, y: 0.34, z: -1.32 } },
      { id: 'gnd', label: 'GND', kind: 'ground', polarity: 'negative', localPosition: { x: 0.42, y: 0.34, z: -1.32 } },
    ],
    properties: [
      { key: 'moisturePct', label: 'Soil Moisture', unit: '%', control: 'number', defaultValue: 22, min: 0, max: 100, step: 10 },
    ],
    simulationModelNote:
      'Draws ~5 mA when V_cc ≥ 3.3V; outputs 5V HIGH on DO/OUT when soil moisture < 40% (dry alert), else 0V.',
  },

  sensor_light: {
    type: 'sensor_light',
    name: 'LDR Light Sensor',
    shortName: 'Light LDR',
    category: 'sensors',
    specBadge: '500Ω–50kΩ',
    description:
      'Cadmium-sulfide photoresistor whose electrical resistance drops dramatically in bright light (500 Ω) and rises in darkness (50 kΩ).',
    footprint: { width: 1.2, height: 0.9, depth: 1.2 },
    accentColor: '#FACC15',
    unlockLevel: 1,
    pins: [
      { id: 'a', label: 'Lead A', kind: 'passive', localPosition: { x: -0.38, y: 0.26, z: 0 } },
      { id: 'b', label: 'Lead B', kind: 'passive', localPosition: { x: 0.38, y: 0.26, z: 0 } },
    ],
    properties: [
      { key: 'lightPct', label: 'Ambient Light', unit: '%', control: 'number', defaultValue: 80, min: 0, max: 100, step: 10 },
    ],
    simulationModelNote:
      'Exact ohmic photoresistor in MNA: logarithmic interpolation from 50 kΩ (0% dark) down to 500 Ω (100% bright light).',
  },

  sensor_pir: {
    type: 'sensor_pir',
    name: 'HC-SR501 PIR Motion',
    shortName: 'PIR Motion',
    category: 'sensors',
    specBadge: '5V · Motion',
    description:
      'Passive infrared Fresnel dome sensor. Outputs 3.3V–5V trigger pulse on OUT whenever motion is detected.',
    footprint: { width: 1.9, height: 1.35, depth: 1.9 },
    accentColor: '#F97316',
    unlockLevel: 1,
    pins: [
      { id: 'vcc', label: 'VCC', kind: 'power_pos', polarity: 'positive', localPosition: { x: -0.45, y: 0.28, z: 0.88 } },
      { id: 'out', label: 'OUT', kind: 'signal_out', localPosition: { x: 0, y: 0.28, z: 0.88 } },
      { id: 'gnd', label: 'GND', kind: 'ground', polarity: 'negative', localPosition: { x: 0.45, y: 0.28, z: 0.88 } },
    ],
    properties: [
      { key: 'motionDetected', label: 'Motion Detected', control: 'boolean', defaultValue: true },
    ],
    simulationModelNote:
      'Draws ~1 mA when V_cc ≥ 3.8V; drives OUT to 4.5V when Motion Detected is ON, else 0V.',
  },

  dc_motor: {
    type: 'dc_motor',
    name: 'DC Motor + Wheel',
    shortName: 'DC Motor',
    category: 'actuators',
    specBadge: '3–9V · RPM',
    description:
      'Brushed DC gearmotor fitted with a yellow maker wheel. Spins live in 3D proportional to voltage and reverses direction when polarity is swapped.',
    footprint: { width: 2.5, height: 1.5, depth: 1.6 },
    accentColor: '#EAB308',
    unlockLevel: 1,
    pins: [
      { id: 'pos', label: 'M+', kind: 'power_pos', polarity: 'positive', localPosition: { x: -1.18, y: 0.46, z: -0.25 } },
      { id: 'neg', label: 'M-', kind: 'power_neg', polarity: 'negative', localPosition: { x: -1.18, y: 0.46, z: 0.25 } },
    ],
    properties: [],
    simulationModelNote:
      'Steady-state armature impedance (24 Ω); calculates RPM (~45 RPM/V) and forward/reverse spin direction from signed terminal voltage.',
  },

  servo_motor: {
    type: 'servo_motor',
    name: 'SG90 Servo Motor',
    shortName: 'Servo SG90',
    category: 'actuators',
    specBadge: '5V · 0–180°',
    description:
      'Translucent-blue micro servo with animated white horn arm. Connect VCC & GND, then feed a sensor or potentiometer into SIG (0–5V maps linearly to 0°–180°)!',
    footprint: { width: 2.2, height: 1.7, depth: 1.1 },
    accentColor: '#2563EB',
    unlockLevel: 1,
    pins: [
      { id: 'vcc', label: 'VCC (Red)', kind: 'power_pos', polarity: 'positive', localPosition: { x: -0.95, y: 0.28, z: -0.28 } },
      { id: 'sig', label: 'SIG (Org)', kind: 'signal_in', localPosition: { x: -0.95, y: 0.28, z: 0 } },
      { id: 'gnd', label: 'GND (Brn)', kind: 'ground', polarity: 'negative', localPosition: { x: -0.95, y: 0.28, z: 0.28 } },
    ],
    properties: [
      { key: 'fallbackAngleDeg', label: 'Manual Angle (if SIG unwired)', unit: '°', control: 'number', defaultValue: 90, min: 0, max: 180, step: 15 },
    ],
    simulationModelNote:
      'Draws ~60 mA active load when V_cc ≥ 3.8V; horn rotates smoothly to (V_sig / 5V) × 180° (or manual angle if SIG is floating).',
  },

  cooling_fan: {
    type: 'cooling_fan',
    name: '5V Cooling Fan',
    shortName: 'Fan',
    category: 'actuators',
    specBadge: '5V · 7-Blade',
    description:
      'Axial brushless DC cooling fan with 7 curved blades that spin smoothly in 3D proportional to supply voltage.',
    footprint: { width: 2.3, height: 0.8, depth: 2.3 },
    accentColor: '#06B6D4',
    unlockLevel: 1,
    pins: [
      { id: 'pos', label: '+5V', kind: 'power_pos', polarity: 'positive', localPosition: { x: -1.18, y: 0.26, z: -0.3 } },
      { id: 'neg', label: 'GND', kind: 'power_neg', polarity: 'negative', localPosition: { x: -1.18, y: 0.26, z: 0.3 } },
    ],
    properties: [],
    simulationModelNote:
      'Modeled as 35 Ω brushless DC load; spins when forward-biased with V ≥ 2.0V (~600 RPM/V).',
  },

  water_pump: {
    type: 'water_pump',
    name: 'Mini Water Pump',
    shortName: 'Water Pump',
    category: 'actuators',
    specBadge: '5V · 1.2L/m',
    description:
      'Centrifugal mini greenhouse water pump with vertical outlet nozzle and live animated water spray plume when energized.',
    footprint: { width: 2.1, height: 1.55, depth: 1.6 },
    accentColor: '#0EA5E9',
    unlockLevel: 1,
    pins: [
      { id: 'pos', label: '+V', kind: 'power_pos', polarity: 'positive', localPosition: { x: -1.05, y: 0.28, z: -0.28 } },
      { id: 'neg', label: 'GND', kind: 'power_neg', polarity: 'negative', localPosition: { x: -1.05, y: 0.28, z: 0.28 } },
    ],
    properties: [],
    simulationModelNote:
      'Modeled as 28 Ω DC pump load; pumps water when |V| ≥ 2.5V with flow rate proportional to power.',
  },

  robot_chassis: {
    type: 'robot_chassis',
    name: '2WD Robot Car + L298N',
    shortName: '2WD Robot',
    category: 'robotics',
    specBadge: '2WD · Driver',
    description:
      'Complete 2WD robotic chassis featuring dual TT gearmotors, rubber traction wheels, caster ball, and onboard L298N H-Bridge motor driver. Energize L_IN & R_IN to drive!',
    footprint: { width: 3.6, height: 1.35, depth: 3.2 },
    accentColor: '#F43F5E',
    unlockLevel: 1,
    pins: [
      { id: 'vcc', label: 'VCC', kind: 'power_pos', polarity: 'positive', localPosition: { x: -1.05, y: 0.78, z: -1.42 } },
      { id: 'gnd', label: 'GND', kind: 'ground', polarity: 'negative', localPosition: { x: -0.35, y: 0.78, z: -1.42 } },
      { id: 'l_in', label: 'L_IN', kind: 'signal_in', localPosition: { x: 0.35, y: 0.78, z: -1.42 } },
      { id: 'r_in', label: 'R_IN', kind: 'signal_in', localPosition: { x: 1.05, y: 0.78, z: -1.42 } },
    ],
    properties: [],
    simulationModelNote:
      'Dual-channel H-bridge logic: when VCC ≥ 4.0V, L_IN ≥ 2.5V spins Left Wheel and R_IN ≥ 2.5V spins Right Wheel independently.',
  },
};
