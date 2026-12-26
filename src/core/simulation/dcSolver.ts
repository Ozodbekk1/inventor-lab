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
  conducting: boolean;
}

const GMIN = 1e-9; // Tiny conductance to ground to prevent singular matrices on floating islands
const R_OPEN_SWITCH = 1e8; // 100 MΩ open switch
const R_CLOSED_SWITCH = 0.05; // 50 mΩ closed contact
const R_DIODE_OFF = 1e7; // 10 MΩ reverse/sub-threshold leakage
const R_DIODE_ON = 15; // 15 Ω piecewise-linear dynamic resistance
const LED_NOMINAL_CURRENT_A = 0.02; // 20 mA
const LED_OVERCURRENT_A = 0.028; // 28 mA warning
const LED_BURNOUT_A = 0.038; // 38 mA burnout
const RESISTOR_MAX_POWER_W = 0.25; // 1/4W standard axial resistor
const SHORT_CURRENT_THRESHOLD_A = 2.0; // >2A draw from 9V/5V supply indicates short

/**
 * Solves dense linear system A * x = b using Gaussian elimination with partial pivoting.
 * Returns null if the system is singular.
 */
function solveLinearSystem(matrix: number[][], rhs: number[]): number[] | null {
  const n = rhs.length;
  if (n === 0) return [];

  const a = matrix.map((row) => [...row]);
  const b = [...rhs];

  for (let col = 0; col < n; col++) {
    // Partial pivot selection
    let pivotRow = col;
    let maxAbs = Math.abs(a[col]![col]!);
    for (let row = col + 1; row < n; row++) {
      const val = Math.abs(a[row]![col]!);
      if (val > maxAbs) {
        maxAbs = val;
        pivotRow = row;
      }
    }

    if (maxAbs < 1e-14) {
      return null;
    }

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

/**
 * Deterministic steady-state DC Modified Nodal Analysis (MNA) solver
 * with iterative piecewise-linear diode (LED) resolution.
 */
export class DcMnaSolver implements ISimulationSolver {
  readonly capabilities: SolverCapabilities = {
    solverId: 'dc-mna-pwl-v1',
    fidelity: 'dc-piecewise-linear',
    supportsDcNodalAnalysis: true,
    supportsTransientAc: false,
    supportsSpiceModels: false,
    approximations: [
      'Steady-state DC nodal analysis only (no RC/RL time-domain transient simulation yet).',
      'LEDs use a piecewise-linear forward-voltage model (Vf + 15 Ω dynamic resistance) rather than the nonlinear Shockley exponential equation.',
      'Power supplies include fixed internal resistance (0.5 Ω battery, 0.2 Ω Arduino 5V) to model voltage sag and detect short circuits.',
      'Arduino UNO models regulated 5V/3.3V rails and controllable digital pin outputs (25 Ω driver impedance); full ATmega328P instruction emulation is not yet implemented.',
    ],
  };

  solve(
    components: PlacedComponent[],
    _wires: Wire[],
    graph: CircuitGraph,
  ): SimulationResult {
    const diagnostics: CircuitDiagnostic[] = [...graph.diagnostics];
    const netCount = graph.nets.length;

    // Map netId -> integer index [0..netCount-1]
    const netIdToIndex = new Map<string, number>();
    graph.nets.forEach((net, idx) => netIdToIndex.set(net.id, idx));

    const getNetIdx = (componentId: string, pinId: string): number => {
      const nid = graph.pinToNet[pinKey({ componentId, pinId })];
      return nid !== undefined ? (netIdToIndex.get(nid) ?? -1) : -1;
    };

    // Choose reference ground net: prefer battery neg or Arduino GND, else net 0
    let groundNetIdx = 0;
    for (const comp of components) {
      if (comp.type === 'battery_9v') {
        const idx = getNetIdx(comp.id, 'neg');
        if (idx >= 0) {
          groundNetIdx = idx;
          break;
        }
      }
      if (comp.type === 'arduino_uno' && comp.properties.powered !== false) {
        const idx = getNetIdx(comp.id, 'gnd1');
        if (idx >= 0) {
          groundNetIdx = idx;
          break;
        }
      }
    }

    // Collect linear branches and diodes
    const sources: VoltageSourceBranch[] = [];
    const resistors: ResistorBranch[] = [];
    const diodes: DiodeBranch[] = [];

    for (const comp of components) {
      if (comp.type === 'battery_9v') {
        const pos = getNetIdx(comp.id, 'pos');
        const neg = getNetIdx(comp.id, 'neg');
        const voltage = Number(comp.properties.voltage ?? 9);
        if (pos >= 0 && neg >= 0) {
          sources.push({
            posNet: pos,
            negNet: neg,
            voltage,
            seriesResistance: 0.5,
            componentId: comp.id,
            tag: 'battery',
          });
        }
      } else if (comp.type === 'arduino_uno') {
        const powered = comp.properties.powered !== false;
        const gnd = getNetIdx(comp.id, 'gnd1');
        if (powered && gnd >= 0) {
          const v5 = getNetIdx(comp.id, '5v');
          const v33 = getNetIdx(comp.id, '3v3');
          if (v5 >= 0) {
            sources.push({
              posNet: v5,
              negNet: gnd,
              voltage: 5.0,
              seriesResistance: 0.2,
              componentId: comp.id,
              tag: '5v',
            });
          }
          if (v33 >= 0) {
            sources.push({
              posNet: v33,
              negNet: gnd,
              voltage: 3.3,
              seriesResistance: 0.3,
              componentId: comp.id,
              tag: '3v3',
            });
          }

          // Controllable digital output pins D13 and D12
          const d13 = getNetIdx(comp.id, 'd13');
          if (d13 >= 0) {
            sources.push({
              posNet: d13,
              negNet: gnd,
              voltage: comp.properties.d13High !== false ? 5.0 : 0.0,
              seriesResistance: 25,
              componentId: comp.id,
              tag: 'd13',
            });
          }
          const d12 = getNetIdx(comp.id, 'd12');
          if (d12 >= 0) {
            sources.push({
              posNet: d12,
              negNet: gnd,
              voltage: comp.properties.d12High === true ? 5.0 : 0.0,
              seriesResistance: 25,
              componentId: comp.id,
              tag: 'd12',
            });
          }
        }
      } else if (comp.type === 'resistor') {
        const a = getNetIdx(comp.id, 'a');
        const b = getNetIdx(comp.id, 'b');
        const ohms = Math.max(0.1, Number(comp.properties.resistanceOhms ?? 330));
        if (a >= 0 && b >= 0) {
          resistors.push({ netA: a, netB: b, resistance: ohms, componentId: comp.id });
        }
      } else if (comp.type === 'push_button') {
        const a = getNetIdx(comp.id, 'a');
        const b = getNetIdx(comp.id, 'b');
        const closed = comp.properties.pressed === true;
        if (a >= 0 && b >= 0) {
          resistors.push({
            netA: a,
            netB: b,
            resistance: closed ? R_CLOSED_SWITCH : R_OPEN_SWITCH,
            componentId: comp.id,
          });
        }
      } else if (comp.type === 'toggle_switch') {
        const a = getNetIdx(comp.id, 'a');
        const b = getNetIdx(comp.id, 'b');
        const closed = comp.properties.closed !== false;
        if (a >= 0 && b >= 0) {
          resistors.push({
            netA: a,
            netB: b,
            resistance: closed ? R_CLOSED_SWITCH : R_OPEN_SWITCH,
            componentId: comp.id,
          });
        }
      } else if (comp.type === 'led') {
        const anode = getNetIdx(comp.id, 'anode');
        const cathode = getNetIdx(comp.id, 'cathode');
        const spec = getLedColorSpec(comp.properties.color);
        if (anode >= 0 && cathode >= 0) {
          diodes.push({
            anodeNet: anode,
            cathodeNet: cathode,
            vf: spec.forwardVoltage,
            rd: R_DIODE_ON,
            componentId: comp.id,
            conducting: false,
          });
        }
      }
    }

    // Build mapping from net index -> MNA unknown index (excluding groundNetIdx)
    const netToUnknown = new Int32Array(netCount).fill(-1);
    let numUnknowns = 0;
    for (let i = 0; i < netCount; i++) {
      if (i !== groundNetIdx) {
        netToUnknown[i] = numUnknowns++;
      }
    }

    // Iterative piecewise-linear solve for diode conducting states
    // Each voltage source with series resistance r is stamped as a Norton equivalent:
    // conductance g = 1/r between pos & neg, current source I = V/r injected into pos and drawn from neg.
    // This keeps matrix size compact (N-1 x N-1) and unconditionally nonsingular!
    const maxIterations = Math.max(2, Math.min(20, diodes.length * 4 + 4));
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
        if (nA === nB) return;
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
        if (toNet === fromNet) return;
        const uTo = netToUnknown[toNet]!;
        const uFrom = netToUnknown[fromNet]!;
        if (uTo >= 0) I[uTo] = I[uTo]! + current;
        if (uFrom >= 0) I[uFrom] = I[uFrom]! - current;
      };

      // Stabilize floating nodes with tiny GMIN to ground
      for (let u = 0; u < numUnknowns; u++) {
        G[u]![u] = G[u]![u]! + GMIN;
      }

      // Stamp resistors and switches
      for (const r of resistors) {
        stampConductance(r.netA, r.netB, 1 / r.resistance);
      }

      // Stamp Norton-equivalent voltage sources
      for (const src of sources) {
        const g = 1 / src.seriesResistance;
        stampConductance(src.posNet, src.negNet, g);
        stampCurrent(src.posNet, src.negNet, src.voltage * g);
      }

      // Stamp diodes in current piecewise-linear state
      for (const d of diodes) {
        if (d.conducting) {
          // Forward-biased: Norton equivalent of Vf voltage source + Rd series resistance
          // Current flows from anode to cathode: I_d = (V_anode - V_cathode - Vf) / Rd
          const g = 1 / d.rd;
          stampConductance(d.anodeNet, d.cathodeNet, g);
          // Subtract Vf -> equivalent to injecting Vf / Rd into anode? Check KCL:
          // Leaving anode: (Va - Vc - Vf)/Rd = g*(Va - Vc) - g*Vf => moves to RHS as +g*Vf at anode, -g*Vf at cathode!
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

      // Check diode state consistency
      let changed = false;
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

      if (!changed) {
        converged = true;
        break;
      }
      if (iter === maxIterations - 1) {
        converged = false;
      }
    }

    // Build result maps
    const netVoltages: Record<string, number> = {};
    graph.nets.forEach((net, idx) => {
      netVoltages[net.id] = Number((nodeVoltages[idx] ?? 0).toFixed(4));
    });

    const pinVoltages: Record<string, number> = {};
    for (const [pKey, netId] of Object.entries(graph.pinToNet)) {
      pinVoltages[pKey] = netVoltages[netId] ?? 0;
    }

    const componentStates: Record<string, ComponentSimState> = {};

    // Compute per-component electrical telemetry & educational diagnostics
    for (const comp of components) {
      if (comp.type === 'battery_9v') {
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
      } else if (comp.type === 'arduino_uno') {
        const powered = comp.properties.powered !== false;
        const v5 = getNetIdx(comp.id, '5v');
        const gnd = getNetIdx(comp.id, 'gnd1');
        const vTerm = powered ? (nodeVoltages[v5] ?? 0) - (nodeVoltages[gnd] ?? 0) : 0;
        const railCurrentA = powered ? Math.max(0, (5.0 - vTerm) / 0.2) : 0;
        const d13 = getNetIdx(comp.id, 'd13');
        const d13Nom = powered && comp.properties.d13High !== false ? 5.0 : 0;
        const d13V = powered ? (nodeVoltages[d13] ?? 0) - (nodeVoltages[gnd] ?? 0) : 0;
        const d13CurrentA = powered ? Math.abs(d13Nom - d13V) / 25 : 0;
        const totalCurrent = railCurrentA + d13CurrentA;
        const shorted = railCurrentA >= SHORT_CURRENT_THRESHOLD_A;

        componentStates[comp.id] = {
          componentId: comp.id,
          voltageDropV: Number(vTerm.toFixed(3)),
          currentA: Number(totalCurrent.toFixed(5)),
          powerW: Number((vTerm * totalCurrent).toFixed(4)),
          shorted,
        };
      } else if (comp.type === 'resistor') {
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
      } else if (comp.type === 'push_button' || comp.type === 'toggle_switch') {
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
      } else if (comp.type === 'led') {
        const anode = getNetIdx(comp.id, 'anode');
        const cathode = getNetIdx(comp.id, 'cathode');
        const spec = getLedColorSpec(comp.properties.color);
        const diode = diodes.find((d) => d.componentId === comp.id);
        const vDrop = (nodeVoltages[anode] ?? 0) - (nodeVoltages[cathode] ?? 0);
        const currentA = diode?.conducting
          ? Math.max(0, (vDrop - spec.forwardVoltage) / diode.rd)
          : 0;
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
      } else {
        // Breadboard or passive structural component
        componentStates[comp.id] = {
          componentId: comp.id,
          voltageDropV: 0,
          currentA: 0,
          powerW: 0,
        };
      }
    }

    // Add helpful open-circuit hint if there's a power source and an LED but zero current flows
    const hasPower = sources.length > 0;
    const hasLed = diodes.length > 0;
    const anyLedActive = Object.values(componentStates).some(
      (s) => s.led && (s.led.status === 'lit' || s.led.status === 'dim' || s.led.status === 'overcurrent' || s.led.status === 'burned_out'),
    );
    const hasReverseLed = diagnostics.some((d) => d.code === 'REVERSE_BIASED_LED');
    const hasShort = diagnostics.some((d) => d.code === 'DIRECT_SHORT');

    if (hasPower && hasLed && !anyLedActive && !hasReverseLed && !hasShort) {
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
        message: 'Add a Battery or powered Arduino UNO to energize your circuit.',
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
