import { ComponentDefinition } from './types';

/**
 * Additional classic electronics components:
 * 4xAA 6V Battery Pack, 1N4007 Diode, 2N2222 NPN Transistor,
 * 7-Segment LED Display, OLED 128x64 I2C Display, Dual-Axis Joystick,
 * Flame Sensor, and VS1838B IR Receiver.
 */
export const MORE_PARTS_CATALOG: Record<string, ComponentDefinition> = {
  battery_4xaa: {
    type: 'battery_4xaa',
    name: '4×AA 6V Battery Pack',
    shortName: '4×AA Pack',
    category: 'power',
    specBadge: '6V DC · Pack',
    description:
      'Classic 4-cell AA holder providing steady 6V DC power — ideal for 2WD robot cars, servos, and motors.',
    footprint: { width: 3.1, height: 0.9, depth: 2.3 },
    accentColor: '#F59E0B',
    unlockLevel: 1,
    pins: [
      { id: 'pos', label: '+6V', kind: 'power_pos', polarity: 'positive', localPosition: { x: 1.62, y: 0.42, z: -0.45 } },
      { id: 'neg', label: 'GND', kind: 'power_neg', polarity: 'negative', localPosition: { x: 1.62, y: 0.42, z: 0.45 } },
    ],
    properties: [
      {
        key: 'voltage',
        label: 'Pack Voltage',
        unit: 'V',
        control: 'select',
        defaultValue: 6,
        options: [
          { label: '4.8 V (NiMH)', value: 4.8 },
          { label: '6.0 V (Alkaline)', value: 6 },
        ],
      },
    ],
    simulationModelNote: 'DC voltage source in series with 0.4 Ω internal pack resistance.',
  },

  diode_1n4007: {
    type: 'diode_1n4007',
    name: '1N4007 Rectifier Diode',
    shortName: '1N4007 Diode',
    category: 'passive',
    specBadge: '0.7V · 1A',
    description:
      'One-way silicon valve. Allows current from Anode to Cathode (silver stripe band) and blocks reverse current.',
    footprint: { width: 2.1, height: 0.55, depth: 0.7 },
    accentColor: '#94A3B8',
    unlockLevel: 1,
    pins: [
      { id: 'anode', label: 'Anode (+)', kind: 'anode', polarity: 'positive', localPosition: { x: -1.0, y: 0.28, z: 0 } },
      { id: 'cathode', label: 'Cathode (-)', kind: 'cathode', polarity: 'negative', localPosition: { x: 1.0, y: 0.28, z: 0 } },
    ],
    properties: [],
    simulationModelNote: 'Forward voltage drop ~0.7 V; high reverse blocking impedance (10 MΩ).',
  },

  transistor_npn: {
    type: 'transistor_npn',
    name: '2N2222 NPN Transistor',
    shortName: 'NPN 2N2222',
    category: 'passive',
    specBadge: 'TO-92 · Switch',
    description:
      'Classic TO-92 BJT switching transistor. A small signal on Base (B) switches current between Collector (C) and Emitter (E).',
    footprint: { width: 1.4, height: 1.1, depth: 0.9 },
    accentColor: '#A78BFA',
    unlockLevel: 1,
    pins: [
      { id: 'c', label: 'C', kind: 'passive', localPosition: { x: -0.42, y: 0.26, z: 0 } },
      { id: 'b', label: 'B', kind: 'signal_in', localPosition: { x: 0, y: 0.26, z: 0 } },
      { id: 'e', label: 'E', kind: 'ground', polarity: 'negative', localPosition: { x: 0.42, y: 0.26, z: 0 } },
    ],
    properties: [
      { key: 'enabled', label: 'Base Trigger (ON)', control: 'boolean', defaultValue: true },
    ],
    simulationModelNote: 'Simplified BJT switch model: low C–E resistance when triggered, open otherwise.',
  },

  seven_segment: {
    type: 'seven_segment',
    name: '7-Segment LED Display',
    shortName: '7-Segment',
    category: 'output',
    specBadge: '0–9 · Red',
    description:
      'Classic single-digit numeric LED module. Power VCC & GND to illuminate digits 0 through 9 with a crisp red glow.',
    footprint: { width: 1.9, height: 0.65, depth: 2.5 },
    accentColor: '#EF4444',
    unlockLevel: 1,
    pins: [
      { id: 'vcc', label: 'VCC', kind: 'power_pos', polarity: 'positive', localPosition: { x: -0.5, y: 0.28, z: 1.2 } },
      { id: 'gnd', label: 'GND', kind: 'ground', polarity: 'negative', localPosition: { x: 0.5, y: 0.28, z: 1.2 } },
    ],
    properties: [
      { key: 'digit', label: 'Display Digit', control: 'number', defaultValue: 8, min: 0, max: 9, step: 1 },
    ],
    simulationModelNote: 'Illuminates selected digit (0–9) when supplied with V ≥ 2.5 V.',
  },

  oled_ssd1306: {
    type: 'oled_ssd1306',
    name: 'OLED 128×64 I2C Screen',
    shortName: 'OLED I2C',
    category: 'output',
    specBadge: '0.96" · I2C',
    description:
      'Ultra-crisp 0.96-inch monochrome OLED display module with dual-zone yellow/cyan pixels over a matte blue PCB.',
    footprint: { width: 2.8, height: 0.48, depth: 2.4 },
    accentColor: '#38BDF8',
    unlockLevel: 1,
    pins: [
      { id: 'vcc', label: 'VCC', kind: 'power_pos', polarity: 'positive', localPosition: { x: -0.75, y: 0.28, z: -1.06 } },
      { id: 'gnd', label: 'GND', kind: 'ground', polarity: 'negative', localPosition: { x: -0.25, y: 0.28, z: -1.06 } },
      { id: 'scl', label: 'SCL', kind: 'signal_in', localPosition: { x: 0.25, y: 0.28, z: -1.06 } },
      { id: 'sda', label: 'SDA', kind: 'signal_in', localPosition: { x: 0.75, y: 0.28, z: -1.06 } },
    ],
    properties: [
      {
        key: 'screenText',
        label: 'Screen Text',
        control: 'select',
        defaultValue: 'INVENTOR LAB',
        options: [
          { label: 'INVENTOR LAB', value: 'INVENTOR LAB' },
          { label: 'TEMP: 26C OK', value: 'TEMP: 26C OK' },
          { label: 'ROBOT ONLINE', value: 'ROBOT ONLINE' },
          { label: 'VOLT: 5.0V', value: 'VOLT: 5.0V' },
        ],
      },
    ],
    simulationModelNote: 'Lights up crisp OLED graphics when VCC/GND are powered.',
  },

  joystick_module: {
    type: 'joystick_module',
    name: 'Dual-Axis Joystick',
    shortName: 'Joystick',
    category: 'input',
    specBadge: 'X/Y · Analog',
    description:
      'PlayStation-style 2-axis thumbstick module. Adjust X/Y tilt in Properties to steer servos or your 2WD robot car!',
    footprint: { width: 2.5, height: 1.45, depth: 2.5 },
    accentColor: '#F43F5E',
    unlockLevel: 1,
    pins: [
      { id: 'vcc', label: 'VCC', kind: 'power_pos', polarity: 'positive', localPosition: { x: -0.8, y: 0.3, z: 1.15 } },
      { id: 'vrx', label: 'VRX', kind: 'signal_out', localPosition: { x: -0.25, y: 0.3, z: 1.15 } },
      { id: 'vry', label: 'VRY', kind: 'signal_out', localPosition: { x: 0.25, y: 0.3, z: 1.15 } },
      { id: 'gnd', label: 'GND', kind: 'ground', polarity: 'negative', localPosition: { x: 0.8, y: 0.3, z: 1.15 } },
    ],
    properties: [
      { key: 'axisX', label: 'X Axis (Left/Right)', unit: '%', control: 'number', defaultValue: 50, min: 0, max: 100, step: 25 },
      { key: 'axisY', label: 'Y Axis (Fwd/Back)', unit: '%', control: 'number', defaultValue: 50, min: 0, max: 100, step: 25 },
    ],
    simulationModelNote: 'Tilts the 3D thumbstick visually; VRX/VRY model dual 10 kΩ axis pots.',
  },

  sensor_flame: {
    type: 'sensor_flame',
    name: 'IR Flame Sensor',
    shortName: 'Flame Sensor',
    category: 'sensors',
    specBadge: '5V · Fire IR',
    description:
      '760–1100 nm infrared flame detector module with dark photodiode tip and comparator trim-pot.',
    footprint: { width: 1.5, height: 0.7, depth: 2.5 },
    accentColor: '#F97316',
    unlockLevel: 1,
    pins: [
      { id: 'vcc', label: 'VCC', kind: 'power_pos', polarity: 'positive', localPosition: { x: -0.42, y: 0.28, z: 1.1 } },
      { id: 'out', label: 'DO', kind: 'signal_out', localPosition: { x: 0, y: 0.28, z: 1.1 } },
      { id: 'gnd', label: 'GND', kind: 'ground', polarity: 'negative', localPosition: { x: 0.42, y: 0.28, z: 1.1 } },
    ],
    properties: [
      { key: 'flameDetected', label: 'Flame Detected', control: 'boolean', defaultValue: true },
    ],
    simulationModelNote: 'Lights alert LED when flameDetected is ON and module is powered.',
  },

  ir_receiver: {
    type: 'ir_receiver',
    name: 'VS1838B IR Receiver',
    shortName: 'IR Receiver',
    category: 'sensors',
    specBadge: '38kHz · Remote',
    description:
      'Metal-caged 38 kHz infrared remote receiver dome used to control Arduino robots with TV-style remotes.',
    footprint: { width: 1.3, height: 1.05, depth: 1.1 },
    accentColor: '#64748B',
    unlockLevel: 1,
    pins: [
      { id: 'out', label: 'OUT', kind: 'signal_out', localPosition: { x: -0.35, y: 0.24, z: 0 } },
      { id: 'gnd', label: 'GND', kind: 'ground', polarity: 'negative', localPosition: { x: 0, y: 0.24, z: 0 } },
      { id: 'vcc', label: 'VCC', kind: 'power_pos', polarity: 'positive', localPosition: { x: 0.35, y: 0.24, z: 0 } },
    ],
    properties: [
      { key: 'signalActive', label: 'Remote Signal Active', control: 'boolean', defaultValue: false },
    ],
    simulationModelNote: 'Visual IR demodulator receiver for remote-control robotics builds.',
  },
};
