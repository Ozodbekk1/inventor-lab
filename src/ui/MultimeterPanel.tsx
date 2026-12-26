import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { pinKey } from '../core/circuit/types';
import { getComponentDefinition } from '../core/components/catalog';
import { useLabStore } from '../store/useLabStore';
import { THEME } from './theme';

export const MultimeterPanel: React.FC = () => {
  const open = useLabStore((s) => s.multimeterOpen);
  const probeA = useLabStore((s) => s.multimeterProbeA);
  const probeB = useLabStore((s) => s.multimeterProbeB);
  const components = useLabStore((s) => s.components);
  const isSimulating = useLabStore((s) => s.isSimulating);
  const sim = useLabStore((s) => s.simulationResult);
  const toggleMultimeter = useLabStore((s) => s.toggleMultimeter);
  const clearProbes = useLabStore((s) => s.clearMultimeterProbes);

  if (!open) return null;

  const formatProbe = (probe: typeof probeA) => {
    if (!probe) return 'Tap pin…';
    const comp = components.find((c) => c.id === probe.componentId);
    if (!comp) return probe.pinId;
    const pin = getComponentDefinition(comp.type).pins.find((p) => p.id === probe.pinId);
    return `${comp.label} · ${pin?.label ?? probe.pinId}`;
  };

  const vA = probeA && sim ? sim.pinVoltages[pinKey(probeA)] : undefined;
  const vB = probeB && sim ? sim.pinVoltages[pinKey(probeB)] : undefined;
  const vDiff =
    vA !== undefined && vB !== undefined ? vA - vB : vA !== undefined ? vA : undefined;

  const sameComp =
    probeA && probeB && probeA.componentId === probeB.componentId
      ? components.find((c) => c.id === probeA.componentId)
      : undefined;
  const compSim = sameComp && sim ? sim.components[sameComp.id] : undefined;
  const currentMa = compSim ? compSim.currentA * 1000 : undefined;

  let resistanceText = '--';
  if (probeA && probeB) {
    if (sameComp?.type === 'resistor') {
      const r = Number(sameComp.properties.resistanceOhms ?? 330);
      resistanceText = r >= 1000 ? `${(r / 1000).toFixed(2)} kΩ` : `${r.toFixed(0)} Ω`;
    } else if (sameComp?.type === 'sensor_light') {
      const pct = Number(sameComp.properties.lightPct ?? 80);
      const r = Math.round(50000 * Math.pow(500 / 50000, pct / 100));
      resistanceText = r >= 1000 ? `${(r / 1000).toFixed(1)} kΩ` : `${r} Ω`;
    } else if (sameComp?.type === 'push_button') {
      resistanceText = sameComp.properties.pressed === true ? '0.05 Ω' : 'OL';
    } else if (sameComp?.type === 'toggle_switch') {
      resistanceText = sameComp.properties.closed !== false ? '0.05 Ω' : 'OL';
    } else if (isSimulating && vDiff !== undefined && Math.abs(vDiff) < 0.01) {
      resistanceText = '0.0 Ω';
    } else if (compSim && compSim.currentA > 0.0005 && vDiff !== undefined) {
      const r = Math.abs(vDiff / compSim.currentA);
      resistanceText = r >= 1000 ? `${(r / 1000).toFixed(2)} kΩ` : `${r.toFixed(1)} Ω`;
    } else {
      resistanceText = 'OL';
    }
  }

  return (
    <View style={styles.panel}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Ionicons name="speedometer-outline" size={15} color="#FACC15" />
          <Text style={styles.title}>DMM Multimeter</Text>
        </View>
        <View style={styles.headerActions}>
          <Pressable onPress={clearProbes} style={styles.smallIconBtn}>
            <Ionicons name="refresh" size={13} color={THEME.textMuted} />
          </Pressable>
          <Pressable onPress={toggleMultimeter} style={styles.smallIconBtn}>
            <Ionicons name="close" size={14} color={THEME.textMuted} />
          </Pressable>
        </View>
      </View>

      <View style={styles.screen}>
        <Text style={styles.screenLabel}>
          {probeB ? 'DC VOLTAGE (A − B)' : probeA ? 'NODE POTENTIAL (A)' : 'SELECT 2 PINS'}
        </Text>
        <Text style={styles.screenValue}>
          {!isSimulating && probeA
            ? 'SIM OFF'
            : vDiff !== undefined
              ? `${vDiff.toFixed(2)} V`
              : '-- V'}
        </Text>
        <View style={styles.subRow}>
          <Text style={styles.subMetric}>
            I: {isSimulating && currentMa !== undefined ? `${currentMa.toFixed(1)} mA` : '--'}
          </Text>
          <Text style={styles.subMetric}>R: {resistanceText}</Text>
        </View>
      </View>

      <View style={styles.probes}>
        <View style={styles.probeRow}>
          <View style={[styles.probeDot, { backgroundColor: '#EF4444' }]} />
          <Text style={styles.probeText} numberOfLines={1}>
            A: {formatProbe(probeA)}
          </Text>
          {isSimulating && vA !== undefined && (
            <Text style={styles.probeVolt}>{vA.toFixed(2)}V</Text>
          )}
        </View>
        <View style={styles.probeRow}>
          <View style={[styles.probeDot, { backgroundColor: '#64748B' }]} />
          <Text style={styles.probeText} numberOfLines={1}>
            B: {formatProbe(probeB)}
          </Text>
          {isSimulating && vB !== undefined && (
            <Text style={styles.probeVolt}>{vB.toFixed(2)}V</Text>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  panel: {
    position: 'absolute',
    right: 12,
    bottom: 58,
    width: 248,
    backgroundColor: THEME.surfaceGlass,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(250, 204, 21, 0.45)',
    padding: 11,
    gap: 8,
    zIndex: 26,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 4,
  },
  title: {
    color: '#FDE047',
    fontSize: 12,
    fontWeight: '800',
  },
  smallIconBtn: {
    width: 24,
    height: 24,
    borderRadius: 7,
    backgroundColor: THEME.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  screen: {
    backgroundColor: '#050B14',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(6, 182, 212, 0.35)',
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 3,
  },
  screenLabel: {
    color: THEME.textDim,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  screenValue: {
    color: '#22D3EE',
    fontSize: 22,
    fontWeight: '900',
    fontFamily: THEME.monoFont,
  },
  subRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  subMetric: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
    fontFamily: THEME.monoFont,
  },
  probes: {
    gap: 4,
  },
  probeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  probeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  probeText: {
    color: THEME.textMuted,
    fontSize: 10.5,
    fontWeight: '700',
    flex: 1,
  },
  probeVolt: {
    color: THEME.primary,
    fontSize: 10.5,
    fontWeight: '800',
    fontFamily: THEME.monoFont,
  },
});
