import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLabStore } from '../store/useLabStore';
import { THEME } from './theme';

export const DiagnosticsBar: React.FC = () => {
  const isSimulating = useLabStore((s) => s.isSimulating);
  const sim = useLabStore((s) => s.simulationResult);
  const toast = useLabStore((s) => s.toastMessage);
  const pendingWireStart = useLabStore((s) => s.pendingWireStart);
  const cancelPendingWire = useLabStore((s) => s.cancelPendingWire);

  const [showDetails, setShowDetails] = useState(false);

  const errors = sim?.diagnostics.filter((d) => d.severity === 'error') ?? [];
  const warnings = sim?.diagnostics.filter((d) => d.severity === 'warning') ?? [];
  const infos = sim?.diagnostics.filter((d) => d.severity === 'info') ?? [];

  const litLeds = sim
    ? Object.values(sim.components).filter(
        (c) =>
          (c.led && (c.led.status === 'lit' || c.led.status === 'dim')) ||
          c.rgbLed?.lit,
      )
    : [];
  const activeActuators = sim
    ? Object.values(sim.components).filter(
        (c) =>
          c.motor?.running ||
          c.servo?.powered ||
          c.buzzer?.sounding ||
          c.lcd?.powered ||
          (c.robot && c.robot.motion !== 'STOPPED'),
      )
    : [];

  let pillBg: string = THEME.surfaceGlass;
  let pillBorder: string = THEME.border;
  let dotColor: string = THEME.primary;
  let statusText = toast?.text ?? 'Bench Ready · Tap Parts or Wire to build';

  if (pendingWireStart) {
    pillBorder = THEME.warning;
    dotColor = THEME.warning;
    statusText = 'Wiring active — tap destination pin (tap here to cancel)';
  } else if (isSimulating && sim) {
    if (errors.length > 0) {
      pillBg = 'rgba(127, 29, 29, 0.92)';
      pillBorder = THEME.danger;
      dotColor = '#FCA5A5';
      statusText = errors[0]!.message;
    } else if (warnings.length > 0) {
      pillBg = 'rgba(120, 53, 15, 0.92)';
      pillBorder = THEME.warning;
      dotColor = '#FDE68A';
      statusText = warnings[0]!.message;
    } else if (litLeds.length > 0 || activeActuators.length > 0) {
      const parts: string[] = [];
      if (litLeds.length > 0) {
        const peakMa = Math.max(
          ...litLeds.map((l) => l.led?.currentMa ?? (l.currentA * 1000)),
        );
        parts.push(`${litLeds.length} LED (${peakMa.toFixed(1)} mA)`);
      }
      if (activeActuators.length > 0) {
        parts.push(`${activeActuators.length} Active Device${activeActuators.length > 1 ? 's' : ''}`);
      }
      pillBg = 'rgba(6, 78, 59, 0.92)';
      pillBorder = THEME.success;
      dotColor = '#34D399';
      statusText = `DC LIVE · ${parts.join(' · ')}`;
    } else if (infos.length > 0) {
      pillBorder = THEME.primary;
      dotColor = THEME.primary;
      statusText = infos[0]!.message;
    } else {
      pillBorder = THEME.success;
      dotColor = THEME.success;
      statusText = `DC LIVE · Converged (${sim.iterations} iter)`;
    }
  }

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      {showDetails && isSimulating && sim && (
        <View style={styles.detailsCard}>
          <View style={styles.detailsHeader}>
            <Ionicons name="pulse-outline" size={14} color={THEME.primary} />
            <Text style={styles.detailsTitle}>
              {sim.capabilities.solverId} ({sim.capabilities.fidelity})
            </Text>
          </View>
          {sim.diagnostics.length === 0 ? (
            <Text style={styles.detailsGood}>All electrical checks passed.</Text>
          ) : (
            sim.diagnostics.map((d) => (
              <Text key={d.id} style={styles.detailsItem}>
                • [{d.severity.toUpperCase()}] {d.message}
              </Text>
            ))
          )}
          <Text style={styles.detailsNote}>
            Model scope: {sim.capabilities.approximations[0]}
          </Text>
        </View>
      )}

      <Pressable
        onPress={() => {
          if (pendingWireStart) {
            cancelPendingWire();
          } else if (isSimulating) {
            setShowDetails((v) => !v);
          }
        }}
        style={[styles.pill, { backgroundColor: pillBg, borderColor: pillBorder }]}
      >
        <View style={[styles.liveDot, { backgroundColor: dotColor }]} />
        <Text
          style={[styles.pillText, isSimulating && styles.monoText]}
          numberOfLines={2}
        >
          {statusText}
        </Text>
        {isSimulating && (
          <Ionicons
            name={showDetails ? 'chevron-down' : 'chevron-up'}
            size={14}
            color={THEME.textMuted}
          />
        )}
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 12,
    bottom: 12,
    maxWidth: '52%',
    zIndex: 24,
    gap: 6,
  },
  pill: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  pillText: {
    color: THEME.text,
    fontSize: 12,
    fontWeight: '700',
    flexShrink: 1,
  },
  monoText: {
    fontFamily: THEME.monoFont,
    fontSize: 11.5,
  },
  detailsCard: {
    backgroundColor: THEME.surfaceGlass,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: THEME.borderStrong,
    padding: 12,
    gap: 6,
  },
  detailsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailsTitle: {
    color: THEME.primary,
    fontSize: 11,
    fontWeight: '800',
    fontFamily: THEME.monoFont,
  },
  detailsGood: {
    color: THEME.success,
    fontSize: 11,
    fontWeight: '700',
  },
  detailsItem: {
    color: THEME.text,
    fontSize: 11,
    lineHeight: 15,
  },
  detailsNote: {
    color: THEME.textDim,
    fontSize: 10,
    lineHeight: 14,
  },
});
