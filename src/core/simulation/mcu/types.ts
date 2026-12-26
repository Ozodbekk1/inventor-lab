/**
 * Microcontroller hardware target definitions & sandboxed execution boundary.
 * Treats Arduino UNO (ATmega328P, 5V logic) and ESP32 (Xtensa LX6, 3.3V logic)
 * as distinct hardware targets.
 *
 * SECURITY & HONESTY NOTE:
 * User programs (visual blocks or Arduino-style scripts) will execute strictly
 * client-side inside a deterministic, bounded-step AST interpreter—never unsandboxed
 * on a server. Full AVR/Xtensa binary emulation is intentionally NOT claimed here.
 */

export type McuTargetId = 'arduino_uno' | 'esp32_devkit';

export interface McuTargetSpec {
  id: McuTargetId;
  displayName: string;
  architecture: string;
  logicVoltageV: 5.0 | 3.3;
  maxPinCurrentMa: number;
  digitalPins: string[];
  analogPins: string[];
  pwmPins: string[];
  hasWifiBluetooth: boolean;
  emulationLevel: 'pin-behavioral-sandbox';
}

export const MCU_TARGETS: Record<McuTargetId, McuTargetSpec> = {
  arduino_uno: {
    id: 'arduino_uno',
    displayName: 'Arduino UNO R3',
    architecture: 'AVR ATmega328P (16 MHz, 5V logic)',
    logicVoltageV: 5.0,
    maxPinCurrentMa: 20,
    digitalPins: ['D8', 'D9', 'D10', 'D11', 'D12', 'D13'],
    analogPins: ['A0', 'A1', 'A2', 'A3', 'A4', 'A5'],
    pwmPins: ['D9', 'D10', 'D11'],
    hasWifiBluetooth: false,
    emulationLevel: 'pin-behavioral-sandbox',
  },
  esp32_devkit: {
    id: 'esp32_devkit',
    displayName: 'ESP32 DevKit v1',
    architecture: 'Xtensa Dual-Core LX6 (240 MHz, 3.3V logic)',
    logicVoltageV: 3.3,
    maxPinCurrentMa: 12,
    digitalPins: ['GPIO2', 'GPIO4', 'GPIO5', 'GPIO12', 'GPIO13', 'GPIO14', 'GPIO18', 'GPIO19'],
    analogPins: ['GPIO32', 'GPIO33', 'GPIO34', 'GPIO35'],
    pwmPins: ['GPIO2', 'GPIO4', 'GPIO5', 'GPIO18', 'GPIO19'],
    hasWifiBluetooth: true,
    emulationLevel: 'pin-behavioral-sandbox',
  },
};

export type VisualBlockOp =
  | { type: 'digitalWrite'; pin: string; level: 'HIGH' | 'LOW' }
  | { type: 'delayMs'; ms: number }
  | { type: 'ifDigitalRead'; pin: string; equals: 'HIGH' | 'LOW'; thenOps: VisualBlockOp[]; elseOps?: VisualBlockOp[] };

export interface SandboxedMcuProgram {
  target: McuTargetId;
  setup: VisualBlockOp[];
  loop: VisualBlockOp[];
}
