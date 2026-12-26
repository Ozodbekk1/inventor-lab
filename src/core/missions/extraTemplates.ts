import { LedColor, PropertyValue } from '../components/types';
import { ProjectTemplate } from './definitions';

/**
 * Helper builders to create clean, properly-spaced, electrically valid
 * pre-wired lab templates for the Gallery & Home Templates tab.
 */
function buildBatteryLedTemplate(opts: {
  id: string;
  name: string;
  description: string;
  voltage: number;
  ohms: number;
  color: LedColor;
  withSwitch?: boolean;
  withButton?: boolean;
  tags: string[];
}): ProjectTemplate {
  const { id, name, description, voltage, ohms, color, withSwitch, withButton, tags } = opts;
  const components: ProjectTemplate['components'] = [
    { id: `${id}-bat`, type: 'battery_9v', label: `${voltage}V Supply`, position: { x: -4.2, y: 0, z: 0 }, rotationY: 0, properties: { voltage } },
    { id: `${id}-res`, type: 'resistor', label: `${ohms}Ω Resistor`, position: { x: 0.5, y: 0, z: -1.8 }, rotationY: 0, properties: { resistanceOhms: ohms } },
    { id: `${id}-led`, type: 'led', label: `${color.toUpperCase()} LED`, position: { x: 3.8, y: 0, z: 0 }, rotationY: 0, properties: { color } },
  ];
  const wires: ProjectTemplate['wires'] = [];

  if (withSwitch) {
    components.push({
      id: `${id}-sw`,
      type: 'toggle_switch',
      label: 'Power Switch',
      position: { x: -1.8, y: 0, z: -1.8 },
      rotationY: 0,
      properties: { closed: true },
    });
    wires.push(
      { id: `${id}-w1`, from: { componentId: `${id}-bat`, pinId: 'pos' }, to: { componentId: `${id}-sw`, pinId: 'a' }, color: '#EF4444' },
      { id: `${id}-w2`, from: { componentId: `${id}-sw`, pinId: 'b' }, to: { componentId: `${id}-res`, pinId: 'a' }, color: '#F59E0B' },
    );
  } else if (withButton) {
    components.push({
      id: `${id}-btn`,
      type: 'push_button',
      label: 'Push Button',
      position: { x: -1.8, y: 0, z: -1.8 },
      rotationY: 0,
      properties: { pressed: true },
    });
    wires.push(
      { id: `${id}-w1`, from: { componentId: `${id}-bat`, pinId: 'pos' }, to: { componentId: `${id}-btn`, pinId: 'a' }, color: '#EF4444' },
      { id: `${id}-w2`, from: { componentId: `${id}-btn`, pinId: 'b' }, to: { componentId: `${id}-res`, pinId: 'a' }, color: '#F59E0B' },
    );
  } else {
    wires.push({ id: `${id}-w1`, from: { componentId: `${id}-bat`, pinId: 'pos' }, to: { componentId: `${id}-res`, pinId: 'a' }, color: '#EF4444' });
  }

  wires.push(
    { id: `${id}-w3`, from: { componentId: `${id}-res`, pinId: 'b' }, to: { componentId: `${id}-led`, pinId: 'anode' }, color: '#10B981' },
    { id: `${id}-w4`, from: { componentId: `${id}-led`, pinId: 'cathode' }, to: { componentId: `${id}-bat`, pinId: 'neg' }, color: '#1E293B' },
  );

  return { id, name, description, tags, components, wires };
}

function buildMcuLedTemplate(opts: {
  id: string;
  name: string;
  description: string;
  mcu: 'arduino_uno' | 'esp32_devkit' | 'raspberry_pi';
  ohms: number;
  color: LedColor;
  tags: string[];
}): ProjectTemplate {
  const { id, name, description, mcu, ohms, color, tags } = opts;
  const mcuProps: Record<string, PropertyValue> =
    mcu === 'arduino_uno'
      ? { powered: true, d13High: true, d12High: false }
      : mcu === 'esp32_devkit'
        ? { powered: true, gpio2High: true, gpio4High: false }
        : { powered: true, gpio17High: true, gpio27High: false };
  const sigPin =
    mcu === 'arduino_uno' ? 'd13' : mcu === 'esp32_devkit' ? 'gpio2' : 'gpio17';
  const gndPin = mcu === 'raspberry_pi' ? 'gnd' : 'gnd1';

  return {
    id,
    name,
    description,
    tags,
    components: [
      { id: `${id}-mcu`, type: mcu, label: mcu === 'arduino_uno' ? 'Arduino UNO' : mcu === 'esp32_devkit' ? 'ESP32' : 'Raspberry Pi', position: { x: -3.8, y: 0, z: 0 }, rotationY: 0, properties: mcuProps },
      { id: `${id}-res`, type: 'resistor', label: `${ohms}Ω Resistor`, position: { x: 0.6, y: 0, z: -1.6 }, rotationY: 0, properties: { resistanceOhms: ohms } },
      { id: `${id}-led`, type: 'led', label: `${color.toUpperCase()} LED`, position: { x: 3.8, y: 0, z: 0 }, rotationY: 0, properties: { color } },
    ],
    wires: [
      { id: `${id}-w1`, from: { componentId: `${id}-mcu`, pinId: sigPin }, to: { componentId: `${id}-res`, pinId: 'a' }, color: '#3B82F6' },
      { id: `${id}-w2`, from: { componentId: `${id}-res`, pinId: 'b' }, to: { componentId: `${id}-led`, pinId: 'anode' }, color: '#F59E0B' },
      { id: `${id}-w3`, from: { componentId: `${id}-led`, pinId: 'cathode' }, to: { componentId: `${id}-mcu`, pinId: gndPin }, color: '#1E293B' },
    ],
  };
}

function buildSolarLoadTemplate(opts: {
  id: string;
  name: string;
  description: string;
  sunlightPct: number;
  load: 'dc_motor' | 'cooling_fan' | 'water_pump' | 'buzzer' | 'lcd_1602';
  tags: string[];
}): ProjectTemplate {
  const { id, name, description, sunlightPct, load, tags } = opts;
  const loadPosPin = load === 'lcd_1602' ? 'vcc' : 'pos';
  const loadNegPin = load === 'lcd_1602' ? 'gnd' : 'neg';
  const loadProps: Record<string, PropertyValue> =
    load === 'lcd_1602' ? { backlight: 'blue', presetMessage: 'SOLAR POWERED' } : {};

  return {
    id,
    name,
    description,
    tags,
    components: [
      { id: `${id}-sol`, type: 'solar_panel', label: '6V Solar Panel', position: { x: -3.2, y: 0, z: 0 }, rotationY: 0, properties: { sunlightPct } },
      { id: `${id}-load`, type: load, label: load.replace('_', ' ').toUpperCase(), position: { x: 2.8, y: 0, z: 0 }, rotationY: 0, properties: loadProps },
    ],
    wires: [
      { id: `${id}-w1`, from: { componentId: `${id}-sol`, pinId: 'pos' }, to: { componentId: `${id}-load`, pinId: loadPosPin }, color: '#EF4444' },
      { id: `${id}-w2`, from: { componentId: `${id}-load`, pinId: loadNegPin }, to: { componentId: `${id}-sol`, pinId: 'neg' }, color: '#1E293B' },
    ],
  };
}

function buildSensorAlertTemplate(opts: {
  id: string;
  name: string;
  description: string;
  sensor: 'sensor_ultrasonic' | 'sensor_temp_humidity' | 'sensor_soil_moisture' | 'sensor_pir';
  sensorProps: Record<string, number | boolean | string>;
  output: 'led' | 'buzzer' | 'servo_motor' | 'lcd_1602';
  outputProps?: Record<string, number | boolean | string>;
  tags: string[];
}): ProjectTemplate {
  const { id, name, description, sensor, sensorProps, output, outputProps = {}, tags } = opts;
  const components: ProjectTemplate['components'] = [
    { id: `${id}-ard`, type: 'arduino_uno', label: 'Arduino UNO', position: { x: -4.4, y: 0, z: 0 }, rotationY: 0, properties: { powered: true, d13High: true, d12High: false } },
    { id: `${id}-sen`, type: sensor, label: 'Sensor', position: { x: -0.2, y: 0, z: -1.6 }, rotationY: 0, properties: sensorProps },
  ];
  const wires: ProjectTemplate['wires'] = [
    { id: `${id}-w1`, from: { componentId: `${id}-ard`, pinId: '5v' }, to: { componentId: `${id}-sen`, pinId: 'vcc' }, color: '#EF4444' },
    { id: `${id}-w2`, from: { componentId: `${id}-ard`, pinId: 'gnd1' }, to: { componentId: `${id}-sen`, pinId: 'gnd' }, color: '#1E293B' },
  ];

  if (output === 'led') {
    components.push(
      { id: `${id}-res`, type: 'resistor', label: '220Ω Resistor', position: { x: 2.2, y: 0, z: 1.5 }, rotationY: 0, properties: { resistanceOhms: 220 } },
      { id: `${id}-out`, type: 'led', label: 'Alert LED', position: { x: 4.8, y: 0, z: 0.4 }, rotationY: 0, properties: { color: 'yellow', ...outputProps } },
    );
    wires.push(
      { id: `${id}-w3`, from: { componentId: `${id}-sen`, pinId: 'out' }, to: { componentId: `${id}-res`, pinId: 'a' }, color: '#10B981' },
      { id: `${id}-w4`, from: { componentId: `${id}-res`, pinId: 'b' }, to: { componentId: `${id}-out`, pinId: 'anode' }, color: '#F59E0B' },
      { id: `${id}-w5`, from: { componentId: `${id}-out`, pinId: 'cathode' }, to: { componentId: `${id}-ard`, pinId: 'gnd2' }, color: '#1E293B' },
    );
  } else if (output === 'buzzer') {
    components.push({ id: `${id}-out`, type: 'buzzer', label: 'Piezo Buzzer', position: { x: 3.4, y: 0, z: 0.2 }, rotationY: 0, properties: { soundEnabled: false, ...outputProps } });
    wires.push(
      { id: `${id}-w3`, from: { componentId: `${id}-sen`, pinId: 'out' }, to: { componentId: `${id}-out`, pinId: 'pos' }, color: '#F59E0B' },
      { id: `${id}-w4`, from: { componentId: `${id}-out`, pinId: 'neg' }, to: { componentId: `${id}-ard`, pinId: 'gnd2' }, color: '#1E293B' },
    );
  } else if (output === 'servo_motor') {
    components.push({ id: `${id}-out`, type: 'servo_motor', label: 'SG90 Servo', position: { x: 3.4, y: 0, z: 0.2 }, rotationY: 0, properties: { fallbackAngleDeg: 0, ...outputProps } });
    wires.push(
      { id: `${id}-w3`, from: { componentId: `${id}-ard`, pinId: '5v' }, to: { componentId: `${id}-out`, pinId: 'vcc' }, color: '#EF4444' },
      { id: `${id}-w4`, from: { componentId: `${id}-ard`, pinId: 'gnd2' }, to: { componentId: `${id}-out`, pinId: 'gnd' }, color: '#1E293B' },
      { id: `${id}-w5`, from: { componentId: `${id}-sen`, pinId: 'out' }, to: { componentId: `${id}-out`, pinId: 'sig' }, color: '#3B82F6' },
    );
  } else {
    components.push({ id: `${id}-out`, type: 'lcd_1602', label: '16×2 LCD', position: { x: 3.2, y: 0, z: 1.6 }, rotationY: 0, properties: { backlight: 'green', presetMessage: 'SYSTEM READY', ...outputProps } });
    wires.push(
      { id: `${id}-w3`, from: { componentId: `${id}-ard`, pinId: '5v' }, to: { componentId: `${id}-out`, pinId: 'vcc' }, color: '#EF4444' },
      { id: `${id}-w4`, from: { componentId: `${id}-ard`, pinId: 'gnd2' }, to: { componentId: `${id}-out`, pinId: 'gnd' }, color: '#1E293B' },
      { id: `${id}-w5`, from: { componentId: `${id}-sen`, pinId: 'out' }, to: { componentId: `${id}-out`, pinId: 'sig' }, color: '#38BDF8' },
    );
  }

  return { id, name, description, tags, components, wires };
}

function buildRobotDriveTemplate(opts: {
  id: string;
  name: string;
  description: string;
  d13High: boolean;
  d12High: boolean;
  tags: string[];
}): ProjectTemplate {
  const { id, name, description, d13High, d12High, tags } = opts;
  return {
    id,
    name,
    description,
    tags,
    components: [
      { id: `${id}-ard`, type: 'arduino_uno', label: 'Arduino UNO', position: { x: -3.6, y: 0, z: 0 }, rotationY: 0, properties: { powered: true, d13High, d12High } },
      { id: `${id}-car`, type: 'robot_chassis', label: '2WD Robot Car', position: { x: 2.6, y: 0, z: 0 }, rotationY: 0, properties: {} },
    ],
    wires: [
      { id: `${id}-w1`, from: { componentId: `${id}-ard`, pinId: '5v' }, to: { componentId: `${id}-car`, pinId: 'vcc' }, color: '#EF4444' },
      { id: `${id}-w2`, from: { componentId: `${id}-ard`, pinId: 'gnd1' }, to: { componentId: `${id}-car`, pinId: 'gnd' }, color: '#1E293B' },
      { id: `${id}-w3`, from: { componentId: `${id}-ard`, pinId: 'd13' }, to: { componentId: `${id}-car`, pinId: 'l_in' }, color: '#3B82F6' },
      { id: `${id}-w4`, from: { componentId: `${id}-ard`, pinId: 'd12' }, to: { componentId: `${id}-car`, pinId: 'r_in' }, color: '#10B981' },
    ],
  };
}

export const EXTRA_TEMPLATES: ProjectTemplate[] = [
  // 1-10: DC Basics & Ohm's Law LED Circuits
  buildBatteryLedTemplate({ id: 'tpl-bat-red-330', name: '9V Red LED (330Ω)', description: 'Balanced 9V red indicator LED delivering ~21 mA.', voltage: 9, ohms: 330, color: 'red', tags: ['DC Basics', 'LED'] }),
  buildBatteryLedTemplate({ id: 'tpl-bat-yellow-330', name: '9V Yellow LED (330Ω)', description: 'Classic amber-yellow LED circuit with 330 Ω limiting resistor.', voltage: 9, ohms: 330, color: 'yellow', tags: ['DC Basics', 'LED'] }),
  buildBatteryLedTemplate({ id: 'tpl-bat-blue-470', name: '9V Blue LED (470Ω)', description: 'High-efficiency blue LED regulated safely at 12 mA.', voltage: 9, ohms: 470, color: 'blue', tags: ['DC Basics', 'LED'] }),
  buildBatteryLedTemplate({ id: 'tpl-bat-white-470', name: '9V White LED (470Ω)', description: 'Cool white workbench lamp LED powered by 9V.', voltage: 9, ohms: 470, color: 'white', tags: ['DC Basics', 'LED'] }),
  buildBatteryLedTemplate({ id: 'tpl-bat-5v-red-220', name: '5V USB Red LED (220Ω)', description: 'USB-level 5V source with classic 220 Ω Arduino resistor.', voltage: 5, ohms: 220, color: 'red', tags: ['USB 5V', 'LED'] }),
  buildBatteryLedTemplate({ id: 'tpl-bat-12v-green-1k', name: '12V Green LED (1kΩ)', description: 'Automotive 12V DC supply safely limited with 1 kΩ.', voltage: 12, ohms: 1000, color: 'green', tags: ['12V', 'Ohm’s Law'] }),
  buildBatteryLedTemplate({ id: 'tpl-bat-sw-blue', name: 'Switched Blue Beacon', description: 'SPST slide switch toggling a 9V blue LED cleanly.', voltage: 9, ohms: 330, color: 'blue', withSwitch: true, tags: ['Switch', 'LED'] }),
  buildBatteryLedTemplate({ id: 'tpl-bat-sw-yellow', name: 'Switched Yellow Signal', description: 'Latching switch controlling an amber signal LED.', voltage: 9, ohms: 330, color: 'yellow', withSwitch: true, tags: ['Switch', 'LED'] }),
  buildBatteryLedTemplate({ id: 'tpl-bat-btn-red', name: 'Push-Button Red Flasher', description: 'Tactile momentary button gating a 9V red LED.', voltage: 9, ohms: 330, color: 'red', withButton: true, tags: ['Button', 'LED'] }),
  buildBatteryLedTemplate({ id: 'tpl-bat-btn-white', name: 'Momentary White Torch', description: 'Press-to-light white LED pocket flashlight circuit.', voltage: 9, ohms: 330, color: 'white', withButton: true, tags: ['Button', 'Torch'] }),

  // 11-22: Microcontroller Comparisons (Arduino, ESP32, Raspberry Pi)
  buildMcuLedTemplate({ id: 'tpl-ard-d13-red', name: 'Arduino D13 Red Blink', description: 'Classic Pin 13 onboard-style external Red LED.', mcu: 'arduino_uno', ohms: 220, color: 'red', tags: ['Arduino', 'LED'] }),
  buildMcuLedTemplate({ id: 'tpl-ard-d13-green', name: 'Arduino D13 Green Status', description: 'Regulated 5V GPIO indicator driving a Green LED.', mcu: 'arduino_uno', ohms: 220, color: 'green', tags: ['Arduino', 'LED'] }),
  buildMcuLedTemplate({ id: 'tpl-ard-d13-blue', name: 'Arduino D13 Blue Beacon', description: 'Crisp blue LED driven from Arduino digital output.', mcu: 'arduino_uno', ohms: 220, color: 'blue', tags: ['Arduino', 'LED'] }),
  buildMcuLedTemplate({ id: 'tpl-ard-d13-yellow', name: 'Arduino D13 Yellow Warn', description: 'Amber warning LED driven by Arduino UNO D13.', mcu: 'arduino_uno', ohms: 220, color: 'yellow', tags: ['Arduino', 'LED'] }),
  buildMcuLedTemplate({ id: 'tpl-esp32-blue', name: 'ESP32 IO2 Blue WiFi LED', description: '3.3V ESP32 DevKit v1 driving an external blue status LED.', mcu: 'esp32_devkit', ohms: 100, color: 'blue', tags: ['ESP32', 'IoT'] }),
  buildMcuLedTemplate({ id: 'tpl-esp32-red', name: 'ESP32 IO2 Red Indicator', description: '3.3V CMOS output wired cleanly through 220 Ω.', mcu: 'esp32_devkit', ohms: 220, color: 'red', tags: ['ESP32', 'IoT'] }),
  buildMcuLedTemplate({ id: 'tpl-esp32-green', name: 'ESP32 IO2 Green Heartbeat', description: 'Low-current IoT node heartbeat indicator.', mcu: 'esp32_devkit', ohms: 220, color: 'green', tags: ['ESP32', 'IoT'] }),
  buildMcuLedTemplate({ id: 'tpl-esp32-white', name: 'ESP32 IO2 White Node', description: 'Minimal 3.3V ESP32 indicator build.', mcu: 'esp32_devkit', ohms: 100, color: 'white', tags: ['ESP32', 'IoT'] }),
  buildMcuLedTemplate({ id: 'tpl-rpi-green', name: 'Raspberry Pi GPIO17 Green', description: 'Raspberry Pi 4B 3.3V header driving a Green LED.', mcu: 'raspberry_pi', ohms: 220, color: 'green', tags: ['Raspberry Pi', 'GPIO'] }),
  buildMcuLedTemplate({ id: 'tpl-rpi-red', name: 'Raspberry Pi GPIO17 Red', description: 'Classic Linux SBC GPIO test circuit.', mcu: 'raspberry_pi', ohms: 220, color: 'red', tags: ['Raspberry Pi', 'GPIO'] }),
  buildMcuLedTemplate({ id: 'tpl-rpi-yellow', name: 'Raspberry Pi GPIO17 Yellow', description: 'Amber GPIO alert indicator for Pi projects.', mcu: 'raspberry_pi', ohms: 220, color: 'yellow', tags: ['Raspberry Pi', 'GPIO'] }),
  buildMcuLedTemplate({ id: 'tpl-rpi-blue', name: 'Raspberry Pi GPIO17 Blue', description: 'Low-power 3.3V blue indicator on Pi 40-pin header.', mcu: 'raspberry_pi', ohms: 100, color: 'blue', tags: ['Raspberry Pi', 'GPIO'] }),

  // 23-28: Clean Solar Energy Labs
  buildSolarLoadTemplate({ id: 'tpl-solar-fan', name: 'Solar Cooling Fan', description: 'Direct 6V photovoltaic panel spinning a 7-blade cooling fan.', sunlightPct: 95, load: 'cooling_fan', tags: ['Solar', 'Fan'] }),
  buildSolarLoadTemplate({ id: 'tpl-solar-motor', name: 'Solar DC Gearmotor', description: 'Clean solar energy driving a rubber-wheeled DC motor.', sunlightPct: 90, load: 'dc_motor', tags: ['Solar', 'Motor'] }),
  buildSolarLoadTemplate({ id: 'tpl-solar-pump', name: 'Solar Water Pump', description: 'Off-grid mini greenhouse water pump driven by sunlight.', sunlightPct: 100, load: 'water_pump', tags: ['Solar', 'Pump'] }),
  buildSolarLoadTemplate({ id: 'tpl-solar-buzzer', name: 'Solar Daylight Alarm', description: 'Piezo buzzer powered directly by 6V PV panel.', sunlightPct: 85, load: 'buzzer', tags: ['Solar', 'Buzzer'] }),
  buildSolarLoadTemplate({ id: 'tpl-solar-lcd', name: 'Solar 16×2 LCD Monitor', description: 'Backlit HD44780 LCD running entirely off a solar array.', sunlightPct: 95, load: 'lcd_1602', tags: ['Solar', 'LCD'] }),
  buildSolarLoadTemplate({ id: 'tpl-solar-shade-fan', name: 'Cloudy Solar Fan Test', description: 'Low-irradiance (55%) solar panel test for brownout speed.', sunlightPct: 55, load: 'cooling_fan', tags: ['Solar', 'Physics'] }),

  // 29-42: Sensor Automation Builds
  buildSensorAlertTemplate({ id: 'tpl-us-led', name: 'Ultrasonic Proximity LED', description: 'Lights warning LED when an object is closer than 40 cm.', sensor: 'sensor_ultrasonic', sensorProps: { distanceCm: 20 }, output: 'led', outputProps: { color: 'red' }, tags: ['Ultrasonic', 'LED'] }),
  buildSensorAlertTemplate({ id: 'tpl-us-buzzer', name: 'Parking Reverse Buzzer', description: 'HC-SR04 triggers piezo buzzer when obstacle is close.', sensor: 'sensor_ultrasonic', sensorProps: { distanceCm: 15 }, output: 'buzzer', tags: ['Ultrasonic', 'Buzzer'] }),
  buildSensorAlertTemplate({ id: 'tpl-us-servo', name: 'Automatic Door (Servo)', description: 'Ultrasonic sensor swings SG90 servo gate open automatically.', sensor: 'sensor_ultrasonic', sensorProps: { distanceCm: 18 }, output: 'servo_motor', tags: ['Ultrasonic', 'Servo'] }),
  buildSensorAlertTemplate({ id: 'tpl-us-lcd', name: 'Ultrasonic LCD Readout', description: 'Displays live distance trigger voltage on 16×2 LCD.', sensor: 'sensor_ultrasonic', sensorProps: { distanceCm: 22 }, output: 'lcd_1602', outputProps: { backlight: 'blue', presetMessage: 'DOOR UNLOCKED' }, tags: ['Ultrasonic', 'LCD'] }),
  buildSensorAlertTemplate({ id: 'tpl-dht-led', name: 'Overheat Warning LED', description: 'DHT22 illuminates alert LED when temperature ≥ 30 °C.', sensor: 'sensor_temp_humidity', sensorProps: { tempC: 36, humidityPct: 60 }, output: 'led', outputProps: { color: 'yellow' }, tags: ['DHT22', 'Sensor'] }),
  buildSensorAlertTemplate({ id: 'tpl-dht-buzzer', name: 'Thermal Alarm Buzzer', description: 'Triggers piezo buzzer during high-temperature readings.', sensor: 'sensor_temp_humidity', sensorProps: { tempC: 42, humidityPct: 40 }, output: 'buzzer', tags: ['DHT22', 'Alarm'] }),
  buildSensorAlertTemplate({ id: 'tpl-dht-servo', name: 'Greenhouse Vent Servo', description: 'Proportional SG90 servo angle driven by ambient temperature.', sensor: 'sensor_temp_humidity', sensorProps: { tempC: 35, humidityPct: 65 }, output: 'servo_motor', tags: ['DHT22', 'Servo'] }),
  buildSensorAlertTemplate({ id: 'tpl-dht-lcd', name: 'LCD Weather Station', description: 'Backlit 16×2 LCD showing DHT22 climate output.', sensor: 'sensor_temp_humidity', sensorProps: { tempC: 28, humidityPct: 55 }, output: 'lcd_1602', outputProps: { backlight: 'green', presetMessage: 'GREENHOUSE OK' }, tags: ['DHT22', 'LCD'] }),
  buildSensorAlertTemplate({ id: 'tpl-soil-led', name: 'Dry Soil Indicator LED', description: 'Turns on warning LED whenever soil moisture < 40%.', sensor: 'sensor_soil_moisture', sensorProps: { moisturePct: 18 }, output: 'led', outputProps: { color: 'yellow' }, tags: ['Soil', 'Garden'] }),
  buildSensorAlertTemplate({ id: 'tpl-soil-buzzer', name: 'Water Me! Soil Alarm', description: 'Alerts you with piezo pulse when plant soil dries out.', sensor: 'sensor_soil_moisture', sensorProps: { moisturePct: 12 }, output: 'buzzer', tags: ['Soil', 'Alarm'] }),
  buildSensorAlertTemplate({ id: 'tpl-soil-servo', name: 'Auto-Valve Soil Servo', description: 'Opens irrigation valve servo whenever soil is dry.', sensor: 'sensor_soil_moisture', sensorProps: { moisturePct: 15 }, output: 'servo_motor', tags: ['Soil', 'Servo'] }),
  buildSensorAlertTemplate({ id: 'tpl-pir-led', name: 'PIR Night Light LED', description: 'Motion-activated yellow hallway light.', sensor: 'sensor_pir', sensorProps: { motionDetected: true }, output: 'led', outputProps: { color: 'white' }, tags: ['PIR', 'Smart Home'] }),
  buildSensorAlertTemplate({ id: 'tpl-pir-servo', name: 'PIR Auto-Latch Servo', description: 'Motion detector swings SG90 servo latch open.', sensor: 'sensor_pir', sensorProps: { motionDetected: true }, output: 'servo_motor', tags: ['PIR', 'Servo'] }),
  buildSensorAlertTemplate({ id: 'tpl-pir-lcd', name: 'PIR Security LCD Panel', description: 'Displays live motion trigger status on 16×2 LCD.', sensor: 'sensor_pir', sensorProps: { motionDetected: true }, output: 'lcd_1602', outputProps: { backlight: 'blue', presetMessage: 'SYSTEM READY' }, tags: ['PIR', 'LCD'] }),

  // 43-46: 2WD Robot Car Driving Patterns
  buildRobotDriveTemplate({ id: 'tpl-rob-forward', name: 'Robot Car: Drive Forward', description: 'Both L_IN (D13) and R_IN (D12) HIGH to roll straight ahead.', d13High: true, d12High: true, tags: ['Robotics', 'Forward'] }),
  buildRobotDriveTemplate({ id: 'tpl-rob-turn-right', name: 'Robot Car: Turn Right', description: 'Left wheel energized (D13 ON, D12 OFF) to pivot right.', d13High: true, d12High: false, tags: ['Robotics', 'Steering'] }),
  buildRobotDriveTemplate({ id: 'tpl-rob-turn-left', name: 'Robot Car: Turn Left', description: 'Right wheel energized (D13 OFF, D12 ON) to pivot left.', d13High: false, d12High: true, tags: ['Robotics', 'Steering'] }),
  buildRobotDriveTemplate({ id: 'tpl-rob-standby', name: 'Robot Car: Standby Mode', description: 'Powered L298N driver waiting for steering signals.', d13High: false, d12High: false, tags: ['Robotics', 'Standby'] }),

  // 47-52: Actuators, Capacitor, Potentiometer & RGB LED
  {
    id: 'tpl-dc-motor-9v',
    name: '9V DC Gearmotor Drive',
    description: 'High-torque brushed DC motor with treaded yellow wheel.',
    tags: ['Actuator', 'Motor'],
    components: [
      { id: 'dm-bat', type: 'battery_9v', label: '9V Battery', position: { x: -3.0, y: 0, z: 0 }, rotationY: 0, properties: { voltage: 9 } },
      { id: 'dm-sw', type: 'toggle_switch', label: 'Motor Switch', position: { x: 0, y: 0, z: -1.8 }, rotationY: 0, properties: { closed: true } },
      { id: 'dm-mot', type: 'dc_motor', label: 'DC Motor', position: { x: 3.0, y: 0, z: 0 }, rotationY: 0, properties: {} },
    ],
    wires: [
      { id: 'wdm-1', from: { componentId: 'dm-bat', pinId: 'pos' }, to: { componentId: 'dm-sw', pinId: 'a' }, color: '#EF4444' },
      { id: 'wdm-2', from: { componentId: 'dm-sw', pinId: 'b' }, to: { componentId: 'dm-mot', pinId: 'pos' }, color: '#F59E0B' },
      { id: 'wdm-3', from: { componentId: 'dm-mot', pinId: 'neg' }, to: { componentId: 'dm-bat', pinId: 'neg' }, color: '#1E293B' },
    ],
  },
  {
    id: 'tpl-pot-servo',
    name: 'Potentiometer Servo Knob',
    description: 'Rotate the 10kΩ knob to manually sweep the SG90 servo from 0° to 180°!',
    tags: ['Potentiometer', 'Servo'],
    components: [
      { id: 'ps-ard', type: 'arduino_uno', label: 'Arduino UNO', position: { x: -4.2, y: 0, z: 0 }, rotationY: 0, properties: { powered: true, d13High: true, d12High: false } },
      { id: 'ps-pot', type: 'potentiometer', label: '10kΩ Knob', position: { x: 0, y: 0, z: -1.4 }, rotationY: 0, properties: { wiperPct: 60, totalOhms: 10000 } },
      { id: 'ps-srv', type: 'servo_motor', label: 'SG90 Servo', position: { x: 3.5, y: 0, z: 0.4 }, rotationY: 0, properties: { fallbackAngleDeg: 90 } },
    ],
    wires: [
      { id: 'wps-1', from: { componentId: 'ps-ard', pinId: '5v' }, to: { componentId: 'ps-pot', pinId: 'vcc' }, color: '#EF4444' },
      { id: 'wps-2', from: { componentId: 'ps-ard', pinId: 'gnd1' }, to: { componentId: 'ps-pot', pinId: 'gnd' }, color: '#1E293B' },
      { id: 'wps-3', from: { componentId: 'ps-ard', pinId: '5v' }, to: { componentId: 'ps-srv', pinId: 'vcc' }, color: '#EF4444' },
      { id: 'wps-4', from: { componentId: 'ps-ard', pinId: 'gnd2' }, to: { componentId: 'ps-srv', pinId: 'gnd' }, color: '#1E293B' },
      { id: 'wps-5', from: { componentId: 'ps-pot', pinId: 'wiper' }, to: { componentId: 'ps-srv', pinId: 'sig' }, color: '#06B6D4' },
    ],
  },
  {
    id: 'tpl-pot-dimmer',
    name: 'Potentiometer LED Dimmer',
    description: 'Smoothly dial LED brightness with a 500 Ω variable resistor.',
    tags: ['Potentiometer', 'LED'],
    components: [
      { id: 'pd-bat', type: 'battery_9v', label: '9V Battery', position: { x: -4.0, y: 0, z: 0 }, rotationY: 0, properties: { voltage: 9 } },
      { id: 'pd-pot', type: 'potentiometer', label: 'Dimmer Knob', position: { x: -0.2, y: 0, z: -1.4 }, rotationY: 0, properties: { wiperPct: 50, totalOhms: 500 } },
      { id: 'pd-res', type: 'resistor', label: '220Ω Safety', position: { x: 2.2, y: 0, z: -1.4 }, rotationY: 0, properties: { resistanceOhms: 220 } },
      { id: 'pd-led', type: 'led', label: 'Cyan/Blue LED', position: { x: 4.5, y: 0, z: 0.4 }, rotationY: 0, properties: { color: 'blue' } },
    ],
    wires: [
      { id: 'wpd-1', from: { componentId: 'pd-bat', pinId: 'pos' }, to: { componentId: 'pd-pot', pinId: 'vcc' }, color: '#EF4444' },
      { id: 'wpd-2', from: { componentId: 'pd-pot', pinId: 'wiper' }, to: { componentId: 'pd-res', pinId: 'a' }, color: '#06B6D4' },
      { id: 'wpd-3', from: { componentId: 'pd-res', pinId: 'b' }, to: { componentId: 'pd-led', pinId: 'anode' }, color: '#10B981' },
      { id: 'wpd-4', from: { componentId: 'pd-led', pinId: 'cathode' }, to: { componentId: 'pd-bat', pinId: 'neg' }, color: '#1E293B' },
      { id: 'wpd-5', from: { componentId: 'pd-pot', pinId: 'gnd' }, to: { componentId: 'pd-bat', pinId: 'neg' }, color: '#1E293B' },
    ],
  },
  {
    id: 'tpl-cap-storage',
    name: '9V Capacitor Charge Lab',
    description: 'Measure steady-state energy stored (E = ½CV²) across a 470 µF electrolytic capacitor.',
    tags: ['Capacitor', 'Energy'],
    components: [
      { id: 'cs-bat', type: 'battery_9v', label: '9V Battery', position: { x: -3.2, y: 0, z: 0 }, rotationY: 0, properties: { voltage: 9 } },
      { id: 'cs-res', type: 'resistor', label: '1kΩ Charge', position: { x: 0, y: 0, z: -1.5 }, rotationY: 0, properties: { resistanceOhms: 1000 } },
      { id: 'cs-cap', type: 'capacitor', label: '470µF Cap', position: { x: 3.0, y: 0, z: 0 }, rotationY: 0, properties: { capacitanceUf: 470 } },
    ],
    wires: [
      { id: 'wcs-1', from: { componentId: 'cs-bat', pinId: 'pos' }, to: { componentId: 'cs-res', pinId: 'a' }, color: '#EF4444' },
      { id: 'wcs-2', from: { componentId: 'cs-res', pinId: 'b' }, to: { componentId: 'cs-cap', pinId: 'pos' }, color: '#3B82F6' },
      { id: 'wcs-3', from: { componentId: 'cs-cap', pinId: 'neg' }, to: { componentId: 'cs-bat', pinId: 'neg' }, color: '#1E293B' },
    ],
  },
  {
    id: 'tpl-rgb-purple',
    name: 'RGB Color Mixer (Magenta)',
    description: 'Blends Red + Blue emitters simultaneously inside a diffused 5mm RGB LED.',
    tags: ['RGB LED', 'Color'],
    components: [
      { id: 'rgb-ard', type: 'arduino_uno', label: 'Arduino UNO', position: { x: -4.0, y: 0, z: 0 }, rotationY: 0, properties: { powered: true, d13High: true, d12High: true } },
      { id: 'rgb-r1', type: 'resistor', label: '220Ω R', position: { x: -0.2, y: 0, z: -1.8 }, rotationY: 0, properties: { resistanceOhms: 220 } },
      { id: 'rgb-r2', type: 'resistor', label: '220Ω B', position: { x: -0.2, y: 0, z: 1.6 }, rotationY: 0, properties: { resistanceOhms: 220 } },
      { id: 'rgb-led', type: 'rgb_led', label: 'RGB LED', position: { x: 3.4, y: 0, z: 0 }, rotationY: 0, properties: {} },
    ],
    wires: [
      { id: 'wrgb-1', from: { componentId: 'rgb-ard', pinId: 'd13' }, to: { componentId: 'rgb-r1', pinId: 'a' }, color: '#EF4444' },
      { id: 'wrgb-2', from: { componentId: 'rgb-r1', pinId: 'b' }, to: { componentId: 'rgb-led', pinId: 'r' }, color: '#EF4444' },
      { id: 'wrgb-3', from: { componentId: 'rgb-ard', pinId: 'd12' }, to: { componentId: 'rgb-r2', pinId: 'a' }, color: '#3B82F6' },
      { id: 'wrgb-4', from: { componentId: 'rgb-r2', pinId: 'b' }, to: { componentId: 'rgb-led', pinId: 'b' }, color: '#3B82F6' },
      { id: 'wrgb-5', from: { componentId: 'rgb-led', pinId: 'cathode' }, to: { componentId: 'rgb-ard', pinId: 'gnd1' }, color: '#1E293B' },
    ],
  },
  {
    id: 'tpl-ldr-light-sensor',
    name: 'LDR Auto-Night Dimmer',
    description: 'Adjust Ambient Light to see how CdS resistance controls LED brightness in real time.',
    tags: ['LDR', 'Sensor'],
    components: [
      { id: 'ldr-bat', type: 'battery_9v', label: '9V Battery', position: { x: -4.0, y: 0, z: 0 }, rotationY: 0, properties: { voltage: 9 } },
      { id: 'ldr-sen', type: 'sensor_light', label: 'LDR Sensor', position: { x: -0.4, y: 0, z: -1.6 }, rotationY: 0, properties: { lightPct: 90 } },
      { id: 'ldr-led', type: 'led', label: 'Night LED', position: { x: 3.4, y: 0, z: 0 }, rotationY: 0, properties: { color: 'yellow' } },
    ],
    wires: [
      { id: 'wldr-1', from: { componentId: 'ldr-bat', pinId: 'pos' }, to: { componentId: 'ldr-sen', pinId: 'a' }, color: '#FACC15' },
      { id: 'wldr-2', from: { componentId: 'ldr-sen', pinId: 'b' }, to: { componentId: 'ldr-led', pinId: 'anode' }, color: '#F59E0B' },
      { id: 'wldr-3', from: { componentId: 'ldr-led', pinId: 'cathode' }, to: { componentId: 'ldr-bat', pinId: 'neg' }, color: '#1E293B' },
    ],
  },
];
