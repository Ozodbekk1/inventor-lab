import React from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLabStore } from '../store/useLabStore';
import { THEME } from './theme';

interface TopBarProps {
  onBack: () => void;
  onSave: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onBack, onSave }) => {
  const { height } = useWindowDimensions();
  const isCompact = height < 520;
  const projectName = useLabStore((s) => s.projectName);
  const mode = useLabStore((s) => s.mode);
  const isSimulating = useLabStore((s) => s.isSimulating);
  const canUndo = useLabStore((s) => s.past.length > 0);
  const canRedo = useLabStore((s) => s.future.length > 0);
  const undo = useLabStore((s) => s.undo);
  const redo = useLabStore((s) => s.redo);
  const toggleSimulation = useLabStore((s) => s.toggleSimulation);

  const modeBadgeColor =
    mode === 'learn'
      ? THEME.primary
      : mode === 'challenge'
        ? THEME.warning
        : THEME.purple;

  return (
    <View style={[styles.bar, isCompact && styles.barCompact]}>
      <View style={styles.left}>
        <Pressable
          accessibilityLabel="Back to Hub"
          onPress={onBack}
          style={styles.iconBtn}
        >
          <Ionicons name="chevron-back" size={19} color={THEME.text} />
        </Pressable>

        <View style={styles.titleBlock}>
          <View style={styles.titleRow}>
            <View style={[styles.modePill, { backgroundColor: modeBadgeColor }]}>
              <Text style={styles.modePillText}>{mode.toUpperCase()}</Text>
            </View>
            <Text style={styles.title} numberOfLines={1}>
              {projectName}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.right}>
        <View style={styles.historyGroup}>
          <Pressable
            accessibilityLabel="Undo"
            disabled={!canUndo}
            onPress={undo}
            style={[styles.groupIconBtn, !canUndo && styles.disabledBtn]}
          >
            <Ionicons name="arrow-undo-outline" size={17} color={THEME.text} />
          </Pressable>
          <View style={styles.groupDivider} />
          <Pressable
            accessibilityLabel="Redo"
            disabled={!canRedo}
            onPress={redo}
            style={[styles.groupIconBtn, !canRedo && styles.disabledBtn]}
          >
            <Ionicons name="arrow-redo-outline" size={17} color={THEME.text} />
          </Pressable>
        </View>

        <Pressable
          accessibilityLabel="Save Project"
          onPress={onSave}
          style={styles.saveBtn}
        >
          <Ionicons name="save-outline" size={15} color={THEME.text} />
          <Text style={styles.saveBtnText}>Save</Text>
        </Pressable>

        <Pressable
          accessibilityLabel={isSimulating ? 'Stop Simulation' : 'Start Simulation'}
          onPress={toggleSimulation}
          style={[
            styles.simBtn,
            isSimulating ? styles.simBtnActive : styles.simBtnIdle,
          ]}
        >
          <View
            style={[
              styles.powerLed,
              { backgroundColor: isSimulating ? '#FEF2F2' : '#052E16' },
            ]}
          />
          <Ionicons
            name={isSimulating ? 'stop' : 'play'}
            size={14}
            color={isSimulating ? '#FFF' : '#052E16'}
          />
          <Text
            style={[
              styles.simBtnText,
              isSimulating && styles.simBtnTextActive,
            ]}
          >
            {isSimulating ? 'Stop Power' : 'Simulate'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    height: 60,
    backgroundColor: THEME.surfaceGlass,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    zIndex: 30,
  },
  barCompact: {
    height: 46,
    paddingHorizontal: 10,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  titleBlock: {
    flex: 1,
    minWidth: 0,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modePill: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  modePillText: {
    color: '#080D18',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  title: {
    color: THEME.text,
    fontSize: 15,
    fontWeight: '800',
    flexShrink: 1,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: THEME.surfaceElevated,
    borderWidth: 1,
    borderColor: THEME.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.surfaceElevated,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: THEME.border,
    overflow: 'hidden',
  },
  groupIconBtn: {
    width: 36,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupDivider: {
    width: 1,
    height: 20,
    backgroundColor: THEME.border,
  },
  disabledBtn: {
    opacity: 0.3,
  },
  saveBtn: {
    height: 38,
    paddingHorizontal: 12,
    borderRadius: 11,
    backgroundColor: THEME.surfaceElevated,
    borderWidth: 1,
    borderColor: THEME.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  saveBtnText: {
    color: THEME.text,
    fontSize: 13,
    fontWeight: '700',
  },
  simBtn: {
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  simBtnIdle: {
    backgroundColor: THEME.success,
  },
  simBtnActive: {
    backgroundColor: THEME.danger,
  },
  powerLed: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  simBtnText: {
    color: '#052E16',
    fontSize: 13,
    fontWeight: '900',
  },
  simBtnTextActive: {
    color: '#FFFFFF',
  },
});
