import {
  ComponentDefinition,
  ComponentType,
  LedColor,
  LedColorSpec,
  PinDefinition,
  PropertyValue,
} from './types';

export const LED_COLOR_SPECS: Record<LedColor, LedColorSpec> = {
  red: {
    id: 'red',
    label: 'Red (2.0V)',
    forwardVoltage: 2.0,
    hexOff: '#7F1D1D',
    hexOn: '#FF3B30',
    glowHex: '#FF453A',
  },
  green: {
    id: 'green',
    label: 'Green (2.2V)',
    forwardVoltage: 2.2,
    hexOff: '#14532D',
    hexOn: '#22C55E',
    glowHex: '#4ADE80',
  },
  yellow: {
    id: 'yellow',
    label: 'Yellow (2.1V)',
    forwardVoltage: 2.1,
    hexOff: '#713F12',
    hexOn: '#FACC15',
    glowHex: '#FDE047',
  },
  blue: {
    id: 'blue',
    label: 'Blue (3.1V)',
    forwardVoltage: 3.1,
    hexOff: '#1E3A8A',
    hexOn: '#3B82F6',
    glowHex: '#60A5FA',
  },
  white: {
    id: 'white',
    label: 'White (3.2V)',
    forwardVoltage: 3.2,
    hexOff: '#94A3B8',
    hexOn: '#F8FAFC',
    glowHex: '#E0F2FE',
  },
};

function buildBreadboardPins(): PinDefinition[] {
  const pins: PinDefinition[] = [];
  const cols = 6;
  const colSpacing = 0.72;
  const startX = -((cols - 1) * colSpacing) / 2;

  // Positive (+) power rail across top edge (all 4 sockets internally connected)
  for (let i = 0; i < 4; i++) {
    const x = -1.65 + i * 1.1;
    pins.push({
      id: `rail_pos_${i + 1}`,
      label: `+${i + 1}`,
      kind: 'breadboard',
      internalBusId: 'rail_pos',
      polarity: 'positive',
      localPosition: { x, y: 0.36, z: -1.15 },
    });
  }

  // Negative (-) power rail across bottom edge (all 4 sockets internally connected)
  for (let i = 0; i < 4; i++) {
    const x = -1.65 + i * 1.1;
    pins.push({
      id: `rail_neg_${i + 1}`,
      label: `-${i + 1}`,
      kind: 'breadboard',
      internalBusId: 'rail_neg',
      polarity: 'negative',
      localPosition: { x, y: 0.36, z: 1.15 },
    });
  }

  // Top terminal strips (A1..A6, B1..B6) — each column pair shares an internal vertical bus
  for (let c = 0; c < cols; c++) {
    const x = startX + c * colSpacing;
    const colNum = c + 1;
    pins.push({
      id: `t${colNum}_a`,
      label: `A${colNum}`,
      kind: 'breadboard',
      internalBusId: `strip_top_${colNum}`,
      localPosition: { x, y: 0.36, z: -0.62 },
    });
    pins.push({
      id: `t${colNum}_b`,
      label: `B${colNum}`,
      kind: 'breadboard',
      internalBusId: `strip_top_${colNum}`,
      localPosition: { x, y: 0.36, z: -0.24 },
    });
  }

  // Bottom terminal strips (C1..C6, D1..D6) — isolated across the center ravine from top strips
  for (let c = 0; c < cols; c++) {
    const x = startX + c * colSpacing;
    const colNum = c + 1;
    pins.push({
      id: `b${colNum}_c`,
      label: `C${colNum}`,
      kind: 'breadboard',
      internalBusId: `strip_bot_${colNum}`,
      localPosition: { x, y: 0.36, z: 0.24 },
    });
    pins.push({
      id: `b${colNum}_d`,
      label: `D${colNum}`,
      kind: 'breadboard',
      internalBusId: `strip_bot_${colNum}`,
      localPosition: { x, y: 0.36, z: 0.62 },
    });
  }

  return pins;
}

export const COMPONENT_CATALOG: Record<ComponentType, ComponentDefinition> = {
  battery_9v: {
    type: 'battery_9v',
    name: 'DC Battery Pack',
    shortName: 'Battery',
    category: 'power',
    description:
      'Regulated DC voltage source with realistic 0.5 Ω internal resistance for short-circuit detection.',
    footprint: { width: 1.8, height: 1.2, depth: 2.8 },
    accentColor: '#F59E0B',
    unlockLevel: 1,
    pins: [
      {
        id: 'pos',
        label: '+V',
        kind: 'power_pos',
        polarity: 'positive',
        localPosition: { x: -0.38, y: 0.78, z: -1.42 },
      },
      {
        id: 'neg',
        label: 'GND',
        kind: 'power_neg',
        polarity: 'negative',
        localPosition: { x: 0.38, y: 0.78, z: -1.42 },
      },
    ],
    properties: [
      {
        key: 'voltage',
        label: 'Voltage',
        unit: 'V',
        control: 'select',
        defaultValue: 9,
        options: [
          { label: '3.0 V (2x AA)', value: 3 },
          { label: '5.0 V (USB)', value: 5 },
          { label: '9.0 V (9V Cell)', value: 9 },
          { label: '12.0 V (Pack)', value: 12 },
        ],
      },
    ],
    simulationModelNote:
      'Ideal DC voltage source in series with 0.5 Ω internal resistance (steady-state DC model).',
  },

  arduino_uno: {
    type: 'arduino_uno',
    name: 'Arduino UNO R3',
    shortName: 'Arduino UNO',
    category: 'microcontrollers',
    description:
      'ATmega328P development board providing regulated 5V/3.3V rails, GND, and controllable digital output pins.',
    footprint: { width: 4.4, height: 0.8, depth: 3.1 },
    accentColor: '#0EA5E9',
    unlockLevel: 1,
    pins: [
      {
        id: '5v',
        label: '5V',
        kind: 'power_pos',
        polarity: 'positive',
        localPosition: { x: -0.95, y: 0.52, z: 1.32 },
      },
      {
        id: '3v3',
        label: '3.3V',
        kind: 'power_pos',
        polarity: 'positive',
        localPosition: { x: -1.55, y: 0.52, z: 1.32 },
      },
      {
        id: 'gnd1',
        label: 'GND',
        kind: 'ground',
        polarity: 'negative',
        internalBusId: 'arduino_gnd',
        localPosition: { x: -0.35, y: 0.52, z: 1.32 },
      },
      {
        id: 'gnd2',
        label: 'GND',
        kind: 'ground',
        polarity: 'negative',
        internalBusId: 'arduino_gnd',
        localPosition: { x: -1.55, y: 0.52, z: -1.32 },
      },
      {
        id: 'd13',
        label: 'D13',
        kind: 'digital_io',
        localPosition: { x: -0.95, y: 0.52, z: -1.32 },
      },
      {
        id: 'd12',
        label: 'D12',
        kind: 'digital_io',
        localPosition: { x: -0.35, y: 0.52, z: -1.32 },
      },
      {
        id: 'd11',
        label: 'D11',
        kind: 'digital_io',
        localPosition: { x: 0.25, y: 0.52, z: -1.32 },
      },
      {
        id: 'd9',
        label: 'D9',
        kind: 'digital_io',
        localPosition: { x: 0.85, y: 0.52, z: -1.32 },
      },
      {
        id: 'a0',
        label: 'A0',
        kind: 'analog_in',
        localPosition: { x: 0.85, y: 0.52, z: 1.32 },
      },
    ],
    properties: [
      {
        key: 'powered',
        label: 'USB Power',
        control: 'boolean',
        defaultValue: true,
      },
      {
        key: 'd13High',
        label: 'Pin D13 Output (HIGH 5V)',
        control: 'boolean',
        defaultValue: true,
      },
      {
        key: 'd12High',
        label: 'Pin D12 Output (HIGH 5V)',
        control: 'boolean',
        defaultValue: false,
      },
    ],
    simulationModelNote:
      'Regulated 5V (0.2 Ω) and 3.3V (0.3 Ω) rails plus 5V GPIO pin drivers (25 Ω output impedance). Full ATmega328P instruction emulation is not yet implemented.',
  },

  breadboard_mini: {
    type: 'breadboard_mini',
    name: 'Solderless Breadboard',
    shortName: 'Breadboard',
    category: 'prototyping',
    description:
      'Prototyping board with real internal electrical strips: horizontal + / - power rails and vertical 2-socket terminal pairs split by the center channel.',
    footprint: { width: 4.8, height: 0.45, depth: 2.9 },
    accentColor: '#94A3B8',
    unlockLevel: 1,
    pins: buildBreadboardPins(),
    properties: [],
    simulationModelNote:
      'Internal copper strips are modeled as zero-ohm ideal nodes (A/B columns connected, C/D columns connected, center channel isolated, + and - rails connected horizontally).',
  },

  resistor: {
    type: 'resistor',
    name: 'Resistor',
    shortName: 'Resistor',
    category: 'passive',
    description:
      'Limits electrical current according to Ohm’s Law (V = I × R) with accurate 4-band EIA color coding and 0.25W thermal warning.',
    footprint: { width: 2.2, height: 0.6, depth: 0.8 },
    accentColor: '#D97706',
    unlockLevel: 1,
    pins: [
      {
        id: 'a',
        label: 'Lead A',
        kind: 'passive',
        polarity: 'neutral',
        localPosition: { x: -1.05, y: 0.32, z: 0 },
      },
      {
        id: 'b',
        label: 'Lead B',
        kind: 'passive',
        polarity: 'neutral',
        localPosition: { x: 1.05, y: 0.32, z: 0 },
      },
    ],
    properties: [
      {
        key: 'resistanceOhms',
        label: 'Resistance',
        unit: 'Ω',
        control: 'select',
        defaultValue: 330,
        options: [
          { label: '100 Ω', value: 100 },
          { label: '220 Ω', value: 220 },
          { label: '330 Ω (Recommended for 9V)', value: 330 },
          { label: '470 Ω', value: 470 },
          { label: '1 kΩ (1000 Ω)', value: 1000 },
          { label: '4.7 kΩ (4700 Ω)', value: 4700 },
          { label: '10 kΩ (10000 Ω)', value: 10000 },
        ],
      },
    ],
    simulationModelNote:
      'Linear ohmic resistor (V = I·R) with 250 mW power dissipation check.',
  },

  led: {
    type: 'led',
    name: '5mm LED',
    shortName: 'LED',
    category: 'output',
    description:
      'Light-Emitting Diode. Current flows only from Anode (+) to Cathode (-). Always use a current-limiting resistor to prevent burnout above 35 mA.',
    footprint: { width: 1.3, height: 1.4, depth: 1.3 },
    accentColor: '#EF4444',
    unlockLevel: 1,
    pins: [
      {
        id: 'anode',
        label: '+ Anode',
        kind: 'anode',
        polarity: 'positive',
        localPosition: { x: -0.38, y: 0.28, z: 0 },
      },
      {
        id: 'cathode',
        label: '- Cathode',
        kind: 'cathode',
        polarity: 'negative',
        localPosition: { x: 0.38, y: 0.28, z: 0 },
      },
    ],
    properties: [
      {
        key: 'color',
        label: 'LED Color',
        control: 'select',
        defaultValue: 'red',
        options: [
          { label: 'Red (Vf 2.0V)', value: 'red' },
          { label: 'Green (Vf 2.2V)', value: 'green' },
          { label: 'Yellow (Vf 2.1V)', value: 'yellow' },
          { label: 'Blue (Vf 3.1V)', value: 'blue' },
          { label: 'White (Vf 3.2V)', value: 'white' },
        ],
      },
    ],
    simulationModelNote:
      'Piecewise-linear diode model (Vf + 15 Ω dynamic resistance when forward-biased; 10 MΩ reverse leakage). Nominal 20 mA, overcurrent warning >25 mA, burnout >35 mA.',
  },

  push_button: {
    type: 'push_button',
    name: 'Tactile Push Button',
    shortName: 'Button',
    category: 'input',
    description:
      'Normally-open push switch. Toggle or press in the inspector or directly on the bench to close the circuit.',
    footprint: { width: 1.5, height: 0.7, depth: 1.5 },
    accentColor: '#8B5CF6',
    unlockLevel: 1,
    pins: [
      {
        id: 'a',
        label: 'Term A',
        kind: 'passive',
        polarity: 'neutral',
        localPosition: { x: -0.68, y: 0.3, z: 0 },
      },
      {
        id: 'b',
        label: 'Term B',
        kind: 'passive',
        polarity: 'neutral',
        localPosition: { x: 0.68, y: 0.3, z: 0 },
      },
    ],
    properties: [
      {
        key: 'pressed',
        label: 'Button Pressed (Closed)',
        control: 'boolean',
        defaultValue: false,
      },
    ],
    simulationModelNote:
      'Two-state resistive switch: 0.05 Ω when pressed, 100 MΩ when released.',
  },

  toggle_switch: {
    type: 'toggle_switch',
    name: 'Slide Toggle Switch',
    shortName: 'Switch',
    category: 'input',
    description:
      'Latching SPST toggle switch that stays ON or OFF until flipped.',
    footprint: { width: 1.8, height: 0.7, depth: 1.1 },
    accentColor: '#10B981',
    unlockLevel: 1,
    pins: [
      {
        id: 'a',
        label: 'COM',
        kind: 'passive',
        polarity: 'neutral',
        localPosition: { x: -0.78, y: 0.3, z: 0 },
      },
      {
        id: 'b',
        label: 'OUT',
        kind: 'passive',
        polarity: 'neutral',
        localPosition: { x: 0.78, y: 0.3, z: 0 },
      },
    ],
    properties: [
      {
        key: 'closed',
        label: 'Switch ON (Closed)',
        control: 'boolean',
        defaultValue: true,
      },
    ],
    simulationModelNote:
      'Two-state resistive switch: 0.05 Ω when closed, 100 MΩ when open.',
  },
};

export const COMPONENT_LIST: ComponentDefinition[] = Object.values(COMPONENT_CATALOG);

export function getComponentDefinition(type: ComponentType): ComponentDefinition {
  return COMPONENT_CATALOG[type];
}

export function getDefaultProperties(type: ComponentType): Record<string, PropertyValue> {
  const def = COMPONENT_CATALOG[type];
  const props: Record<string, PropertyValue> = {};
  for (const spec of def.properties) {
    props[spec.key] = spec.defaultValue;
  }
  return props;
}

export function getLedColorSpec(colorValue: PropertyValue | undefined): LedColorSpec {
  const key = typeof colorValue === 'string' && colorValue in LED_COLOR_SPECS
    ? (colorValue as LedColor)
    : 'red';
  return LED_COLOR_SPECS[key];
}

/**
 * Computes standard 4-band EIA resistor color hex codes for visual procedural rendering.
 */
export function getResistorColorBands(ohms: number): [string, string, string, string] {
  const DIGIT_COLORS = [
    '#111827', // 0 Black
    '#78350F', // 1 Brown
    '#DC2626', // 2 Red
    '#EA580C', // 3 Orange
    '#EAB308', // 4 Yellow
    '#16A34A', // 5 Green
    '#2563EB', // 6 Blue
    '#7C3AED', // 7 Violet
    '#6B7280', // 8 Grey
    '#F8FAFC', // 9 White
  ];
  const GOLD = '#D4AF37';

  const safeOhms = Math.max(10, Math.round(ohms));
  const digits = String(safeOhms);
  const d1 = Number(digits[0] ?? 1);
  const d2 = Number(digits[1] ?? 0);
  const multiplier = Math.max(0, Math.min(9, digits.length - 2));

  return [
    DIGIT_COLORS[d1] ?? DIGIT_COLORS[1]!,
    DIGIT_COLORS[d2] ?? DIGIT_COLORS[0]!,
    DIGIT_COLORS[multiplier] ?? DIGIT_COLORS[0]!,
    GOLD, // ±5% tolerance band
  ];
}
