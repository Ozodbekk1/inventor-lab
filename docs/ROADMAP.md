# Inventor Lab — Product & Engineering Roadmap

## Phase 1 — Playable Vertical Slice (Completed)
- [x] Standalone React Native + Expo SDK 58 + TypeScript + Zustand + Expo Router app
- [x] Cross-platform 3D workbench (`@react-three/fiber` Web & `@react-three/fiber/native` + `expo-gl`) with custom orbit/pan/zoom camera rig and grid snapping
- [x] Procedural 3D component library (no Blender required): Arduino UNO R3, Solderless Breadboard (with real internal conductive strips), DC Battery Pack, Axial Resistor (dynamic 4-band EIA color codes), 5mm LED (real current-driven glow + burnout), Tactile Push Button, Slide Toggle Switch
- [x] Independent graph-based circuit model + interactive arched 3D jumper wires
- [x] Deterministic Modified Nodal Analysis (MNA) DC solver with piecewise-linear diode convergence and honest diagnostics
- [x] 4 Game Modes: Learn Mode (3 guided missions), Invent Mode, Challenge Mode (Dual LED Power Balance), Project Gallery (starter templates + local AsyncStorage save/duplicate/delete)
- [x] XP, Levels, Achievements, Undo/Redo, strict TypeScript, and Vitest unit test suite

## Phase 2 — Real Device Testing & Expanded Electronics
- [ ] Verify touch gestures, `expo-gl` frame pacing, and landscape/portrait ergonomics on physical Android and iOS devices via Expo Development Build
- [ ] Add RGB LED, Potentiometer, Piezo Buzzer, Relay, Capacitor (with transient RK4 / trapezoidal DC step solver), Solar Panel, and 16×2 LCD Display
- [ ] Add multi-wire color picker and direct drag-from-pin rubber-band wire preview
- [ ] Add onboarding interactive walkthrough tooltip overlay for first-time players

## Phase 3 — Visual Programming & Microcontroller Sandbox
- [ ] Implement client-side sandboxed visual block editor (Blockly-inspired touch blocks) compiling to `SandboxedMcuProgram` AST
- [ ] Add distinct **Arduino UNO** (5V logic) and **ESP32 DevKit** (3.3V logic + Wi-Fi/BT peripheral blocks) hardware targets
- [ ] Add deterministic tick scheduler (`digitalWrite`, `digitalRead`, `analogRead`, PWM duty cycle, `delayMs`) driving real pins in `SimulationEngine`
- [ ] Follow up with Arduino-style C/C++ subset code editor compiled to the same client-side sandboxed bytecode (never executed unsandboxed on a server)

## Phase 4 — Sensors, Actuators & Robotics Physics
- [ ] Add interactive environment controls & virtual sensors: Ultrasonic distance target slider/obstacle, Temperature, Humidity, Soil Moisture, Light (LDR), and PIR Motion sensors
- [ ] Add DC Motor, Servo Motor (angular horn animation), Fan, Water Pump, Wheels, Chassis, Motor Driver (L298N), Gears, and Robot Arm
- [ ] Implement Missions: Automatic Door (Ultrasonic + Servo), Smart Greenhouse (Soil Moisture + Water Pump), Obstacle-Avoiding Robot
- [ ] Evaluate upgrading 3D/physics layer to `react-native-filament` (Bullet3) or Rapier WASM for rigid-body robot locomotion

## Phase 5 — SPICE Analog Solver & Optional Cloud Backend
- [ ] Plug `ngspice-wasm` behind `ISimulationSolver` for full analog/transient/transistor circuits
- [ ] Introduce optional NestJS + PostgreSQL backend **only when required** for user accounts, cloud project sync, daily challenge leaderboards, and community project ratings
