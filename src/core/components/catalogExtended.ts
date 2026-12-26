import { ComponentDefinition } from './types';

/**
 * Extended Electronics: ESP32, Raspberry Pi, Solar Panel, RGB LED,
 * Capacitor, Potentiometer, Relay, Buzzer, and 16x2 LCD Display.
 */
export const EXTENDED_ELECTRONICS_CATALOG: Record<string, ComponentDefinition> = {
  esp32_devkit: {
    type: 'esp32_devkit',
    name: 'ESP32 DevKit v1',
    shortName: 'ESP32',
    category: 'microcontrollers',
    specBadge: '3.3V · WiFi/BT',
    description:
      'Dual-core 3.3V Wi-Fi & Bluetooth microcontroller board with ESP-WROOM-32 RF shield, 3.3V rail, and controllable GPIO outputs.',
    footprint: { width: 3.9, height: 0.75, depth: 2.2 },
    accentColor: '#38BDF8',
    unlockLevel: 1,
    pins: [
      { id: '3v3', label: '3.3V', kind: 'power_pos', polarity: 'positive', localPosition: { x: -1.25, y: 0.42, z: 0.92 } },
      { id: 'gnd1', label: 'GND', kind: 'ground', polarity: 'negative', internalBusId: 'esp_gnd', localPosition: { x: -0.65, y: 0.42, z: 0.92 } },
      { id: 'gnd2', label: 'GND', kind: 'ground', polarity: 'negative', internalBusId: 'esp_gnd', localPosition: { x: -1.25, y: 0.42, z: -0.92 } },
      { id: 'gpio2', label: 'IO2', kind: 'digital_io', localPosition: { x: -0.65, y: 0.42, z: -0.92 } },
      { id: 'gpio4', label: 'IO4', kind: 'digital_io', localPosition: { x: -0.05, y: 0.42, z: -0.92 } },
      { id: 'gpio18', label: 'IO18', kind: 'digital_io', localPosition: { x: 0.55, y: 0.42, z: -0.92 } },
      { id: 'gpio32', label: 'IO32', kind: 'analog_in', localPosition: { x: 0.55, y: 0.42, z: 0.92 } },
    ],
    properties: [
      { key: 'powered', label: 'USB Power', control: 'boolean', defaultValue: true },
      { key: 'gpio2High', label: 'GPIO2 (Built-in LED) HIGH 3.3V', control: 'boolean', defaultValue: true },
      { key: 'gpio4High', label: 'GPIO4 Output HIGH 3.3V', control: 'boolean', defaultValue: false },
    ],
    simulationModelNote:
      'Regulated 3.3V rail (0.25 Ω) and 3.3V CMOS GPIO outputs (35 Ω driver impedance). Full Xtensa binary emulation is not yet implemented.',
  },

  raspberry_pi: {
    type: 'raspberry_pi',
    name: 'Raspberry Pi 4B',
    shortName: 'Raspberry Pi',
    category: 'microcontrollers',
    specBadge: '5V/3.3V · SBC',
    description:
      'Single-board computer with 40-pin GPIO header, dual USB-3.0, Ethernet, and regulated 5V / 3.3V power pins.',
    footprint: { width: 4.8, height: 1.0, depth: 3.2 },
    accentColor: '#EC4899',
    unlockLevel: 1,
    pins: [
      { id: '5v', label: '5V', kind: 'power_pos', polarity: 'positive', localPosition: { x: -1.55, y: 0.56, z: -1.26 } },
      { id: '3v3', label: '3.3V', kind: 'power_pos', polarity: 'positive', localPosition: { x: -0.95, y: 0.56, z: -1.26 } },
      { id: 'gnd', label: 'GND', kind: 'ground', polarity: 'negative', localPosition: { x: -0.35, y: 0.56, z: -1.26 } },
      { id: 'gpio17', label: 'GPIO17', kind: 'digital_io', localPosition: { x: 0.25, y: 0.56, z: -1.26 } },
      { id: 'gpio27', label: 'GPIO27', kind: 'digital_io', localPosition: { x: 0.85, y: 0.56, z: -1.26 } },
    ],
    properties: [
      { key: 'powered', label: 'USB-C Power', control: 'boolean', defaultValue: true },
      { key: 'gpio17High', label: 'GPIO17 HIGH (3.3V)', control: 'boolean', defaultValue: true },
      { key: 'gpio27High', label: 'GPIO27 HIGH (3.3V)', control: 'boolean', defaultValue: false },
    ],
    simulationModelNote:
      'Visual 1:1 SBC model providing regulated 5V/3.3V rails and 3.3V GPIO drivers (35 Ω). Does not emulate Linux OS.',
  },

  solar_panel: {
    type: 'solar_panel',
    name: '6V Solar Panel',
    shortName: 'Solar Panel',
    category: 'power',
    specBadge: '0–6V · PV',
    description:
      'Monocrystalline silicon photovoltaic array. Adjust Sunlight intensity to generate clean DC voltage up to 6.2V.',
    footprint: { width: 3.6, height: 0.38, depth: 2.5 },
    accentColor: '#0284C7',
    unlockLevel: 1,
    pins: [
      { id: 'pos', label: '+PV', kind: 'power_pos', polarity: 'positive', localPosition: { x: -1.25, y: 0.28, z: 1.32 } },
      { id: 'neg', label: '-PV', kind: 'power_neg', polarity: 'negative', localPosition: { x: 1.25, y: 0.28, z: 1.32 } },
    ],
    properties: [
      { key: 'sunlightPct', label: 'Sunlight Intensity', unit: '%', control: 'number', defaultValue: 85, min: 0, max: 100, step: 10 },
    ],
    simulationModelNote:
      'Irradiance-scaled DC voltage source (0–6.2V) with irradiance-dependent internal resistance (4 Ω at full sun, 200 Ω in shade).',
  },

  capacitor: {
    type: 'capacitor',
    name: 'Electrolytic Capacitor',
    shortName: 'Capacitor',
    category: 'passive',
    specBadge: '100µF · Polar',
    description:
      'Polarized aluminum electrolytic capacitor that stores electrostatic energy (E = ½CV²) and blocks steady-state DC current.',
    footprint: { width: 1.1, height: 1.45, depth: 1.1 },
    accentColor: '#2563EB',
    unlockLevel: 1,
    pins: [
      { id: 'pos', label: '+ Lead', kind: 'anode', polarity: 'positive', localPosition: { x: -0.34, y: 0.24, z: 0 } },
      { id: 'neg', label: '- Stripe', kind: 'cathode', polarity: 'negative', localPosition: { x: 0.34, y: 0.24, z: 0 } },
    ],
    properties: [
      {
        key: 'capacitanceUf',
        label: 'Capacitance',
        unit: 'µF',
        control: 'select',
        defaultValue: 100,
        options: [
          { label: '10 µF', value: 10 },
          { label: '100 µF', value: 100 },
          { label: '470 µF', value: 470 },
          { label: '1000 µF', value: 1000 },
        ],
      },
    ],
    simulationModelNote:
      'Steady-state DC open circuit (100 MΩ leakage) computing real steady-state charge voltage and stored energy ½CV². Time-domain RC charging curves require a transient/SPICE solver.',
  },

  potentiometer: {
    type: 'potentiometer',
    name: '10kΩ Potentiometer',
    shortName: 'Potentiometer',
    category: 'passive',
    specBadge: '10kΩ · Knob',
    description:
      '3-terminal rotary variable resistor & voltage divider. Turn the knob from 0% to 100% to continuously control brightness or signal voltage.',
    footprint: { width: 1.7, height: 1.4, depth: 1.7 },
    accentColor: '#06B6D4',
    unlockLevel: 1,
    pins: [
      { id: 'vcc', label: 'Pin 1 (+)', kind: 'passive', polarity: 'positive', localPosition: { x: -0.52, y: 0.26, z: 0.78 } },
      { id: 'wiper', label: 'Wiper', kind: 'signal_out', polarity: 'neutral', localPosition: { x: 0, y: 0.26, z: 0.78 } },
      { id: 'gnd', label: 'Pin 3 (-)', kind: 'passive', polarity: 'negative', localPosition: { x: 0.52, y: 0.26, z: 0.78 } },
    ],
    properties: [
      { key: 'wiperPct', label: 'Knob Position', unit: '%', control: 'number', defaultValue: 50, min: 0, max: 100, step: 10 },
      {
        key: 'totalOhms',
        label: 'Total Resistance',
        unit: 'Ω',
        control: 'select',
        defaultValue: 1000,
        options: [
          { label: '500 Ω (LED Dimmer)', value: 500 },
          { label: '1 kΩ', value: 1000 },
          { label: '10 kΩ (Signal Divider)', value: 10000 },
        ],
      },
    ],
    simulationModelNote:
      'Exact two-resistor MNA voltage divider: R1 = R·(1 - α) between Pin 1 & Wiper, R2 = R·α between Wiper & Pin 3.',
  },

  relay_module: {
    type: 'relay_module',
    name: '5V SPDT Relay',
    shortName: 'Relay',
    category: 'passive',
    specBadge: '5V · SPDT',
    description:
      'Electromagnetic switch: energizing the 5V coil (≥3.5V) clicks the internal armature to connect COM to NO instead of NC.',
    footprint: { width: 2.2, height: 1.35, depth: 1.8 },
    accentColor: '#3B82F6',
    unlockLevel: 1,
    pins: [
      { id: 'coil_pos', label: 'COIL+', kind: 'signal_in', polarity: 'positive', localPosition: { x: -0.95, y: 0.28, z: -0.42 } },
      { id: 'coil_neg', label: 'COIL-', kind: 'ground', polarity: 'negative', localPosition: { x: -0.95, y: 0.28, z: 0.42 } },
      { id: 'com', label: 'COM', kind: 'passive', localPosition: { x: 0.95, y: 0.28, z: 0 } },
      { id: 'no', label: 'NO', kind: 'passive', localPosition: { x: 0.95, y: 0.28, z: -0.55 } },
      { id: 'nc', label: 'NC', kind: 'passive', localPosition: { x: 0.95, y: 0.28, z: 0.55 } },
    ],
    properties: [],
    simulationModelNote:
      '70 Ω DC coil model; iteratively latches COM↔NO (0.05 Ω) when |V_coil| ≥ 3.5V, else COM↔NC.',
  },

  rgb_led: {
    type: 'rgb_led',
    name: '5mm RGB LED',
    shortName: 'RGB LED',
    category: 'output',
    specBadge: '3-Ch · Common-',
    description:
      'Common-cathode 4-pin RGB LED containing independent Red, Green, and Blue emitters that blend live light in 3D.',
    footprint: { width: 1.6, height: 1.45, depth: 1.3 },
    accentColor: '#A855F7',
    unlockLevel: 1,
    pins: [
      { id: 'r', label: 'R (+)', kind: 'anode', polarity: 'positive', localPosition: { x: -0.56, y: 0.26, z: 0 } },
      { id: 'cathode', label: 'GND (-)', kind: 'cathode', polarity: 'negative', localPosition: { x: -0.18, y: 0.26, z: 0 } },
      { id: 'g', label: 'G (+)', kind: 'anode', polarity: 'positive', localPosition: { x: 0.2, y: 0.26, z: 0 } },
      { id: 'b', label: 'B (+)', kind: 'anode', polarity: 'positive', localPosition: { x: 0.58, y: 0.26, z: 0 } },
    ],
    properties: [],
    simulationModelNote:
      'Three independent piecewise-linear LED diodes sharing a common cathode (Vf: R 2.0V, G 2.2V, B 3.1V) blended additively in 3D.',
  },

  buzzer: {
    type: 'buzzer',
    name: '5V Piezo Buzzer',
    shortName: 'Buzzer',
    category: 'output',
    specBadge: '5V · 2.4kHz',
    description:
      'Active electromagnetic piezo sounder. Emits live acoustic pulses in 3D when powered with ≥ 2.5V.',
    footprint: { width: 1.4, height: 0.95, depth: 1.4 },
    accentColor: '#F59E0B',
    unlockLevel: 1,
    pins: [
      { id: 'pos', label: '+ (Red)', kind: 'anode', polarity: 'positive', localPosition: { x: -0.45, y: 0.26, z: 0 } },
      { id: 'neg', label: '- (GND)', kind: 'cathode', polarity: 'negative', localPosition: { x: 0.45, y: 0.26, z: 0 } },
    ],
    properties: [
      {
        key: 'soundEnabled',
        label: 'Audio Sound (Optional)',
        control: 'boolean',
        defaultValue: false,
      },
      {
        key: 'toneHz',
        label: 'Resonant Pitch',
        unit: 'Hz',
        control: 'select',
        defaultValue: 2400,
        options: [
          { label: '1000 Hz (Low)', value: 1000 },
          { label: '2400 Hz (Standard)', value: 2400 },
          { label: '4000 Hz (Alarm)', value: 4000 },
        ],
      },
    ],
    simulationModelNote:
      'Active buzzer modeled as 160 Ω load; sounds when forward voltage V ≥ 2.5V.',
  },

  lcd_1602: {
    type: 'lcd_1602',
    name: '16×2 LCD Display',
    shortName: 'LCD 16×2',
    category: 'output',
    specBadge: '5V · 16×2',
    description:
      'Classic HD44780-style 16×2 character LCD module with live backlit screen text when supplied with 5V power.',
    footprint: { width: 4.5, height: 0.72, depth: 2.1 },
    accentColor: '#22C55E',
    unlockLevel: 1,
    pins: [
      { id: 'vcc', label: 'VCC 5V', kind: 'power_pos', polarity: 'positive', localPosition: { x: -1.5, y: 0.46, z: -0.88 } },
      { id: 'gnd', label: 'GND', kind: 'ground', polarity: 'negative', localPosition: { x: -0.9, y: 0.46, z: -0.88 } },
      { id: 'sig', label: 'DATA', kind: 'signal_in', localPosition: { x: -0.3, y: 0.46, z: -0.88 } },
    ],
    properties: [
      {
        key: 'backlight',
        label: 'Backlight Style',
        control: 'select',
        defaultValue: 'green',
        options: [
          { label: 'Classic Green', value: 'green' },
          { label: 'Cobalt Blue', value: 'blue' },
        ],
      },
      {
        key: 'presetMessage',
        label: 'Display Text',
        control: 'select',
        defaultValue: 'INVENTOR LAB',
        options: [
          { label: 'INVENTOR LAB', value: 'INVENTOR LAB' },
          { label: 'SYSTEM READY', value: 'SYSTEM READY' },
          { label: 'GREENHOUSE OK', value: 'GREENHOUSE OK' },
          { label: 'DOOR UNLOCKED', value: 'DOOR UNLOCKED' },
        ],
      },
    ],
    simulationModelNote:
      'Draws ~45 mA backlight + logic load (110 Ω) when V_cc ≥ 3.8V and displays live DATA pin voltage on line 2.',
  },
};
