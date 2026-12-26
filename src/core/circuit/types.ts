export interface PinRef {
  componentId: string;
  pinId: string;
}

export interface Wire {
  id: string;
  from: PinRef;
  to: PinRef;
  color: string;
}

export type ValidationSeverity = 'error' | 'warning' | 'info';

export interface CircuitDiagnostic {
  id: string;
  severity: ValidationSeverity;
  code:
    | 'INVALID_PIN'
    | 'SELF_LOOP'
    | 'DUPLICATE_WIRE'
    | 'DIRECT_SHORT'
    | 'OPEN_CIRCUIT'
    | 'REVERSE_BIASED_LED'
    | 'LED_OVERCURRENT'
    | 'LED_BURNED_OUT'
    | 'RESISTOR_OVERPOWER'
    | 'UNPOWERED_CIRCUIT';
  message: string;
  componentIds?: string[];
  wireIds?: string[];
}

export interface ElectricalNet {
  id: string;
  /** Pin keys formatted as `${componentId}:${pinId}` */
  pinKeys: string[];
}

export interface CircuitGraph {
  nets: ElectricalNet[];
  /** Maps `${componentId}:${pinId}` -> netId */
  pinToNet: Record<string, string>;
  /** Static structural validation issues detected before solving */
  diagnostics: CircuitDiagnostic[];
}

export interface WireValidationResult {
  valid: boolean;
  reason?: string;
  warning?: string;
}

export const WIRE_COLORS = [
  '#EF4444', // Red (+V)
  '#1F2937', // Black (GND)
  '#3B82F6', // Blue (Signal)
  '#10B981', // Green
  '#F59E0B', // Yellow/Amber
  '#A855F7', // Purple
] as const;

export function pinKey(ref: PinRef): string {
  return `${ref.componentId}:${ref.pinId}`;
}

export function samePinRef(a: PinRef, b: PinRef): boolean {
  return a.componentId === b.componentId && a.pinId === b.pinId;
}
