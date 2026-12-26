export type ComponentCategory =
  | 'power'
  | 'microcontrollers'
  | 'prototyping'
  | 'passive'
  | 'output'
  | 'input';

export type ComponentType =
  | 'battery_9v'
  | 'arduino_uno'
  | 'breadboard_mini'
  | 'resistor'
  | 'led'
  | 'push_button'
  | 'toggle_switch';

export type PinKind =
  | 'power_pos'
  | 'power_neg'
  | 'ground'
  | 'digital_io'
  | 'analog_in'
  | 'anode'
  | 'cathode'
  | 'passive'
  | 'breadboard';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface PinDefinition {
  id: string;
  label: string;
  kind: PinKind;
  /** Local 3D offset relative to component center (in workbench units, 1 unit = 1cm) */
  localPosition: Vec3;
  /** Pins sharing the same internalBusId inside a component are electrically shorted (e.g. breadboard strips) */
  internalBusId?: string;
  /** Optional polarity hint for educational diagnostics */
  polarity?: 'positive' | 'negative' | 'neutral';
}

export type PropertyValue = number | string | boolean;

export type PropertyControlType = 'number' | 'select' | 'boolean';

export interface ComponentPropertySpec {
  key: string;
  label: string;
  unit?: string;
  control: PropertyControlType;
  defaultValue: PropertyValue;
  min?: number;
  max?: number;
  step?: number;
  options?: Array<{ label: string; value: PropertyValue }>;
}

export interface ComponentDefinition {
  type: ComponentType;
  name: string;
  shortName: string;
  category: ComponentCategory;
  description: string;
  /** Physical footprint on XZ grid in workbench units */
  footprint: { width: number; height: number; depth: number };
  /** Accent hex color for UI cards & badges */
  accentColor: string;
  /** Unlock level (1 = unlocked from start) */
  unlockLevel: number;
  pins: PinDefinition[];
  properties: ComponentPropertySpec[];
  /** Honest note describing how this component is simulated */
  simulationModelNote: string;
}

export interface PlacedComponent {
  id: string;
  type: ComponentType;
  label: string;
  /** World grid position (Y is resting plane, usually 0) */
  position: Vec3;
  /** Rotation around Y axis in degrees (0, 90, 180, 270) */
  rotationY: number;
  /** Component-specific mutable properties (e.g. resistanceOhms, color, closed, voltage) */
  properties: Record<string, PropertyValue>;
}

export type LedColor = 'red' | 'green' | 'blue' | 'yellow' | 'white';

export interface LedColorSpec {
  id: LedColor;
  label: string;
  forwardVoltage: number;
  hexOff: string;
  hexOn: string;
  glowHex: string;
}
