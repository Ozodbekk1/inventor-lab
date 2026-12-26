import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getComponentDefinition } from '../core/components/catalog';
import { pinKey } from '../core/circuit/types';
import { useLabStore } from '../store/useLabStore';
import { THEME } from './theme';

export const PropertiesSheet: React.FC = () => {
  const components = useLabStore((s) => s.components);
  const wires = useLabStore((s) => s.wires);
  const selectedComponentId = useLabStore((s) => s.selectedComponentId);
  const selectedWireId = useLabStore((s) => s.selectedWireId);
  const inspectorOpen = useLabStore((s) => s.inspectorOpen);
  const pendingWireStart = useLabStore((s) => s.pendingWireStart);
  const isSimulating = useLabStore((s) => s.isSimulating);
  const simulationResult = useLabStore((s) => s.simulationResult);

  const updateComponentProperty = useLabStore((s) => s.updateComponentProperty);
  const nudgeComponent = useLabStore((s) => s.nudgeComponent);
  const rotateSelectedComponent = useLabStore((s) => s.rotateSelectedComponent);
  const deleteSelected = useLabStore((s) => s.deleteSelected);
  const closeInspector = useLabStore((s) => s.closeInspector);
  const handlePinPress = useLabStore((s) => s.handlePinPress);

  if (!inspectorOpen) return null;

  const selectedWire = selectedWireId
    ? wires.find((w) => w.id === selectedWireId)
    : undefined;

  if (selectedWire) {
    const fromComp = components.find((c) => c.id === selectedWire.from.componentId);
    const toComp = components.find((c) => c.id === selectedWire.to.componentId);
    const voltage = simulationResult?.pinVoltages[pinKey(selectedWire.from)];

    return (
      <View style={styles.sheet}>
        <View style={styles.header}>
          <View style={styles.headerTitleRow}>
            <View style={[styles.accentDot, { backgroundColor: selectedWire.color }]} />
            <Text style={styles.title}>DuPont Jumper Wire</Text>
          </View>
          <Pressable onPress={closeInspector} style={styles.closeBtn}>
            <Ionicons name="close" size={15} color={THEME.textMuted} />
          </Pressable>
        </View>
        <Text style={styles.subText}>
          {fromComp?.label ?? 'Part'} ({selectedWire.from.pinId}) ↔{' '}
          {toComp?.label ?? 'Part'} ({selectedWire.to.pinId})
        </Text>
        {isSimulating && voltage !== undefined && (
          <View style={[styles.telemetryBox, { marginBottom: 10 }]}>
            <Text style={styles.telemetryLabel}>NET POTENTIAL</Text>
            <Text style={styles.telemetryValue}>{voltage.toFixed(2)} V</Text>
          </View>
        )}
        <Pressable onPress={deleteSelected} style={styles.deleteBtn}>
          <Ionicons name="trash-outline" size={14} color="#FCA5A5" />
          <Text style={styles.deleteBtnText}>Remove Wire</Text>
        </Pressable>
      </View>
    );
  }

  const component = selectedComponentId
    ? components.find((c) => c.id === selectedComponentId)
    : undefined;

  if (!component) return null;

  const def = getComponentDefinition(component.type);
  const simState = simulationResult?.components[component.id];

  return (
    <View style={styles.sheet}>
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <View style={[styles.accentDot, { backgroundColor: def.accentColor }]} />
          <View style={{ flex: 1 }}>
            <Text style={styles.title} numberOfLines={1}>
              {component.label}
            </Text>
            <Text style={styles.partSubtitle}>{def.name}</Text>
          </View>
        </View>
        <Pressable onPress={closeInspector} style={styles.closeBtn}>
          <Ionicons name="close" size={15} color={THEME.textMuted} />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Bench Digital Multimeter Telemetry */}
        {isSimulating && simState && (
          <View style={styles.telemetryGrid}>
            <View style={styles.telemetryBox}>
              <Text style={styles.telemetryLabel}>VOLTAGE</Text>
              <Text style={styles.telemetryValue}>{simState.voltageDropV.toFixed(2)}V</Text>
            </View>
            <View style={styles.telemetryBox}>
              <Text style={styles.telemetryLabel}>CURRENT</Text>
              <Text style={styles.telemetryValue}>
                {(simState.currentA * 1000).toFixed(1)}mA
              </Text>
            </View>
            <View style={styles.telemetryBox}>
              <Text style={styles.telemetryLabel}>POWER</Text>
              <Text style={styles.telemetryValue}>
                {(simState.powerW * 1000).toFixed(0)}mW
              </Text>
            </View>
          </View>
        )}

        {isSimulating && simState?.led && (
          <View
            style={[
              styles.statusBanner,
              simState.led.status === 'lit'
                ? styles.bannerGood
                : simState.led.status === 'burned_out'
                  ? styles.bannerError
                  : styles.bannerWarn,
            ]}
          >
            <Ionicons
              name={
                simState.led.status === 'lit'
                  ? 'sunny'
                  : simState.led.status === 'burned_out'
                    ? 'flame'
                    : 'alert-circle'
              }
              size={14}
              color={THEME.text}
            />
            <Text style={styles.statusBannerText}>
              {simState.led.status.replace('_', ' ').toUpperCase()} ·{' '}
              {simState.led.currentMa.toFixed(1)} mA (Vf {simState.led.forwardVoltageV}V)
            </Text>
          </View>
        )}

        {isSimulating && simState?.rgbLed && (
          <View style={[styles.statusBanner, simState.rgbLed.lit ? styles.bannerGood : styles.bannerWarn]}>
            <View style={[styles.accentDot, { backgroundColor: simState.rgbLed.hexColor }]} />
            <Text style={styles.statusBannerText}>
              RGB {simState.rgbLed.lit ? simState.rgbLed.hexColor.toUpperCase() : 'OFF'} · R:{simState.rgbLed.rMa} G:{simState.rgbLed.gMa} B:{simState.rgbLed.bMa} mA
            </Text>
          </View>
        )}

        {isSimulating && simState?.capacitor && (
          <View style={[styles.statusBanner, styles.bannerGood]}>
            <Ionicons name="battery-charging" size={14} color={THEME.primary} />
            <Text style={styles.statusBannerText}>
              Charged: {simState.capacitor.voltageV.toFixed(2)}V · Stored: {simState.capacitor.storedEnergyUj} µJ
            </Text>
          </View>
        )}

        {isSimulating && simState?.relay && (
          <View style={[styles.statusBanner, simState.relay.energized ? styles.bannerGood : styles.bannerWarn]}>
            <Ionicons name="git-branch" size={14} color={THEME.text} />
            <Text style={styles.statusBannerText}>
              Relay: {simState.relay.energized ? 'ENERGIZED (COM→NO)' : 'IDLE (COM→NC)'} · Coil {simState.relay.coilCurrentMa} mA
            </Text>
          </View>
        )}

        {isSimulating && simState?.sensor && (
          <View style={[styles.statusBanner, simState.sensor.triggered ? styles.bannerGood : styles.bannerWarn]}>
            <Ionicons name="radio" size={14} color={THEME.text} />
            <Text style={styles.statusBannerText}>
              {simState.sensor.readingText} · OUT {simState.sensor.outputVoltageV}V
            </Text>
          </View>
        )}

        {isSimulating && simState?.motor && (
          <View style={[styles.statusBanner, simState.motor.running ? styles.bannerGood : styles.bannerWarn]}>
            <Ionicons name="cog" size={14} color={THEME.text} />
            <Text style={styles.statusBannerText}>
              {simState.motor.running
                ? simState.motor.flowLpm !== undefined
                  ? `PUMPING · ${simState.motor.flowLpm} L/min`
                  : `SPINNING · ${simState.motor.rpm} RPM (${simState.motor.direction >= 0 ? 'FWD' : 'REV'})`
                : 'STOPPED (needs ≥ 2V)'}
            </Text>
          </View>
        )}

        {isSimulating && simState?.servo && (
          <View style={[styles.statusBanner, simState.servo.powered ? styles.bannerGood : styles.bannerWarn]}>
            <Ionicons name="compass" size={14} color={THEME.text} />
            <Text style={styles.statusBannerText}>
              {simState.servo.powered
                ? `SERVO ANGLE: ${simState.servo.angleDeg}° (SIG ${simState.servo.signalVoltageV}V)`
                : 'SERVO UNPOWERED (wire VCC & GND)'}
            </Text>
          </View>
        )}

        {isSimulating && simState?.buzzer && (
          <View style={[styles.statusBanner, simState.buzzer.sounding ? styles.bannerGood : styles.bannerWarn]}>
            <Ionicons name="volume-high" size={14} color={THEME.text} />
            <Text style={styles.statusBannerText}>
              {simState.buzzer.sounding ? `BEEPING · ${simState.buzzer.frequencyHz} Hz` : 'SILENT'}
            </Text>
          </View>
        )}

        {isSimulating && simState?.lcd && (
          <View style={[styles.statusBanner, simState.lcd.powered ? styles.bannerGood : styles.bannerWarn]}>
            <Ionicons name="tv" size={14} color={THEME.text} />
            <Text style={styles.statusBannerText}>
              {simState.lcd.powered ? `LCD ON: "${simState.lcd.line1}"` : 'LCD OFF (needs 5V on VCC)'}
            </Text>
          </View>
        )}

        {isSimulating && simState?.robot && (
          <View style={[styles.statusBanner, simState.robot.motion !== 'STOPPED' ? styles.bannerGood : styles.bannerWarn]}>
            <Ionicons name="car-sport" size={14} color={THEME.text} />
            <Text style={styles.statusBannerText}>
              ROBOT: {simState.robot.motion} · L:{simState.robot.leftRpm} R:{simState.robot.rightRpm} RPM
            </Text>
          </View>
        )}

        {/* Component configurable properties */}
        {def.properties.map((prop) => {
          const currentVal = component.properties[prop.key] ?? prop.defaultValue;

          if (prop.control === 'boolean') {
            const on = currentVal === true;
            return (
              <View key={prop.key} style={styles.propRow}>
                <Text style={styles.propLabel}>{prop.label}</Text>
                <Pressable
                  onPress={() => updateComponentProperty(component.id, prop.key, !on)}
                  style={[styles.toggleBtn, on && styles.toggleBtnOn]}
                >
                  <Text style={[styles.toggleText, on && styles.toggleTextOn]}>
                    {on ? 'ON' : 'OFF'}
                  </Text>
                </Pressable>
              </View>
            );
          }

          if (prop.control === 'number') {
            const num = Number(currentVal);
            const min = prop.min ?? 0;
            const max = prop.max ?? 100;
            const step = prop.step ?? 5;
            const pct = Math.max(0, Math.min(100, ((num - min) / Math.max(1, max - min)) * 100));
            const setClamped = (next: number) =>
              updateComponentProperty(
                component.id,
                prop.key,
                Math.max(min, Math.min(max, Math.round(next))),
              );

            return (
              <View key={prop.key} style={styles.propBlock}>
                <View style={styles.propRow}>
                  <Text style={styles.propLabel}>{prop.label}</Text>
                  <Text style={styles.numValue}>
                    {num}
                    {prop.unit ?? ''}
                  </Text>
                </View>
                <View style={styles.stepperTrack}>
                  <View style={[styles.stepperFill, { width: `${pct}%` }]} />
                </View>
                <View style={styles.actionRow}>
                  <Pressable onPress={() => setClamped(min)} style={styles.smallBtn}>
                    <Text style={styles.smallBtnText}>Min</Text>
                  </Pressable>
                  <Pressable onPress={() => setClamped(num - step)} style={styles.smallBtn}>
                    <Ionicons name="remove" size={15} color={THEME.text} />
                  </Pressable>
                  <Pressable onPress={() => setClamped(num + step)} style={styles.smallBtn}>
                    <Ionicons name="add" size={15} color={THEME.text} />
                  </Pressable>
                  <Pressable onPress={() => setClamped(max)} style={styles.smallBtn}>
                    <Text style={styles.smallBtnText}>Max</Text>
                  </Pressable>
                </View>
              </View>
            );
          }

          if (prop.control === 'select' && prop.options) {
            return (
              <View key={prop.key} style={styles.propBlock}>
                <Text style={styles.propLabel}>{prop.label}</Text>
                <View style={styles.optionWrap}>
                  {prop.options.map((opt) => {
                    const active = currentVal === opt.value;
                    return (
                      <Pressable
                        key={String(opt.value)}
                        onPress={() =>
                          updateComponentProperty(component.id, prop.key, opt.value)
                        }
                        style={[styles.optChip, active && styles.optChipActive]}
                      >
                        <Text
                          style={[
                            styles.optChipText,
                            active && styles.optChipTextActive,
                          ]}
                        >
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            );
          }

          return null;
        })}

        {/* Interactive Pin Wiring Chips */}
        <View style={styles.propBlock}>
          <Text style={styles.propLabel}>Quick Pin Wiring (tap to connect)</Text>
          <View style={styles.optionWrap}>
            {def.pins.slice(0, 12).map((pin) => {
              const isStart =
                pendingWireStart?.componentId === component.id &&
                pendingWireStart?.pinId === pin.id;
              const pVolt = isSimulating
                ? simulationResult?.pinVoltages[
                    pinKey({ componentId: component.id, pinId: pin.id })
                  ]
                : undefined;

              return (
                <Pressable
                  key={pin.id}
                  onPress={() =>
                    handlePinPress({ componentId: component.id, pinId: pin.id })
                  }
                  style={[styles.pinChip, isStart && styles.pinChipPending]}
                >
                  <Text style={[styles.pinChipText, isStart && styles.pinChipTextDark]}>
                    {pin.label}
                    {pVolt !== undefined ? ` · ${pVolt.toFixed(1)}V` : ''}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Precision placement & transform controls */}
        <View style={styles.propBlock}>
          <Text style={styles.propLabel}>
            Placement ({component.position.x.toFixed(1)}, {component.position.z.toFixed(1)}) ·{' '}
            {component.rotationY}°
          </Text>
          <View style={styles.actionRow}>
            <Pressable
              onPress={() => nudgeComponent(component.id, -0.5, 0)}
              style={styles.smallBtn}
            >
              <Ionicons name="arrow-back" size={14} color={THEME.text} />
            </Pressable>
            <Pressable
              onPress={() => nudgeComponent(component.id, 0, -0.5)}
              style={styles.smallBtn}
            >
              <Ionicons name="arrow-up" size={14} color={THEME.text} />
            </Pressable>
            <Pressable
              onPress={() => nudgeComponent(component.id, 0, 0.5)}
              style={styles.smallBtn}
            >
              <Ionicons name="arrow-down" size={14} color={THEME.text} />
            </Pressable>
            <Pressable
              onPress={() => nudgeComponent(component.id, 0.5, 0)}
              style={styles.smallBtn}
            >
              <Ionicons name="arrow-forward" size={14} color={THEME.text} />
            </Pressable>
            <Pressable onPress={rotateSelectedComponent} style={styles.smallBtnWide}>
              <Ionicons name="refresh-outline" size={14} color={THEME.primary} />
              <Text style={styles.smallBtnText}>90°</Text>
            </Pressable>
          </View>
        </View>

        <Text style={styles.modelNote}>{def.simulationModelNote}</Text>

        <Pressable onPress={deleteSelected} style={styles.deleteBtn}>
          <Ionicons name="trash-outline" size={14} color="#FCA5A5" />
          <Text style={styles.deleteBtnText}>Delete Component</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    right: 12,
    top: 12,
    width: 278,
    maxHeight: '72%',
    backgroundColor: THEME.surfaceGlass,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: THEME.borderStrong,
    padding: 13,
    zIndex: 22,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  accentDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  title: {
    color: THEME.text,
    fontSize: 14,
    fontWeight: '800',
  },
  partSubtitle: {
    color: THEME.textDim,
    fontSize: 10,
    fontWeight: '600',
  },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 9,
    backgroundColor: THEME.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    maxHeight: 380,
  },
  scrollContent: {
    gap: 11,
    paddingBottom: 6,
  },
  subText: {
    color: THEME.textMuted,
    fontSize: 12,
    marginBottom: 10,
  },
  telemetryGrid: {
    flexDirection: 'row',
    gap: 6,
  },
  telemetryBox: {
    flex: 1,
    backgroundColor: '#060B14',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(6, 182, 212, 0.25)',
    padding: 7,
  },
  telemetryLabel: {
    color: THEME.textDim,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  telemetryValue: {
    color: '#22D3EE',
    fontSize: 13,
    fontWeight: '800',
    fontFamily: THEME.monoFont,
    marginTop: 2,
  },
  statusBanner: {
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 7,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bannerGood: {
    backgroundColor: THEME.successSoft,
    borderWidth: 1,
    borderColor: THEME.success,
  },
  bannerWarn: {
    backgroundColor: THEME.warningSoft,
    borderWidth: 1,
    borderColor: THEME.warning,
  },
  bannerError: {
    backgroundColor: THEME.dangerSoft,
    borderWidth: 1,
    borderColor: THEME.danger,
  },
  statusBannerText: {
    color: THEME.text,
    fontSize: 11,
    fontWeight: '700',
    flex: 1,
  },
  propRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  propBlock: {
    gap: 6,
  },
  propLabel: {
    color: THEME.textMuted,
    fontSize: 11,
    fontWeight: '700',
  },
  numValue: {
    color: THEME.primary,
    fontSize: 12,
    fontWeight: '900',
    fontFamily: THEME.monoFont,
  },
  stepperTrack: {
    height: 6,
    borderRadius: 999,
    backgroundColor: THEME.surface,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: THEME.border,
  },
  stepperFill: {
    height: '100%',
    backgroundColor: THEME.primary,
    borderRadius: 999,
  },
  toggleBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 9,
    backgroundColor: THEME.surfaceElevated,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  toggleBtnOn: {
    backgroundColor: THEME.success,
    borderColor: THEME.success,
  },
  toggleText: {
    color: THEME.textMuted,
    fontSize: 12,
    fontWeight: '800',
  },
  toggleTextOn: {
    color: '#052E16',
  },
  optionWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  optChip: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 9,
    backgroundColor: THEME.surface,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  optChipActive: {
    backgroundColor: THEME.primary,
    borderColor: THEME.primary,
  },
  optChipText: {
    color: THEME.textMuted,
    fontSize: 11,
    fontWeight: '700',
  },
  optChipTextActive: {
    color: '#080D18',
  },
  pinChip: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 9,
    backgroundColor: THEME.surfaceElevated,
    borderWidth: 1,
    borderColor: 'rgba(6, 182, 212, 0.3)',
  },
  pinChipPending: {
    backgroundColor: THEME.warning,
    borderColor: THEME.warning,
  },
  pinChipText: {
    color: THEME.text,
    fontSize: 11,
    fontWeight: '700',
    fontFamily: THEME.monoFont,
  },
  pinChipTextDark: {
    color: '#080D18',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 5,
  },
  smallBtn: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: THEME.surfaceElevated,
    borderWidth: 1,
    borderColor: THEME.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallBtnWide: {
    flex: 1,
    height: 34,
    borderRadius: 9,
    backgroundColor: THEME.surfaceElevated,
    borderWidth: 1,
    borderColor: THEME.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  smallBtnText: {
    color: THEME.text,
    fontSize: 12,
    fontWeight: '700',
  },
  modelNote: {
    color: THEME.textDim,
    fontSize: 10,
    lineHeight: 14,
  },
  deleteBtn: {
    marginTop: 4,
    height: 38,
    borderRadius: 10,
    backgroundColor: THEME.dangerSoft,
    borderWidth: 1,
    borderColor: THEME.danger,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  deleteBtnText: {
    color: '#FCA5A5',
    fontSize: 12,
    fontWeight: '800',
  },
});
