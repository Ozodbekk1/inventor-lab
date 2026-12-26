import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLabStore } from '../store/useLabStore';
import { THEME } from './theme';

interface ToolRailProps {
  inventoryOpen: boolean;
  onToggleInventory: () => void;
}

export const ToolRail: React.FC<ToolRailProps> = ({
  inventoryOpen,
  onToggleInventory,
}) => {
  const activeTool = useLabStore((s) => s.activeTool);
  const snapToGrid = useLabStore((s) => s.snapToGrid);
  const selectedComponentId = useLabStore((s) => s.selectedComponentId);
  const selectedWireId = useLabStore((s) => s.selectedWireId);
  const inspectorOpen = useLabStore((s) => s.inspectorOpen);
  const setActiveTool = useLabStore((s) => s.setActiveTool);
  const toggleSnapToGrid = useLabStore((s) => s.toggleSnapToGrid);
  const openInspector = useLabStore((s) => s.openInspector);
  const closeInspector = useLabStore((s) => s.closeInspector);
  const rotateSelectedComponent = useLabStore((s) => s.rotateSelectedComponent);
  const deleteSelected = useLabStore((s) => s.deleteSelected);

  const hasSelection = Boolean(selectedComponentId || selectedWireId);

  return (
    <View style={styles.rail}>
      <Pressable
        accessibilityLabel="Open Component Inventory"
        onPress={onToggleInventory}
        style={[styles.btn, inventoryOpen && styles.btnPrimary]}
      >
        <Ionicons
          name="add-circle-outline"
          size={20}
          color={inventoryOpen ? '#080D18' : THEME.primary}
        />
        <Text style={[styles.label, inventoryOpen && styles.textDark]}>Parts</Text>
      </Pressable>

      <Pressable
        accessibilityLabel="Select and Move Tool"
        onPress={() => setActiveTool('select')}
        style={[styles.btn, activeTool === 'select' && styles.btnActive]}
      >
        <Ionicons
          name="move-outline"
          size={19}
          color={activeTool === 'select' ? '#080D18' : THEME.text}
        />
        <Text style={[styles.label, activeTool === 'select' && styles.textDark]}>
          Move
        </Text>
      </Pressable>

      <Pressable
        accessibilityLabel="Wire Connection Tool"
        onPress={() => setActiveTool('wire')}
        style={[styles.btn, activeTool === 'wire' && styles.btnWire]}
      >
        <Ionicons
          name="git-commit-outline"
          size={19}
          color={activeTool === 'wire' ? '#080D18' : THEME.warning}
        />
        <Text style={[styles.label, activeTool === 'wire' && styles.textDark]}>
          Wire
        </Text>
      </Pressable>

      <Pressable
        accessibilityLabel="Toggle Grid Snapping"
        onPress={toggleSnapToGrid}
        style={[styles.btn, snapToGrid && styles.btnSnap]}
      >
        <Ionicons
          name="grid-outline"
          size={18}
          color={snapToGrid ? THEME.primary : THEME.textDim}
        />
        <Text style={[styles.label, snapToGrid && styles.textPrimary]}>
          {snapToGrid ? 'Snap' : 'Free'}
        </Text>
      </Pressable>

      {hasSelection && (
        <Pressable
          accessibilityLabel={inspectorOpen ? 'Hide Element Info' : 'Show Element Info'}
          onPress={inspectorOpen ? closeInspector : openInspector}
          style={[styles.btn, inspectorOpen && styles.btnPrimary]}
        >
          <Ionicons
            name="information-circle-outline"
            size={19}
            color={inspectorOpen ? '#080D18' : THEME.primary}
          />
          <Text style={[styles.label, inspectorOpen && styles.textDark]}>Info</Text>
        </Pressable>
      )}

      {selectedComponentId && (
        <Pressable
          accessibilityLabel="Rotate Selected Component"
          onPress={rotateSelectedComponent}
          style={styles.btn}
        >
          <Ionicons name="refresh-outline" size={19} color={THEME.text} />
          <Text style={styles.label}>Rotate</Text>
        </Pressable>
      )}

      {hasSelection && (
        <Pressable
          accessibilityLabel="Delete Selected"
          onPress={deleteSelected}
          style={[styles.btn, styles.btnDanger]}
        >
          <Ionicons name="trash-outline" size={18} color="#FCA5A5" />
          <Text style={[styles.label, { color: '#FCA5A5' }]}>Delete</Text>
        </Pressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  rail: {
    position: 'absolute',
    left: 12,
    top: 12,
    gap: 8,
    zIndex: 20,
  },
  btn: {
    width: 58,
    height: 54,
    borderRadius: 14,
    backgroundColor: THEME.surfaceGlass,
    borderWidth: 1,
    borderColor: THEME.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  btnPrimary: {
    backgroundColor: THEME.primary,
    borderColor: THEME.primary,
  },
  btnActive: {
    backgroundColor: '#E2E8F0',
    borderColor: '#E2E8F0',
  },
  btnWire: {
    backgroundColor: THEME.warning,
    borderColor: THEME.warning,
  },
  btnSnap: {
    borderColor: 'rgba(6, 182, 212, 0.48)',
  },
  btnDanger: {
    backgroundColor: 'rgba(127, 29, 29, 0.72)',
    borderColor: THEME.danger,
  },
  label: {
    color: THEME.textMuted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  textDark: {
    color: '#080D18',
  },
  textPrimary: {
    color: THEME.primary,
  },
});
