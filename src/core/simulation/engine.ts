import { buildCircuitGraph } from '../circuit/graph';
import { Wire } from '../circuit/types';
import { PlacedComponent } from '../components/types';
import { DcMnaSolver } from './dcSolver';
import { ISimulationSolver, SimulationResult, SolverCapabilities } from './types';

/**
 * Modular SimulationEngine facade.
 * Keeps UI, store, and 3D renderer decoupled from the underlying numerical solver.
 * Swap `solver` with a SPICE-based analog solver (e.g. ngspice-wasm) without changing callers.
 */
export class SimulationEngine {
  private solver: ISimulationSolver;

  constructor(solver: ISimulationSolver = new DcMnaSolver()) {
    this.solver = solver;
  }

  setSolver(solver: ISimulationSolver): void {
    this.solver = solver;
  }

  getCapabilities(): SolverCapabilities {
    return this.solver.capabilities;
  }

  evaluate(components: PlacedComponent[], wires: Wire[]): SimulationResult {
    const graph = buildCircuitGraph(components, wires);
    return this.solver.solve(components, wires, graph);
  }
}

export const defaultSimulationEngine = new SimulationEngine();
