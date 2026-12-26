import { getComponentDefinition } from '../components/catalog';
import { PlacedComponent } from '../components/types';
import {
  CircuitDiagnostic,
  CircuitGraph,
  ElectricalNet,
  PinRef,
  Wire,
  WireValidationResult,
  pinKey,
  samePinRef,
} from './types';

class DisjointSet {
  private parent = new Map<string, string>();

  add(item: string): void {
    if (!this.parent.has(item)) {
      this.parent.set(item, item);
    }
  }

  find(item: string): string {
    this.add(item);
    let root = item;
    while (this.parent.get(root) !== root) {
      root = this.parent.get(root)!;
    }
    let curr = item;
    while (curr !== root) {
      const next = this.parent.get(curr)!;
      this.parent.set(curr, root);
      curr = next;
    }
    return root;
  }

  union(a: string, b: string): void {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra !== rb) {
      this.parent.set(rb, ra);
    }
  }
}

/**
 * Validates whether a new wire between `from` and `to` is structurally allowed.
 * Enforces basic electrical connection rules independent of 3D presentation.
 */
export function validateWireConnection(
  components: PlacedComponent[],
  existingWires: Wire[],
  from: PinRef,
  to: PinRef,
): WireValidationResult {
  if (samePinRef(from, to)) {
    return { valid: false, reason: 'Cannot connect a pin directly to itself.' };
  }

  const fromComp = components.find((c) => c.id === from.componentId);
  const toComp = components.find((c) => c.id === to.componentId);
  if (!fromComp || !toComp) {
    return { valid: false, reason: 'One or both target components do not exist.' };
  }

  const fromDef = getComponentDefinition(fromComp.type);
  const toDef = getComponentDefinition(toComp.type);
  const fromPin = fromDef.pins.find((p) => p.id === from.pinId);
  const toPin = toDef.pins.find((p) => p.id === to.pinId);
  if (!fromPin || !toPin) {
    return { valid: false, reason: 'Selected pin is invalid for this component.' };
  }

  // Prevent wiring two pins on the exact same internal bus (e.g. same breadboard column)
  if (
    fromComp.id === toComp.id &&
    fromPin.internalBusId &&
    fromPin.internalBusId === toPin.internalBusId
  ) {
    return {
      valid: false,
      reason: `${fromPin.label} and ${toPin.label} are already internally connected on this ${fromDef.shortName}.`,
    };
  }

  // Prevent duplicate wire between the exact same pair of pins
  const duplicate = existingWires.some(
    (w) =>
      (samePinRef(w.from, from) && samePinRef(w.to, to)) ||
      (samePinRef(w.from, to) && samePinRef(w.to, from)),
  );
  if (duplicate) {
    return { valid: false, reason: 'A wire already connects these two pins.' };
  }

  // Warn (but allow so simulation demonstrates real short circuit) when directly shorting + and - of same source
  let warning: string | undefined;
  if (
    fromComp.id === toComp.id &&
    ((fromPin.polarity === 'positive' && toPin.polarity === 'negative') ||
      (fromPin.polarity === 'negative' && toPin.polarity === 'positive'))
  ) {
    warning = `Warning: Directly connecting ${fromPin.label} to ${toPin.label} creates a short circuit!`;
  }

  return { valid: true, warning };
}

/**
 * Picks an intuitive default wire insulation color based on the connected pin types.
 */
export function pickDefaultWireColor(
  components: PlacedComponent[],
  from: PinRef,
  to: PinRef,
): string {
  const pins = [from, to].map((ref) => {
    const comp = components.find((c) => c.id === ref.componentId);
    if (!comp) return undefined;
    return getComponentDefinition(comp.type).pins.find((p) => p.id === ref.pinId);
  });

  if (pins.some((p) => p?.kind === 'ground' || p?.kind === 'power_neg' || p?.polarity === 'negative')) {
    return '#1E293B'; // Dark GND wire
  }
  if (pins.some((p) => p?.kind === 'power_pos' || p?.polarity === 'positive')) {
    return '#EF4444'; // Red +V wire
  }
  if (pins.some((p) => p?.kind === 'digital_io')) {
    return '#3B82F6'; // Blue signal wire
  }
  return '#10B981'; // Emerald jumper wire
}

/**
 * Builds the canonical electrical netlist from placed components (including internal
 * breadboard strips and shared GND buses) and user wires.
 */
export function buildCircuitGraph(
  components: PlacedComponent[],
  wires: Wire[],
): CircuitGraph {
  const dsu = new DisjointSet();
  const diagnostics: CircuitDiagnostic[] = [];
  const compMap = new Map<string, PlacedComponent>();

  // 1. Register all component pins and union internal buses (e.g. breadboard strips)
  for (const comp of components) {
    compMap.set(comp.id, comp);
    const def = getComponentDefinition(comp.type);
    const busBuckets = new Map<string, string[]>();

    for (const pin of def.pins) {
      const key = pinKey({ componentId: comp.id, pinId: pin.id });
      dsu.add(key);
      if (pin.internalBusId) {
        const list = busBuckets.get(pin.internalBusId) ?? [];
        list.push(key);
        busBuckets.set(pin.internalBusId, list);
      }
    }

    for (const members of busBuckets.values()) {
      for (let i = 1; i < members.length; i++) {
        dsu.union(members[0]!, members[i]!);
      }
    }
  }

  // 2. Union wire endpoints
  for (const wire of wires) {
    const fromComp = compMap.get(wire.from.componentId);
    const toComp = compMap.get(wire.to.componentId);
    if (!fromComp || !toComp) {
      diagnostics.push({
        id: `invalid-wire-${wire.id}`,
        severity: 'error',
        code: 'INVALID_PIN',
        message: 'Wire references a missing component.',
        wireIds: [wire.id],
      });
      continue;
    }

    const fromDef = getComponentDefinition(fromComp.type);
    const toDef = getComponentDefinition(toComp.type);
    const fromExists = fromDef.pins.some((p) => p.id === wire.from.pinId);
    const toExists = toDef.pins.some((p) => p.id === wire.to.pinId);

    if (!fromExists || !toExists) {
      diagnostics.push({
        id: `invalid-pin-${wire.id}`,
        severity: 'error',
        code: 'INVALID_PIN',
        message: 'Wire references an unknown pin.',
        wireIds: [wire.id],
      });
      continue;
    }

    dsu.union(pinKey(wire.from), pinKey(wire.to));
  }

  // 3. Group pins into canonical nets
  const rootToPins = new Map<string, string[]>();
  for (const comp of components) {
    const def = getComponentDefinition(comp.type);
    for (const pin of def.pins) {
      const key = pinKey({ componentId: comp.id, pinId: pin.id });
      const root = dsu.find(key);
      const list = rootToPins.get(root) ?? [];
      list.push(key);
      rootToPins.set(root, list);
    }
  }

  const nets: ElectricalNet[] = [];
  const pinToNet: Record<string, string> = {};
  let netCounter = 0;

  for (const pinKeys of rootToPins.values()) {
    const id = `net_${netCounter++}`;
    nets.push({ id, pinKeys });
    for (const k of pinKeys) {
      pinToNet[k] = id;
    }
  }

  // 4. Static structural checks: detect direct power-to-ground shorts on same net
  for (const comp of components) {
    if (comp.type === 'battery_9v') {
      const posNet = pinToNet[pinKey({ componentId: comp.id, pinId: 'pos' })];
      const negNet = pinToNet[pinKey({ componentId: comp.id, pinId: 'neg' })];
      if (posNet && negNet && posNet === negNet) {
        diagnostics.push({
          id: `short-${comp.id}`,
          severity: 'error',
          code: 'DIRECT_SHORT',
          message: `Short circuit detected across ${comp.label} (+V and GND are directly connected without load)!`,
          componentIds: [comp.id],
        });
      }
    } else if (comp.type === 'arduino_uno' && comp.properties.powered !== false) {
      const v5Net = pinToNet[pinKey({ componentId: comp.id, pinId: '5v' })];
      const v33Net = pinToNet[pinKey({ componentId: comp.id, pinId: '3v3' })];
      const gndNet = pinToNet[pinKey({ componentId: comp.id, pinId: 'gnd1' })];
      if (v5Net && gndNet && v5Net === gndNet) {
        diagnostics.push({
          id: `short-5v-${comp.id}`,
          severity: 'error',
          code: 'DIRECT_SHORT',
          message: `Short circuit detected on ${comp.label}: 5V rail is connected directly to GND!`,
          componentIds: [comp.id],
        });
      }
      if (v33Net && gndNet && v33Net === gndNet) {
        diagnostics.push({
          id: `short-3v3-${comp.id}`,
          severity: 'error',
          code: 'DIRECT_SHORT',
          message: `Short circuit detected on ${comp.label}: 3.3V rail is connected directly to GND!`,
          componentIds: [comp.id],
        });
      }
    } else if (comp.type === 'esp32_devkit' && comp.properties.powered !== false) {
      const v33Net = pinToNet[pinKey({ componentId: comp.id, pinId: '3v3' })];
      const gndNet = pinToNet[pinKey({ componentId: comp.id, pinId: 'gnd1' })];
      if (v33Net && gndNet && v33Net === gndNet) {
        diagnostics.push({
          id: `short-esp-${comp.id}`,
          severity: 'error',
          code: 'DIRECT_SHORT',
          message: `Short circuit detected on ${comp.label}: 3.3V rail is connected directly to GND!`,
          componentIds: [comp.id],
        });
      }
    } else if (comp.type === 'raspberry_pi' && comp.properties.powered !== false) {
      const v5Net = pinToNet[pinKey({ componentId: comp.id, pinId: '5v' })];
      const v33Net = pinToNet[pinKey({ componentId: comp.id, pinId: '3v3' })];
      const gndNet = pinToNet[pinKey({ componentId: comp.id, pinId: 'gnd' })];
      if ((v5Net && gndNet && v5Net === gndNet) || (v33Net && gndNet && v33Net === gndNet)) {
        diagnostics.push({
          id: `short-rpi-${comp.id}`,
          severity: 'error',
          code: 'DIRECT_SHORT',
          message: `Short circuit detected on ${comp.label}: power rail is shorted to GND!`,
          componentIds: [comp.id],
        });
      }
    } else if (comp.type === 'solar_panel') {
      const posNet = pinToNet[pinKey({ componentId: comp.id, pinId: 'pos' })];
      const negNet = pinToNet[pinKey({ componentId: comp.id, pinId: 'neg' })];
      if (posNet && negNet && posNet === negNet) {
        diagnostics.push({
          id: `short-pv-${comp.id}`,
          severity: 'warning',
          code: 'DIRECT_SHORT',
          message: `${comp.label} terminals (+PV and -PV) are directly shorted together.`,
          componentIds: [comp.id],
        });
      }
    }
  }

  return { nets, pinToNet, diagnostics };
}

/**
 * Checks whether two pins belong to the same electrical net (directly wired or via breadboard bus).
 */
export function arePinsElectricallyConnected(
  graph: CircuitGraph,
  a: PinRef,
  b: PinRef,
): boolean {
  const na = graph.pinToNet[pinKey(a)];
  const nb = graph.pinToNet[pinKey(b)];
  return Boolean(na && nb && na === nb);
}
