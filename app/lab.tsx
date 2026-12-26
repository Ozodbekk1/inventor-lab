import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LabViewport } from '../src/renderer3d/LabViewport';
import { useLabStore } from '../src/store/useLabStore';
import { useProgressStore } from '../src/store/useProgressStore';
import { DiagnosticsBar } from '../src/ui/DiagnosticsBar';
import { InventoryDrawer } from '../src/ui/InventoryDrawer';
import { MissionHud } from '../src/ui/MissionHud';
import { PropertiesSheet } from '../src/ui/PropertiesSheet';
import { THEME } from '../src/ui/theme';
import { ToolRail } from '../src/ui/ToolRail';
import { TopBar } from '../src/ui/TopBar';

export default function LabScreen() {
  const router = useRouter();
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [saveModalVisible, setSaveModalVisible] = useState(false);

  const projectId = useLabStore((s) => s.projectId);
  const projectName = useLabStore((s) => s.projectName);
  const components = useLabStore((s) => s.components);
  const wires = useLabStore((s) => s.wires);
  const setProjectName = useLabStore((s) => s.setProjectName);
  const showToast = useLabStore((s) => s.showToast);

  const saveProject = useProgressStore((s) => s.saveProject);
  const [draftName, setDraftName] = useState(projectName);

  const openSaveModal = () => {
    setDraftName(projectName);
    setSaveModalVisible(true);
  };

  const confirmSave = () => {
    const cleanName = draftName.trim() || 'Untitled Circuit';
    setProjectName(cleanName);
    saveProject({
      id: projectId ?? undefined,
      name: cleanName,
      components,
      wires,
    });
    setSaveModalVisible(false);
    showToast(`Saved "${cleanName}" to Project Gallery`, 'success');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <TopBar onBack={() => router.back()} onSave={openSaveModal} />

      <View style={styles.workspace}>
        <LabViewport />

        <ToolRail
          inventoryOpen={inventoryOpen}
          onToggleInventory={() => setInventoryOpen((v) => !v)}
        />

        <MissionHud />

        <PropertiesSheet />

        <InventoryDrawer
          visible={inventoryOpen}
          onClose={() => setInventoryOpen(false)}
        />

        <DiagnosticsBar />
      </View>

      {/* Local Save Project Modal */}
      <Modal
        visible={saveModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSaveModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Save Project Locally</Text>
            <Text style={styles.modalDesc}>
              Saves {components.length} components and {wires.length} wires to your
              Project Gallery.
            </Text>
            <TextInput
              value={draftName}
              onChangeText={setDraftName}
              placeholder="Project Name"
              placeholderTextColor={THEME.textDim}
              style={styles.input}
            />
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setSaveModalVisible(false)}
                style={styles.cancelBtn}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>
              <Pressable onPress={confirmSave} style={styles.confirmBtn}>
                <Text style={styles.confirmBtnText}>Save Project</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: THEME.bg,
  },
  workspace: {
    flex: 1,
    position: 'relative',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: THEME.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: THEME.borderStrong,
    padding: 18,
    gap: 12,
  },
  modalTitle: {
    color: THEME.text,
    fontSize: 17,
    fontWeight: '800',
  },
  modalDesc: {
    color: THEME.textMuted,
    fontSize: 13,
  },
  input: {
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: THEME.borderStrong,
    backgroundColor: THEME.bg,
    color: THEME.text,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 4,
  },
  cancelBtn: {
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: THEME.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    color: THEME.textMuted,
    fontWeight: '700',
  },
  confirmBtn: {
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: THEME.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBtnText: {
    color: '#0B101E',
    fontWeight: '800',
  },
});
