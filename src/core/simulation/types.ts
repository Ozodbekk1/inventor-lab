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
  /** Voltage across primary terminals in Volts */
  voltageDropV: number;
  /** Current through component in Amperes */
  currentA: number;
  /** Power dissipated/supplied in Watts */
  powerW: number;
  /** Single LED telemetry */
  led?: {
    status: LedStatus;
    brightness: number;
    forwardVoltageV: number;
    currentMa: number;
  };
  /** 3-Channel RGB LED telemetry */
  rgbLed?: {
    r: number; // 0..1 brightness
    g: number;
    b: number;
    rMa: number;
    gMa: number;
    bMa: number;
    hexColor: string;
    lit: boolean;
  };
  /** Capacitor steady-state energy telemetry */
  capacitor?: {
    voltageV: number;
    capacitanceUf: number;
    storedEnergyUj: number;
  };
  /** Relay armature state */
  relay?: {
    energized: boolean;
    coilVoltageV: number;
    coilCurrentMa: number;
  };
  /** Active sensor live output telemetry */
  sensor?: {
    powered: boolean;
    outputVoltageV: number;
    triggered: boolean;
    readingText: string;
  };
  /** Rotating actuator (DC motor, fan, pump) telemetry */
  motor?: {
    running: boolean;
    rpm: number;
    direction: 1 | -1 | 0;
    flowLpm?: number;
  };
  /** SG90 Servo motor telemetry */
  servo?: {
    powered: boolean;
    angleDeg: number;
    signalVoltageV: number;
  };
  /** Active Piezo Buzzer telemetry */
  buzzer?: {
    sounding: boolean;
    frequencyHz: number;
  };
  /** 16x2 LCD Display telemetry */
  lcd?: {
    powered: boolean;
    line1: string;
    line2: string;
  };
  /** 2WD Robot Chassis telemetry */
  robot?: {
    powered: boolean;
    leftRpm: number;
    rightRpm: number;
    motion: 'STOPPED' | 'FORWARD' | 'TURN LEFT' | 'TURN RIGHT';
  };
  /** Switch/button closed state */
  switchClosed?: boolean;
  /** Resistor thermal warning (> 0.25W) */
  overpowered?: boolean;
  /** Supply short-circuit flag */
  shorted?: boolean;
}

export interface SimulationResult {
  timestampMs: number;
  converged: boolean;
  iterations: number;
  capabilities: SolverCapabilities;
  graph: CircuitGraph;
  netVoltages: Record<string, number>;
  pinVoltages: Record<string, number>;
  components: Record<string, ComponentSimState>;
  diagnostics: CircuitDiagnostic[];
}

export interface ISimulationSolver {
  readonly capabilities: SolverCapabilities;
  solve(
    components: PlacedComponent[],
    wires: Wire[],
    graph: CircuitGraph,
  ): SimulationResult;
}
