import { CircuitDiagnostic, CircuitGraph, Wire } from '../circuit/types';
import { PlacedComponent } from '../components/types';

export type SimulationFidelity = 'dc-piecewise-linear' | 'spice-analog';

export interface SolverCapabilities {
  solverId: string;
  fidelity: SimulationFidelity;
  supportsDcNodalAnalysis: boolean;
  supportsTransientAc: boolean;
  supportsSpiceModels: boolean;
  approximations: string[];
}

export type LedStatus = 'off' | 'reverse_biased' | 'dim' | 'lit' | 'overcurrent' | 'burned_out';

export interface ComponentSimState {
  componentId: string;
  /** Voltage across primary terminals in Volts (positive when forward-biased for diodes) */
  voltageDropV: number;
  /** Current through component in Amperes (signed or magnitude depending on type) */
  currentA: number;
  /** Power dissipated/supplied in Watts */
  powerW: number;
  /** LED-specific visual/electrical telemetry */
  led?: {
    status: LedStatus;
    /** Normalized visual brightness 0..1 */
    brightness: number;
    forwardVoltageV: number;
    currentMa: number;
  };
  /** Switch/button closed state */
  switchClosed?: boolean;
  /** Resistor thermal warning (> 0.25W) */
  overpowered?: boolean;
  /** Battery/Arduino short-circuit flag */
  shorted?: boolean;
}

export interface SimulationResult {
  timestampMs: number;
  converged: boolean;
  iterations: number;
  capabilities: SolverCapabilities;
  graph: CircuitGraph;
  /** Voltage (Volts) for each electrical net id relative to circuit reference ground */
  netVoltages: Record<string, number>;
  /** Voltage (Volts) for each pin key (`${componentId}:${pinId}`) */
  pinVoltages: Record<string, number>;
  /** Per-component calculated telemetry */
  components: Record<string, ComponentSimState>;
  /** Combined structural + electrical diagnostics */
  diagnostics: CircuitDiagnostic[];
}

/**
 * Pluggable solver interface designed as a clean extension point so the
 * initial deterministic DC MNA solver can be complemented or replaced by
 * a SPICE-based analog solver (e.g., ngspice-wasm) without changing UI or 3D code.
 */
export interface ISimulationSolver {
  readonly capabilities: SolverCapabilities;
  solve(
    components: PlacedComponent[],
    wires: Wire[],
    graph: CircuitGraph,
  ): SimulationResult;
}
