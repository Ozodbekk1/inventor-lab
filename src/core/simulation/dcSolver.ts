import { getLedColorSpec } from '../components/catalog';
import { PlacedComponent } from '../components/types';
import { CircuitDiagnostic, CircuitGraph, Wire, pinKey } from '../circuit/types';
import {
  ComponentSimState,
  ISimulationSolver,
  LedStatus,
  SimulationResult,
  SolverCapabilities,
} from './types';

interface VoltageSourceBranch {
  posNet: number;
  negNet: number;
  voltage: number;
  seriesResistance: number;
  componentId: string;
  tag: string;
}

interface ResistorBranch {
  netA: number;
  netB: number;
  resistance: number;
  componentId: string;
}

interface DiodeBranch {
  anodeNet: number;
  cathodeNet: number;
  vf: number;
  rd: number;
  componentId: string;
  channel?: 'r' | 'g' | 'b';
  conducting: boolean;
}

interface RelayBranch {
  componentId: string;
  coilPos: number;
  coilNeg: number;
  comNet: number;
  noNet: number;
  ncNet: number;
  energized: boolean;
}

interface ActiveSensorBranch {
  componentId: string;
  type:
    | 'sensor_ultrasonic'
    | 'sensor_temp_humidity'
    | 'sensor_soil_moisture'
    | 'sensor_pir';
  vccNet: number;
  gndNet: number;
  outNet: number;
  minSupplyV: number;
  quiescentOhms: number;
  targetOutputV: number;
  triggered: boolean;
  readingText: string;
  powered: boolean;
}

const GMIN = 1e-9;
const R_OPEN_SWITCH = 1e8;
const R_CLOSED_SWITCH = 0.05;
const R_DIODE_OFF = 1e7;
const R_DIODE_ON = 15;
const LED_NOMINAL_CURRENT_A = 0.02;
const LED_OVERCURRENT_A = 0.028;
const LED_BURNOUT_A = 0.038;
const RESISTOR_MAX_POWER_W = 0.25;
const SHORT_CURRENT_THRESHOLD_A = 2.0;

function solveLinearSystem(matrix: number[][], rhs: number[]): number[] | null {
  const n = rhs.length;
  if (n === 0) return [];

  const a = matrix.map((row) => [...row]);
  const b = [...rhs];

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxAbs = Math.abs(a[col]![col]!);
    for (let row = col + 1; row < n; row++) {
      const val = Math.abs(a[row]![col]!);
      if (val > maxAbs) {
        maxAbs = val;
        pivotRow = row;
      }
    }

    if (maxAbs < 1e-14) return null;

    if (pivotRow !== col) {
      const tmpRow = a[col]!;
      a[col] = a[pivotRow]!;
      a[pivotRow] = tmpRow;
      const tmpB = b[col]!;
      b[col] = b[pivotRow]!;
      b[pivotRow] = tmpB;
    }

    const pivot = a[col]![col]!;
    for (let row = col + 1; row < n; row++) {
      const factor = a[row]![col]! / pivot;
      if (factor === 0) continue;
      for (let k = col; k < n; k++) {
        a[row]![k] = a[row]![k]! - factor * a[col]![k]!;
      }
      b[row] = b[row]! - factor * b[col]!;
    }
  }

  const x = new Array<number>(n).fill(0);
  for (let row = n - 1; row >= 0; row--) {
    let sum = b[row]!;
    for (let col = row + 1; col < n; col++) {
      sum -= a[row]![col]! * x[col]!;
    }
    x[row] = sum / a[row]![row]!;
  }

  return x;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function rgbToHex(r01: number, g01: number, b01: number): string {
  const toByte = (v: number) =>
    Math.round(clamp(v, 0, 1) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toByte(r01)}${toByte(g01)}${toByte(b01)}`;
}

/**
 * Deterministic steady-state DC Modified Nodal Analysis (MNA) solver
 * supporting all 26 components: voltage sources, MCUs, solar panels, resistors,
 * potentiometers, LDRs, capacitors, relays, single & RGB LEDs, active sensors,
 * motors, servos, fans, pumps, buzzers, 16x2 LCDs, and 2WD robot chassis.
 */
export class DcMnaSolver implements ISimulationSolver {
  readonly capabilities: SolverCapabilities = {
    solverId: 'dc-mna-pwl-v2',
    fidelity: 'dc-piecewise-linear',
    supportsDcNodalAnalysis: true,
    supportsTransientAc: false,
    supportsSpiceModels: false,
    approximations: [
      'Steady-state DC nodal analysis only (capacitors report DC charge energy ½CV²; transient RC curves require a SPICE solver).',
      'LEDs & RGB LEDs use a piecewise-linear forward-voltage model (Vf + 15 Ω dynamic resistance).',
      'Active sensors, relays, servos, motors, fans, pumps, and the 2WD chassis are modeled with deterministic behavioral DC impedances and signal thresholds.',
      'Arduino UNO, ESP32, and Raspberry Pi model regulated rails and controllable GPIO output drivers rather than cycle-accurate CPU emulation.',
    ],
  };

  solve(
    components: PlacedComponent[],
    _wires: Wire[],
    graph: CircuitGraph,
  ): SimulationResult {
    const diagnostics: CircuitDiagnostic[] = [...graph.diagnostics];
    const netCount = graph.nets.length;

    const netIdToIndex = new Map<string, number>();
    graph.nets.forEach((net, idx) => netIdToIndex.set(net.id, idx));

    const getNetIdx = (componentId: string, pinId: string): number => {
      const nid = graph.pinToNet[pinKey({ componentId, pinId })];
      return nid !== undefined ? (netIdToIndex.get(nid) ?? -1) : -1;
    };

    // Select reference ground net (prefer battery, Arduino, ESP32, Pi, or Solar neg)
    let groundNetIdx = 0;
    for (const comp of components) {
      if (comp.type === 'battery_9v') {
        const idx = getNetIdx(comp.id, 'neg');
        if (idx >= 0) { groundNetIdx = idx; break; }
      }
      if (comp.type === 'arduino_uno' && comp.properties.powered !== false) {
        const idx = getNetIdx(comp.id, 'gnd1');
        if (idx >= 0) { groundNetIdx = idx; break; }
      }
      if (comp.type === 'esp32_devkit' && comp.properties.powered !== false) {
        const idx = getNetIdx(comp.id, 'gnd1');
        if (idx >= 0) { groundNetIdx = idx; break; }
      }
      if (comp.type === 'raspberry_pi' && comp.properties.powered !== false) {
        const idx = getNetIdx(comp.id, 'gnd');
        if (idx >= 0) { groundNetIdx = idx; break; }
      }
      if (comp.type === 'solar_panel') {
        const idx = getNetIdx(comp.id, 'neg');
        if (idx >= 0) { groundNetIdx = idx; break; }
      }
    }

    const sources: VoltageSourceBranch[] = [];
    const resistors: ResistorBranch[] = [];
    const diodes: DiodeBranch[] = [];
    const relays: RelayBranch[] = [];
    const activeSensors: ActiveSensorBranch[] = [];

    for (const comp of components) {
      switch (comp.type) {
        case 'battery_9v': {
          const pos = getNetIdx(comp.id, 'pos');
          const neg = getNetIdx(comp.id, 'neg');
          const voltage = Number(comp.properties.voltage ?? 9);
          if (pos >= 0 && neg >= 0) {
            sources.push({ posNet: pos, negNet: neg, voltage, seriesResistance: 0.5, componentId: comp.id, tag: 'battery' });
          }
          break;
        }

        case 'solar_panel': {
          const pos = getNetIdx(comp.id, 'pos');
          const neg = getNetIdx(comp.id, 'neg');
          const sun = clamp(Number(comp.properties.sunlightPct ?? 85), 0, 100) / 100;
          const voltage = Number((sun * 6.2).toFixed(2));
          const seriesResistance = 4 + (1 - sun) * 196;
          if (pos >= 0 && neg >= 0) {
            sources.push({ posNet: pos, negNet: neg, voltage, seriesResistance, componentId: comp.id, tag: 'solar' });
          }
          break;
        }

        case 'arduino_uno': {
          const powered = comp.properties.powered !== false;
          const gnd = getNetIdx(comp.id, 'gnd1');
          if (powered && gnd >= 0) {
            const v5 = getNetIdx(comp.id, '5v');
            const v33 = getNetIdx(comp.id, '3v3');
            if (v5 >= 0) sources.push({ posNet: v5, negNet: gnd, voltage: 5.0, seriesResistance: 0.2, componentId: comp.id, tag: '5v' });
            if (v33 >= 0) sources.push({ posNet: v33, negNet: gnd, voltage: 3.3, seriesResistance: 0.3, componentId: comp.id, tag: '3v3' });
            const d13 = getNetIdx(comp.id, 'd13');
            if (d13 >= 0) sources.push({ posNet: d13, negNet: gnd, voltage: comp.properties.d13High !== false ? 5.0 : 0.0, seriesResistance: 25, componentId: comp.id, tag: 'd13' });
            const d12 = getNetIdx(comp.id, 'd12');
            if (d12 >= 0) sources.push({ posNet: d12, negNet: gnd, voltage: comp.properties.d12High === true ? 5.0 : 0.0, seriesResistance: 25, componentId: comp.id, tag: 'd12' });
          }
          break;
        }

        case 'esp32_devkit': {
          const powered = comp.properties.powered !== false;
          const gnd = getNetIdx(comp.id, 'gnd1');
          if (powered && gnd >= 0) {
            const v33 = getNetIdx(comp.id, '3v3');
            if (v33 >= 0) sources.push({ posNet: v33, negNet: gnd, voltage: 3.3, seriesResistance: 0.25, componentId: comp.id, tag: '3v3' });
            const io2 = getNetIdx(comp.id, 'gpio2');
            if (io2 >= 0) sources.push({ posNet: io2, negNet: gnd, voltage: comp.properties.gpio2High !== false ? 3.3 : 0.0, seriesResistance: 35, componentId: comp.id, tag: 'gpio2' });
            const io4 = getNetIdx(comp.id, 'gpio4');
            if (io4 >= 0) sources.push({ posNet: io4, negNet: gnd, voltage: comp.properties.gpio4High === true ? 3.3 : 0.0, seriesResistance: 35, componentId: comp.id, tag: 'gpio4' });
          }
          break;
        }

        case 'raspberry_pi': {
          const powered = comp.properties.powered !== false;
          const gnd = getNetIdx(comp.id, 'gnd');
          if (powered && gnd >= 0) {
            const v5 = getNetIdx(comp.id, '5v');
            const v33 = getNetIdx(comp.id, '3v3');
            if (v5 >= 0) sources.push({ posNet: v5, negNet: gnd, voltage: 5.0, seriesResistance: 0.2, componentId: comp.id, tag: '5v' });
            if (v33 >= 0) sources.push({ posNet: v33, negNet: gnd, voltage: 3.3, seriesResistance: 0.25, componentId: comp.id, tag: '3v3' });
            const g17 = getNetIdx(comp.id, 'gpio17');
            if (g17 >= 0) sources.push({ posNet: g17, negNet: gnd, voltage: comp.properties.gpio17High !== false ? 3.3 : 0.0, seriesResistance: 35, componentId: comp.id, tag: 'gpio17' });
            const g27 = getNetIdx(comp.id, 'gpio27');
            if (g27 >= 0) sources.push({ posNet: g27, negNet: gnd, voltage: comp.properties.gpio27High === true ? 3.3 : 0.0, seriesResistance: 35, componentId: comp.id, tag: 'gpio27' });
          }
          break;
        }

        case 'resistor': {
          const a = getNetIdx(comp.id, 'a');
          const b = getNetIdx(comp.id, 'b');
          const ohms = Math.max(0.1, Number(comp.properties.resistanceOhms ?? 330));
          if (a >= 0 && b >= 0) resistors.push({ netA: a, netB: b, resistance: ohms, componentId: comp.id });
          break;
        }

        case 'battery_4xaa': {
          const pos = getNetIdx(comp.id, 'pos');
          const neg = getNetIdx(comp.id, 'neg');
          const v = Number(comp.properties.voltage ?? 6);
          if (pos >= 0 && neg >= 0) {
            sources.push({ posNet: pos, negNet: neg, voltage: v, seriesResistance: 0.4, componentId: comp.id, tag: 'pack' });
          }
          break;
        }

        case 'diode_1n4007': {
          const anode = getNetIdx(comp.id, 'anode');
          const cathode = getNetIdx(comp.id, 'cathode');
          if (anode >= 0 && cathode >= 0) {
            diodes.push({ anodeNet: anode, cathodeNet: cathode, vf: 0.7, rd: 2.0, componentId: comp.id, conducting: false });
          }
          break;
        }

        case 'transistor_npn': {
          const c = getNetIdx(comp.id, 'c');
          const e = getNetIdx(comp.id, 'e');
          const on = comp.properties.enabled !== false;
          if (c >= 0 && e >= 0) {
            resistors.push({ netA: c, netB: e, resistance: on ? 1.5 : R_OPEN_SWITCH, componentId: comp.id });
          }
          break;
        }

        case 'capacitor': {
          const pos = getNetIdx(comp.id, 'pos');
          const neg = getNetIdx(comp.id, 'neg');
          if (pos >= 0 && neg >= 0) resistors.push({ netA: pos, netB: neg, resistance: 1e8, componentId: comp.id });
          break;
        }

        case 'potentiometer': {
          const vcc = getNetIdx(comp.id, 'vcc');
          const wiper = getNetIdx(comp.id, 'wiper');
          const gnd = getNetIdx(comp.id, 'gnd');
          const total = Math.max(10, Number(comp.properties.totalOhms ?? 1000));
          const alpha = clamp(Number(comp.properties.wiperPct ?? 50), 0, 100) / 100;
          const rTop = Math.max(1, total * (1 - alpha));
          const rBot = Math.max(1, total * alpha);
          if (vcc >= 0 && wiper >= 0) resistors.push({ netA: vcc, netB: wiper, resistance: rTop, componentId: comp.id });
          if (wiper >= 0 && gnd >= 0) resistors.push({ netA: wiper, netB: gnd, resistance: rBot, componentId: comp.id });
          break;
        }

        case 'sensor_light': {
          const a = getNetIdx(comp.id, 'a');
          const b = getNetIdx(comp.id, 'b');
          const lightPct = clamp(Number(comp.properties.lightPct ?? 80), 0, 100) / 100;
          // Logarithmic photoresistor curve: 50,000 Ω in darkness -> 500 Ω in bright light
          const ohms = 500 * Math.pow(100, 1 - lightPct);
          if (a >= 0 && b >= 0) resistors.push({ netA: a, netB: b, resistance: ohms, componentId: comp.id });
          break;
        }

        case 'push_button': {
          const a = getNetIdx(comp.id, 'a');
          const b = getNetIdx(comp.id, 'b');
          const closed = comp.properties.pressed === true;
          if (a >= 0 && b >= 0) resistors.push({ netA: a, netB: b, resistance: closed ? R_CLOSED_SWITCH : R_OPEN_SWITCH, componentId: comp.id });
          break;
        }

        case 'toggle_switch': {
          const a = getNetIdx(comp.id, 'a');
          const b = getNetIdx(comp.id, 'b');
          const closed = comp.properties.closed !== false;
          if (a >= 0 && b >= 0) resistors.push({ netA: a, netB: b, resistance: closed ? R_CLOSED_SWITCH : R_OPEN_SWITCH, componentId: comp.id });
          break;
        }

        case 'relay_module': {
          const coilPos = getNetIdx(comp.id, 'coil_pos');
          const coilNeg = getNetIdx(comp.id, 'coil_neg');
          const comNet = getNetIdx(comp.id, 'com');
          const noNet = getNetIdx(comp.id, 'no');
          const ncNet = getNetIdx(comp.id, 'nc');
          if (coilPos >= 0 && coilNeg >= 0) {
            resistors.push({ netA: coilPos, netB: coilNeg, resistance: 70, componentId: comp.id });
            relays.push({ componentId: comp.id, coilPos, coilNeg, comNet, noNet, ncNet, energized: false });
          }
          break;
        }

        case 'led': {
          const anode = getNetIdx(comp.id, 'anode');
          const cathode = getNetIdx(comp.id, 'cathode');
          const spec = getLedColorSpec(comp.properties.color);
          if (anode >= 0 && cathode >= 0) {
            diodes.push({ anodeNet: anode, cathodeNet: cathode, vf: spec.forwardVoltage, rd: R_DIODE_ON, componentId: comp.id, conducting: false });
          }
          break;
        }

        case 'rgb_led': {
          const cathode = getNetIdx(comp.id, 'cathode');
          const rNet = getNetIdx(comp.id, 'r');
          const gNet = getNetIdx(comp.id, 'g');
          const bNet = getNetIdx(comp.id, 'b');
          if (cathode >= 0) {
            if (rNet >= 0) diodes.push({ anodeNet: rNet, cathodeNet: cathode, vf: 2.0, rd: R_DIODE_ON, componentId: comp.id, channel: 'r', conducting: false });
            if (gNet >= 0) diodes.push({ anodeNet: gNet, cathodeNet: cathode, vf: 2.2, rd: R_DIODE_ON, componentId: comp.id, channel: 'g', conducting: false });
            if (bNet >= 0) diodes.push({ anodeNet: bNet, cathodeNet: cathode, vf: 3.1, rd: R_DIODE_ON, componentId: comp.id, channel: 'b', conducting: false });
          }
          break;
        }

        case 'sensor_ultrasonic': {
          const vcc = getNetIdx(comp.id, 'vcc');
          const gnd = getNetIdx(comp.id, 'gnd');
          const out = getNetIdx(comp.id, 'out');
          const distCm = clamp(Number(comp.properties.distanceCm ?? 25), 5, 200);
          const triggered = distCm <= 40;
          const targetOutputV = triggered ? 5.0 : Math.max(0.25, ((200 - distCm) / 200) * 3.2);
          if (vcc >= 0 && gnd >= 0 && out >= 0) {
            resistors.push({ netA: vcc, netB: gnd, resistance: 330, componentId: comp.id });
            activeSensors.push({
              componentId: comp.id,
              type: 'sensor_ultrasonic',
              vccNet: vcc,
              gndNet: gnd,
              outNet: out,
              minSupplyV: 3.6,
              quiescentOhms: 330,
              targetOutputV,
              triggered,
              readingText: `${distCm} cm${triggered ? ' (NEAR)' : ''}`,
              powered: false,
            });
          }
          break;
        }

        case 'sensor_temp_humidity': {
          const vcc = getNetIdx(comp.id, 'vcc');
          const gnd = getNetIdx(comp.id, 'gnd');
          const out = getNetIdx(comp.id, 'out');
          const tempC = clamp(Number(comp.properties.tempC ?? 32), 0, 50);
          const hum = clamp(Number(comp.properties.humidityPct ?? 55), 10, 95);
          const triggered = tempC >= 30;
          const targetOutputV = Number(((tempC / 50) * 5.0).toFixed(2));
          if (vcc >= 0 && gnd >= 0 && out >= 0) {
            resistors.push({ netA: vcc, netB: gnd, resistance: 2200, componentId: comp.id });
            activeSensors.push({
              componentId: comp.id,
              type: 'sensor_temp_humidity',
              vccNet: vcc,
              gndNet: gnd,
              outNet: out,
              minSupplyV: 3.0,
              quiescentOhms: 2200,
              targetOutputV,
              triggered,
              readingText: `${tempC}°C · ${hum}% RH`,
              powered: false,
            });
          }
          break;
        }

        case 'sensor_soil_moisture': {
          const vcc = getNetIdx(comp.id, 'vcc');
          const gnd = getNetIdx(comp.id, 'gnd');
          const out = getNetIdx(comp.id, 'out');
          const moisture = clamp(Number(comp.properties.moisturePct ?? 22), 0, 100);
          const triggered = moisture < 40;
          const targetOutputV = triggered ? 5.0 : 0.0;
          if (vcc >= 0 && gnd >= 0 && out >= 0) {
            resistors.push({ netA: vcc, netB: gnd, resistance: 1000, componentId: comp.id });
            activeSensors.push({
              componentId: comp.id,
              type: 'sensor_soil_moisture',
              vccNet: vcc,
              gndNet: gnd,
              outNet: out,
              minSupplyV: 3.2,
              quiescentOhms: 1000,
              targetOutputV,
              triggered,
              readingText: `${moisture}%${triggered ? ' (DRY)' : ' (MOIST)'}`,
              powered: false,
            });
          }
          break;
        }

        case 'sensor_pir': {
          const vcc = getNetIdx(comp.id, 'vcc');
          const gnd = getNetIdx(comp.id, 'gnd');
          const out = getNetIdx(comp.id, 'out');
          const motion = comp.properties.motionDetected === true;
          if (vcc >= 0 && gnd >= 0 && out >= 0) {
            resistors.push({ netA: vcc, netB: gnd, resistance: 4700, componentId: comp.id });
            activeSensors.push({
              componentId: comp.id,
              type: 'sensor_pir',
              vccNet: vcc,
              gndNet: gnd,
              outNet: out,
              minSupplyV: 3.6,
              quiescentOhms: 4700,
              targetOutputV: motion ? 4.5 : 0.0,
              triggered: motion,
              readingText: motion ? 'MOTION DETECTED' : 'NO MOTION',
              powered: false,
            });
          }
          break;
        }

        case 'dc_motor': {
          const pos = getNetIdx(comp.id, 'pos');
          const neg = getNetIdx(comp.id, 'neg');
          if (pos >= 0 && neg >= 0) resistors.push({ netA: pos, netB: neg, resistance: 24, componentId: comp.id });
          break;
        }

        case 'cooling_fan': {
          const pos = getNetIdx(comp.id, 'pos');
          const neg = getNetIdx(comp.id, 'neg');
          if (pos >= 0 && neg >= 0) resistors.push({ netA: pos, netB: neg, resistance: 35, componentId: comp.id });
          break;
        }

        case 'water_pump': {
          const pos = getNetIdx(comp.id, 'pos');
          const neg = getNetIdx(comp.id, 'neg');
          if (pos >= 0 && neg >= 0) resistors.push({ netA: pos, netB: neg, resistance: 28, componentId: comp.id });
          break;
        }

        case 'buzzer': {
          const pos = getNetIdx(comp.id, 'pos');
          const neg = getNetIdx(comp.id, 'neg');
          if (pos >= 0 && neg >= 0) resistors.push({ netA: pos, netB: neg, resistance: 160, componentId: comp.id });
          break;
        }

        case 'servo_motor': {
          const vcc = getNetIdx(comp.id, 'vcc');
          const gnd = getNetIdx(comp.id, 'gnd');
          const sig = getNetIdx(comp.id, 'sig');
          if (vcc >= 0 && gnd >= 0) resistors.push({ netA: vcc, netB: gnd, resistance: 85, componentId: comp.id });
          if (sig >= 0 && gnd >= 0) resistors.push({ netA: sig, netB: gnd, resistance: 100000, componentId: comp.id });
          break;
        }

        case 'lcd_1602': {
          const vcc = getNetIdx(comp.id, 'vcc');
          const gnd = getNetIdx(comp.id, 'gnd');
          const sig = getNetIdx(comp.id, 'sig');
          if (vcc >= 0 && gnd >= 0) resistors.push({ netA: vcc, netB: gnd, resistance: 110, componentId: comp.id });
          if (sig >= 0 && gnd >= 0) resistors.push({ netA: sig, netB: gnd, resistance: 100000, componentId: comp.id });
          break;
        }

        case 'robot_chassis': {
          const vcc = getNetIdx(comp.id, 'vcc');
          const gnd = getNetIdx(comp.id, 'gnd');
          const lin = getNetIdx(comp.id, 'l_in');
          const rin = getNetIdx(comp.id, 'r_in');
          if (vcc >= 0 && gnd >= 0) resistors.push({ netA: vcc, netB: gnd, resistance: 40, componentId: comp.id });
          if (lin >= 0 && gnd >= 0) resistors.push({ netA: lin, netB: gnd, resistance: 10000, componentId: comp.id });
          if (rin >= 0 && gnd >= 0) resistors.push({ netA: rin, netB: gnd, resistance: 10000, componentId: comp.id });
          break;
        }

        default:
          break;
      }
    }

    const netToUnknown = new Int32Array(netCount).fill(-1);
    let numUnknowns = 0;
    for (let i = 0; i < netCount; i++) {
      if (i !== groundNetIdx) netToUnknown[i] = numUnknowns++;
    }

    const maxIterations = Math.max(
      3,
      Math.min(28, (diodes.length + relays.length + activeSensors.length) * 4 + 6),
    );
    let nodeVoltages = new Array<number>(netCount).fill(0);
    let converged = true;
    let iterations = 0;

    for (let iter = 0; iter < maxIterations; iter++) {
      iterations = iter + 1;
      const G: number[][] = Array.from({ length: numUnknowns }, () =>
        new Array<number>(numUnknowns).fill(0),
      );
      const I: number[] = new Array<number>(numUnknowns).fill(0);

      const stampConductance = (nA: number, nB: number, g: number) => {
        if (nA === nB || nA < 0 || nB < 0) return;
        const uA = netToUnknown[nA]!;
        const uB = netToUnknown[nB]!;
        if (uA >= 0) G[uA]![uA] = G[uA]![uA]! + g;
        if (uB >= 0) G[uB]![uB] = G[uB]![uB]! + g;
        if (uA >= 0 && uB >= 0) {
          G[uA]![uB] = G[uA]![uB]! - g;
          G[uB]![uA] = G[uB]![uA]! - g;
        }
      };

      const stampCurrent = (toNet: number, fromNet: number, current: number) => {
        if (toNet === fromNet || toNet < 0 || fromNet < 0) return;
        const uTo = netToUnknown[toNet]!;
        const uFrom = netToUnknown[fromNet]!;
        if (uTo >= 0) I[uTo] = I[uTo]! + current;
        if (uFrom >= 0) I[uFrom] = I[uFrom]! - current;
      };

      for (let u = 0; u < numUnknowns; u++) {
        G[u]![u] = G[u]![u]! + GMIN;
      }

      for (const r of resistors) {
        stampConductance(r.netA, r.netB, 1 / r.resistance);
      }

      for (const src of sources) {
        const g = 1 / src.seriesResistance;
        stampConductance(src.posNet, src.negNet, g);
        stampCurrent(src.posNet, src.negNet, src.voltage * g);
      }

      // Stamp active relays in current energized state
      for (const rel of relays) {
        if (rel.energized) {
          stampConductance(rel.comNet, rel.noNet, 1 / R_CLOSED_SWITCH);
          stampConductance(rel.comNet, rel.ncNet, 1 / R_OPEN_SWITCH);
        } else {
          stampConductance(rel.comNet, rel.noNet, 1 / R_OPEN_SWITCH);
          stampConductance(rel.comNet, rel.ncNet, 1 / R_CLOSED_SWITCH);
        }
      }

      // Stamp powered active sensor output drivers
      for (const s of activeSensors) {
        if (s.powered) {
          const gOut = 1 / 18; // 18 Ω active output driver (can drive relay coils, LEDs, servos!)
          stampConductance(s.outNet, s.gndNet, gOut);
          stampCurrent(s.outNet, s.gndNet, s.targetOutputV * gOut);
        }
      }

      // Stamp diodes
      for (const d of diodes) {
        if (d.conducting) {
          const g = 1 / d.rd;
          stampConductance(d.anodeNet, d.cathodeNet, g);
          stampCurrent(d.anodeNet, d.cathodeNet, d.vf * g);
        } else {
          stampConductance(d.anodeNet, d.cathodeNet, 1 / R_DIODE_OFF);
        }
      }

      const sol = solveLinearSystem(G, I);
      if (!sol) {
        converged = false;
        break;
      }

      nodeVoltages = new Array<number>(netCount).fill(0);
      for (let n = 0; n < netCount; n++) {
        const u = netToUnknown[n]!;
        nodeVoltages[n] = u >= 0 ? sol[u]! : 0;
      }

      let changed = false;

      // Update diode conducting states
      for (const d of diodes) {
        const vd = nodeVoltages[d.anodeNet]! - nodeVoltages[d.cathodeNet]!;
        if (!d.conducting && vd > d.vf + 1e-4) {
          d.conducting = true;
          changed = true;
        } else if (d.conducting) {
          const id = (vd - d.vf) / d.rd;
          if (id < -1e-6) {
            d.conducting = false;
            changed = true;
          }
        }
      }

      // Update relay energized states
      for (const rel of relays) {
        const vCoil = Math.abs(nodeVoltages[rel.coilPos]! - nodeVoltages[rel.coilNeg]!);
        const shouldEnergize = vCoil >= 3.4;
        if (shouldEnergize !== rel.energized) {
          rel.energized = shouldEnergize;
          changed = true;
        }
      }

      // Update active sensor powered states
      for (const s of activeSensors) {
        const vSup = nodeVoltages[s.vccNet]! - nodeVoltages[s.gndNet]!;
        const nowPowered = vSup >= s.minSupplyV;
        if (nowPowered !== s.powered) {
          s.powered = nowPowered;
          changed = true;
        }
      }

      if (!changed) {
        converged = true;
        break;
      }
      if (iter === maxIterations - 1) converged = false;
    }

    const netVoltages: Record<string, number> = {};
    graph.nets.forEach((net, idx) => {
      netVoltages[net.id] = Number((nodeVoltages[idx] ?? 0).toFixed(4));
    });

    const pinVoltages: Record<string, number> = {};
    for (const [pKey, netId] of Object.entries(graph.pinToNet)) {
      pinVoltages[pKey] = netVoltages[netId] ?? 0;
    }

    const componentStates: Record<string, ComponentSimState> = {};

    for (const comp of components) {
      switch (comp.type) {
        case 'battery_9v': {
          const pos = getNetIdx(comp.id, 'pos');
          const neg = getNetIdx(comp.id, 'neg');
          const vNom = Number(comp.properties.voltage ?? 9);
          const vTerm = (nodeVoltages[pos] ?? 0) - (nodeVoltages[neg] ?? 0);
          const currentA = Math.max(0, (vNom - vTerm) / 0.5);
          const shorted = currentA >= SHORT_CURRENT_THRESHOLD_A;
          componentStates[comp.id] = {
            componentId: comp.id,
            voltageDropV: Number(vTerm.toFixed(3)),
            currentA: Number(currentA.toFixed(5)),
            powerW: Number((vTerm * currentA).toFixed(4)),
            shorted,
          };
          if (shorted && !diagnostics.some((d) => d.code === 'DIRECT_SHORT' && d.componentIds?.includes(comp.id))) {
            diagnostics.push({
              id: `overdraw-${comp.id}`,
              severity: 'error',
              code: 'DIRECT_SHORT',
              message: `${comp.label} is supplying ${(currentA * 1000).toFixed(0)} mA — short circuit or dangerously low resistance!`,
              componentIds: [comp.id],
            });
          }
          break;
        }

        case 'solar_panel': {
          const pos = getNetIdx(comp.id, 'pos');
          const neg = getNetIdx(comp.id, 'neg');
          const sun = clamp(Number(comp.properties.sunlightPct ?? 85), 0, 100) / 100;
          const vNom = sun * 6.2;
          const rInt = 4 + (1 - sun) * 196;
          const vTerm = (nodeVoltages[pos] ?? 0) - (nodeVoltages[neg] ?? 0);
          const currentA = Math.max(0, (vNom - vTerm) / rInt);
          componentStates[comp.id] = {
            componentId: comp.id,
            voltageDropV: Number(vTerm.toFixed(3)),
            currentA: Number(currentA.toFixed(5)),
            powerW: Number((vTerm * currentA).toFixed(4)),
          };
          break;
        }

        case 'arduino_uno':
        case 'esp32_devkit':
        case 'raspberry_pi': {
          const powered = comp.properties.powered !== false;
          const gndPin = comp.type === 'raspberry_pi' ? 'gnd' : 'gnd1';
          const railPin = comp.type === 'esp32_devkit' ? '3v3' : '5v';
          const railNom = comp.type === 'esp32_devkit' ? 3.3 : 5.0;
          const railR = comp.type === 'esp32_devkit' ? 0.25 : 0.2;
          const railIdx = getNetIdx(comp.id, railPin);
          const gndIdx = getNetIdx(comp.id, gndPin);
          const vTerm = powered ? (nodeVoltages[railIdx] ?? 0) - (nodeVoltages[gndIdx] ?? 0) : 0;
          const railCurrent = powered ? Math.max(0, (railNom - vTerm) / railR) : 0;
          const gpioSources = sources.filter((s) => s.componentId === comp.id && s.tag !== '5v' && s.tag !== '3v3');
          let gpioCurrent = 0;
          for (const gs of gpioSources) {
            const vPin = (nodeVoltages[gs.posNet] ?? 0) - (nodeVoltages[gs.negNet] ?? 0);
            gpioCurrent += Math.abs(gs.voltage - vPin) / gs.seriesResistance;
          }
          const totalCurrent = railCurrent + gpioCurrent;
          componentStates[comp.id] = {
            componentId: comp.id,
            voltageDropV: Number(vTerm.toFixed(3)),
            currentA: Number(totalCurrent.toFixed(5)),
            powerW: Number((vTerm * totalCurrent).toFixed(4)),
            shorted: railCurrent >= SHORT_CURRENT_THRESHOLD_A,
          };
          break;
        }

        case 'resistor': {
          const a = getNetIdx(comp.id, 'a');
          const b = getNetIdx(comp.id, 'b');
          const ohms = Math.max(0.1, Number(comp.properties.resistanceOhms ?? 330));
          const vDrop = Math.abs((nodeVoltages[a] ?? 0) - (nodeVoltages[b] ?? 0));
          const currentA = vDrop / ohms;
          const powerW = vDrop * currentA;
          const overpowered = powerW > RESISTOR_MAX_POWER_W;
          componentStates[comp.id] = {
            componentId: comp.id,
            voltageDropV: Number(vDrop.toFixed(3)),
            currentA: Number(currentA.toFixed(5)),
            powerW: Number(powerW.toFixed(4)),
            overpowered,
          };
          if (overpowered) {
            diagnostics.push({
              id: `resistor-heat-${comp.id}`,
              severity: 'warning',
              code: 'RESISTOR_OVERPOWER',
              message: `${comp.label} is dissipating ${(powerW * 1000).toFixed(0)} mW (exceeds 250 mW 1/4W rating). Increase resistance.`,
              componentIds: [comp.id],
            });
          }
          break;
        }

        case 'capacitor': {
          const pos = getNetIdx(comp.id, 'pos');
          const neg = getNetIdx(comp.id, 'neg');
          const vCap = (nodeVoltages[pos] ?? 0) - (nodeVoltages[neg] ?? 0);
          const capUf = Number(comp.properties.capacitanceUf ?? 100);
          // E = 0.5 * C * V^2 (uF * V^2 = uJ)
          const energyUj = 0.5 * capUf * vCap * vCap;
          componentStates[comp.id] = {
            componentId: comp.id,
            voltageDropV: Number(vCap.toFixed(3)),
            currentA: 0,
            powerW: 0,
            capacitor: {
              voltageV: Number(vCap.toFixed(2)),
              capacitanceUf: capUf,
              storedEnergyUj: Number(energyUj.toFixed(1)),
            },
          };
          break;
        }

        case 'potentiometer': {
          const vcc = getNetIdx(comp.id, 'vcc');
          const wiper = getNetIdx(comp.id, 'wiper');
          const gnd = getNetIdx(comp.id, 'gnd');
          const total = Math.max(10, Number(comp.properties.totalOhms ?? 1000));
          const vWiper = (nodeVoltages[wiper] ?? 0) - (nodeVoltages[gnd] ?? 0);
          const vSpan = Math.abs((nodeVoltages[vcc] ?? 0) - (nodeVoltages[gnd] ?? 0));
          const currentA = vSpan / total;
          componentStates[comp.id] = {
            componentId: comp.id,
            voltageDropV: Number(vWiper.toFixed(3)),
            currentA: Number(currentA.toFixed(5)),
            powerW: Number((vSpan * currentA).toFixed(4)),
          };
          break;
        }

        case 'sensor_light': {
          const a = getNetIdx(comp.id, 'a');
          const b = getNetIdx(comp.id, 'b');
          const lightPct = clamp(Number(comp.properties.lightPct ?? 80), 0, 100);
          const ohms = 500 * Math.pow(100, 1 - lightPct / 100);
          const vDrop = Math.abs((nodeVoltages[a] ?? 0) - (nodeVoltages[b] ?? 0));
          const currentA = vDrop / ohms;
          componentStates[comp.id] = {
            componentId: comp.id,
            voltageDropV: Number(vDrop.toFixed(3)),
            currentA: Number(currentA.toFixed(5)),
            powerW: Number((vDrop * currentA).toFixed(4)),
            sensor: {
              powered: true,
              outputVoltageV: Number(vDrop.toFixed(2)),
              triggered: lightPct >= 50,
              readingText: `${lightPct}% · ${ohms >= 1000 ? `${(ohms / 1000).toFixed(1)}kΩ` : `${Math.round(ohms)}Ω`}`,
            },
          };
          break;
        }

        case 'relay_module': {
          const rel = relays.find((r) => r.componentId === comp.id);
          const vCoil = rel ? Math.abs((nodeVoltages[rel.coilPos] ?? 0) - (nodeVoltages[rel.coilNeg] ?? 0)) : 0;
          const iCoil = vCoil / 70;
          componentStates[comp.id] = {
            componentId: comp.id,
            voltageDropV: Number(vCoil.toFixed(3)),
            currentA: Number(iCoil.toFixed(5)),
            powerW: Number((vCoil * iCoil).toFixed(4)),
            relay: {
              energized: rel?.energized === true,
              coilVoltageV: Number(vCoil.toFixed(2)),
              coilCurrentMa: Number((iCoil * 1000).toFixed(1)),
            },
          };
          break;
        }

        case 'push_button':
        case 'toggle_switch': {
          const a = getNetIdx(comp.id, 'a');
          const b = getNetIdx(comp.id, 'b');
          const closed =
            comp.type === 'push_button'
              ? comp.properties.pressed === true
              : comp.properties.closed !== false;
          const r = closed ? R_CLOSED_SWITCH : R_OPEN_SWITCH;
          const vDrop = Math.abs((nodeVoltages[a] ?? 0) - (nodeVoltages[b] ?? 0));
          const currentA = vDrop / r;
          componentStates[comp.id] = {
            componentId: comp.id,
            voltageDropV: Number(vDrop.toFixed(3)),
            currentA: Number(currentA.toFixed(5)),
            powerW: Number((vDrop * currentA).toFixed(5)),
            switchClosed: closed,
          };
          break;
        }

        case 'led': {
          const anode = getNetIdx(comp.id, 'anode');
          const cathode = getNetIdx(comp.id, 'cathode');
          const spec = getLedColorSpec(comp.properties.color);
          const diode = diodes.find((d) => d.componentId === comp.id);
          const vDrop = (nodeVoltages[anode] ?? 0) - (nodeVoltages[cathode] ?? 0);
          const currentA = diode?.conducting ? Math.max(0, (vDrop - spec.forwardVoltage) / diode.rd) : 0;
          const currentMa = currentA * 1000;

          let status: LedStatus = 'off';
          let brightness = 0;

          if (vDrop < -0.5) {
            status = 'reverse_biased';
            diagnostics.push({
              id: `led-rev-${comp.id}`,
              severity: 'warning',
              code: 'REVERSE_BIASED_LED',
              message: `${comp.label} is reverse-biased (${vDrop.toFixed(2)} V). Connect + Anode toward positive voltage and - Cathode toward GND.`,
              componentIds: [comp.id],
            });
          } else if (currentA >= LED_BURNOUT_A) {
            status = 'burned_out';
            brightness = 0;
            diagnostics.push({
              id: `led-burn-${comp.id}`,
              severity: 'error',
              code: 'LED_BURNED_OUT',
              message: `${comp.label} burned out! Current reached ${currentMa.toFixed(1)} mA (max 35 mA). Add a 220–470 Ω resistor in series.`,
              componentIds: [comp.id],
            });
          } else if (currentA >= LED_OVERCURRENT_A) {
            status = 'overcurrent';
            brightness = 1;
            diagnostics.push({
              id: `led-over-${comp.id}`,
              severity: 'warning',
              code: 'LED_OVERCURRENT',
              message: `${comp.label} current is high (${currentMa.toFixed(1)} mA). Target 10–20 mA with a higher resistor.`,
              componentIds: [comp.id],
            });
          } else if (currentA >= 0.002) {
            status = 'lit';
            brightness = Math.min(1, Math.max(0.25, currentA / LED_NOMINAL_CURRENT_A));
          } else if (currentA > 0.0002) {
            status = 'dim';
            brightness = Math.max(0.1, currentA / LED_NOMINAL_CURRENT_A);
          }

          componentStates[comp.id] = {
            componentId: comp.id,
            voltageDropV: Number(vDrop.toFixed(3)),
            currentA: Number(currentA.toFixed(5)),
            powerW: Number((Math.max(0, vDrop) * currentA).toFixed(4)),
            led: {
              status,
              brightness: Number(brightness.toFixed(3)),
              forwardVoltageV: spec.forwardVoltage,
              currentMa: Number(currentMa.toFixed(2)),
            },
          };
          break;
        }

        case 'rgb_led': {
          const chDiodes = diodes.filter((d) => d.componentId === comp.id);
          const getChannel = (ch: 'r' | 'g' | 'b') => {
            const d = chDiodes.find((item) => item.channel === ch);
            if (!d || !d.conducting) return { ma: 0, b01: 0, v: 0 };
            const vd = (nodeVoltages[d.anodeNet] ?? 0) - (nodeVoltages[d.cathodeNet] ?? 0);
            const iA = Math.max(0, (vd - d.vf) / d.rd);
            return { ma: iA * 1000, b01: clamp(iA / LED_NOMINAL_CURRENT_A, 0, 1), v: vd };
          };
          const r = getChannel('r');
          const g = getChannel('g');
          const b = getChannel('b');
          const totalA = (r.ma + g.ma + b.ma) / 1000;
          const lit = r.b01 > 0.05 || g.b01 > 0.05 || b.b01 > 0.05;
          componentStates[comp.id] = {
            componentId: comp.id,
            voltageDropV: Number(Math.max(r.v, g.v, b.v).toFixed(3)),
            currentA: Number(totalA.toFixed(5)),
            powerW: Number(((r.v * r.ma + g.v * g.ma + b.v * b.ma) / 1000).toFixed(4)),
            rgbLed: {
              r: Number(r.b01.toFixed(3)),
              g: Number(g.b01.toFixed(3)),
              b: Number(b.b01.toFixed(3)),
              rMa: Number(r.ma.toFixed(1)),
              gMa: Number(g.ma.toFixed(1)),
              bMa: Number(b.ma.toFixed(1)),
              hexColor: lit ? rgbToHex(r.b01, g.b01, b.b01) : '#94A3B8',
              lit,
            },
          };
          break;
        }

        case 'sensor_ultrasonic':
        case 'sensor_temp_humidity':
        case 'sensor_soil_moisture':
        case 'sensor_pir': {
          const s = activeSensors.find((item) => item.componentId === comp.id);
          const vSup = s ? (nodeVoltages[s.vccNet] ?? 0) - (nodeVoltages[s.gndNet] ?? 0) : 0;
          const vOut = s ? (nodeVoltages[s.outNet] ?? 0) - (nodeVoltages[s.gndNet] ?? 0) : 0;
          const currentA = s && vSup > 0 ? vSup / s.quiescentOhms : 0;
          componentStates[comp.id] = {
            componentId: comp.id,
            voltageDropV: Number(vSup.toFixed(3)),
            currentA: Number(currentA.toFixed(5)),
            powerW: Number((Math.max(0, vSup) * currentA).toFixed(4)),
            sensor: {
              powered: s?.powered === true,
              outputVoltageV: Number(Math.max(0, vOut).toFixed(2)),
              triggered: Boolean(s?.powered && s?.triggered),
              readingText: s?.powered ? (s.readingText ?? '') : 'UNPOWERED',
            },
          };
          break;
        }

        case 'dc_motor': {
          const pos = getNetIdx(comp.id, 'pos');
          const neg = getNetIdx(comp.id, 'neg');
          const v = (nodeVoltages[pos] ?? 0) - (nodeVoltages[neg] ?? 0);
          const iA = Math.abs(v) / 24;
          const running = Math.abs(v) >= 1.5;
          const rpm = running ? Math.round(Math.abs(v) * 48) : 0;
          const direction: 1 | -1 | 0 = !running ? 0 : v >= 0 ? 1 : -1;
          componentStates[comp.id] = {
            componentId: comp.id,
            voltageDropV: Number(v.toFixed(3)),
            currentA: Number(iA.toFixed(5)),
            powerW: Number((Math.abs(v) * iA).toFixed(4)),
            motor: { running, rpm, direction },
          };
          break;
        }

        case 'cooling_fan': {
          const pos = getNetIdx(comp.id, 'pos');
          const neg = getNetIdx(comp.id, 'neg');
          const v = (nodeVoltages[pos] ?? 0) - (nodeVoltages[neg] ?? 0);
          const iA = Math.max(0, v) / 35;
          const running = v >= 2.0;
          const rpm = running ? Math.round(v * 580) : 0;
          componentStates[comp.id] = {
            componentId: comp.id,
            voltageDropV: Number(v.toFixed(3)),
            currentA: Number(iA.toFixed(5)),
            powerW: Number((Math.max(0, v) * iA).toFixed(4)),
            motor: { running, rpm, direction: running ? 1 : 0 },
          };
          break;
        }

        case 'water_pump': {
          const pos = getNetIdx(comp.id, 'pos');
          const neg = getNetIdx(comp.id, 'neg');
          const v = Math.abs((nodeVoltages[pos] ?? 0) - (nodeVoltages[neg] ?? 0));
          const iA = v / 28;
          const running = v >= 2.5;
          const flowLpm = running ? Number((v * 0.24).toFixed(2)) : 0;
          componentStates[comp.id] = {
            componentId: comp.id,
            voltageDropV: Number(v.toFixed(3)),
            currentA: Number(iA.toFixed(5)),
            powerW: Number((v * iA).toFixed(4)),
            motor: { running, rpm: running ? Math.round(v * 320) : 0, direction: running ? 1 : 0, flowLpm },
          };
          break;
        }

        case 'buzzer': {
          const pos = getNetIdx(comp.id, 'pos');
          const neg = getNetIdx(comp.id, 'neg');
          const v = (nodeVoltages[pos] ?? 0) - (nodeVoltages[neg] ?? 0);
          const iA = Math.max(0, v) / 160;
          const sounding = v >= 2.5;
          const freq = Number(comp.properties.toneHz ?? 2400);
          componentStates[comp.id] = {
            componentId: comp.id,
            voltageDropV: Number(v.toFixed(3)),
            currentA: Number(iA.toFixed(5)),
            powerW: Number((Math.max(0, v) * iA).toFixed(4)),
            buzzer: { sounding, frequencyHz: freq },
          };
          break;
        }

        case 'servo_motor': {
          const vcc = getNetIdx(comp.id, 'vcc');
          const gnd = getNetIdx(comp.id, 'gnd');
          const sig = getNetIdx(comp.id, 'sig');
          const vSup = (nodeVoltages[vcc] ?? 0) - (nodeVoltages[gnd] ?? 0);
          const vSig = (nodeVoltages[sig] ?? 0) - (nodeVoltages[gnd] ?? 0);
          const powered = vSup >= 3.6;
          const sigNetPins = graph.nets[sig]?.pinKeys.length ?? 0;
          const sigWired = sigNetPins > 1;
          const fallbackDeg = clamp(Number(comp.properties.fallbackAngleDeg ?? 90), 0, 180);
          const angleDeg = powered
            ? sigWired
              ? Math.round(clamp(vSig / 5.0, 0, 1) * 180)
              : fallbackDeg
            : 0;
          const iA = powered ? vSup / 85 : 0;
          componentStates[comp.id] = {
            componentId: comp.id,
            voltageDropV: Number(vSup.toFixed(3)),
            currentA: Number(iA.toFixed(5)),
            powerW: Number((Math.max(0, vSup) * iA).toFixed(4)),
            servo: { powered, angleDeg, signalVoltageV: Number(Math.max(0, vSig).toFixed(2)) },
          };
          break;
        }

        case 'lcd_1602': {
          const vcc = getNetIdx(comp.id, 'vcc');
          const gnd = getNetIdx(comp.id, 'gnd');
          const sig = getNetIdx(comp.id, 'sig');
          const vSup = (nodeVoltages[vcc] ?? 0) - (nodeVoltages[gnd] ?? 0);
          const vSig = (nodeVoltages[sig] ?? 0) - (nodeVoltages[gnd] ?? 0);
          const powered = vSup >= 3.8;
          const iA = powered ? vSup / 110 : 0;
          const line1 = String(comp.properties.presetMessage ?? 'INVENTOR LAB').slice(0, 16);
          const line2 = powered ? `VCC:${vSup.toFixed(1)}V SIG:${Math.max(0, vSig).toFixed(1)}V` : '';
          componentStates[comp.id] = {
            componentId: comp.id,
            voltageDropV: Number(vSup.toFixed(3)),
            currentA: Number(iA.toFixed(5)),
            powerW: Number((Math.max(0, vSup) * iA).toFixed(4)),
            lcd: { powered, line1, line2 },
          };
          break;
        }

        case 'robot_chassis': {
          const vcc = getNetIdx(comp.id, 'vcc');
          const gnd = getNetIdx(comp.id, 'gnd');
          const lin = getNetIdx(comp.id, 'l_in');
          const rin = getNetIdx(comp.id, 'r_in');
          const vSup = (nodeVoltages[vcc] ?? 0) - (nodeVoltages[gnd] ?? 0);
          const vL = (nodeVoltages[lin] ?? 0) - (nodeVoltages[gnd] ?? 0);
          const vR = (nodeVoltages[rin] ?? 0) - (nodeVoltages[gnd] ?? 0);
          const powered = vSup >= 3.8;
          const leftOn = powered && vL >= 2.2;
          const rightOn = powered && vR >= 2.2;
          const leftRpm = leftOn ? Math.round(vSup * 28) : 0;
          const rightRpm = rightOn ? Math.round(vSup * 28) : 0;
          const motion =
            leftOn && rightOn
              ? 'FORWARD'
              : leftOn
                ? 'TURN RIGHT'
                : rightOn
                  ? 'TURN LEFT'
                  : 'STOPPED';
          const iA = powered ? (vSup / 40) * ((leftOn ? 0.5 : 0.1) + (rightOn ? 0.5 : 0.1)) : 0;
          componentStates[comp.id] = {
            componentId: comp.id,
            voltageDropV: Number(vSup.toFixed(3)),
            currentA: Number(iA.toFixed(5)),
            powerW: Number((Math.max(0, vSup) * iA).toFixed(4)),
            robot: { powered, leftRpm, rightRpm, motion },
          };
          break;
        }

        default: {
          componentStates[comp.id] = {
            componentId: comp.id,
            voltageDropV: 0,
            currentA: 0,
            powerW: 0,
          };
          break;
        }
      }
    }

    // Helpful open-circuit / unpowered diagnostics
    const hasPower = sources.length > 0;
    const hasLed = diodes.length > 0;
    const anyActiveOutput = Object.values(componentStates).some(
      (s) =>
        (s.led && s.led.status !== 'off') ||
        s.rgbLed?.lit ||
        s.motor?.running ||
        s.servo?.powered ||
        s.buzzer?.sounding ||
        s.lcd?.powered ||
        (s.robot && s.robot.motion !== 'STOPPED') ||
        s.relay?.energized,
    );
    const hasReverseLed = diagnostics.some((d) => d.code === 'REVERSE_BIASED_LED');
    const hasShort = diagnostics.some((d) => d.code === 'DIRECT_SHORT');

    if (hasPower && hasLed && !anyActiveOutput && !hasReverseLed && !hasShort) {
      const hasOpenSwitch = components.some(
        (c) =>
          (c.type === 'push_button' && c.properties.pressed !== true) ||
          (c.type === 'toggle_switch' && c.properties.closed === false),
      );
      diagnostics.push({
        id: 'open-circuit-hint',
        severity: 'info',
        code: 'OPEN_CIRCUIT',
        message: hasOpenSwitch
          ? 'Circuit is open at a switch/button. Press or toggle the switch ON to close the loop.'
          : 'Incomplete circuit loop: trace a continuous path from +V through your components back to GND.',
      });
    } else if (!hasPower && components.length > 0) {
      diagnostics.push({
        id: 'unpowered-hint',
        severity: 'info',
        code: 'UNPOWERED_CIRCUIT',
        message: 'Add a Battery, Solar Panel, Arduino UNO, ESP32, or Raspberry Pi to power your circuit.',
      });
    }

    return {
      timestampMs: Date.now(),
      converged,
      iterations,
      capabilities: this.capabilities,
      graph,
      netVoltages,
      pinVoltages,
      components: componentStates,
      diagnostics,
    };
  }
}
