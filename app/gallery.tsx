import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { STARTER_TEMPLATES } from '../src/core/missions/definitions';
import { useLabStore } from '../src/store/useLabStore';
import { useProgressStore } from '../src/store/useProgressStore';
import { THEME } from '../src/ui/theme';

export default function GalleryScreen() {
  const router = useRouter();
  const savedProjects = useProgressStore((s) => s.savedProjects);
  const duplicateProject = useProgressStore((s) => s.duplicateProject);
  const deleteProject = useProgressStore((s) => s.deleteProject);

  const loadTemplate = useLabStore((s) => s.loadTemplate);
  const loadCustomProject = useLabStore((s) => s.loadCustomProject);
  const setSimulating = useLabStore((s) => s.setSimulating);

  const openTemplate = (templateId: string, autoSimulate: boolean) => {
    loadTemplate(templateId);
    if (autoSimulate) setSimulating(true);
    router.push('/lab');
  };

  const openSaved = (projectId: string) => {
    const project = savedProjects.find((p) => p.id === projectId);
    if (!project) return;
    loadCustomProject(project);
    router.push('/lab');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={17} color={THEME.text} />
          <Text style={styles.backText}>Hub</Text>
        </Pressable>
        <Text style={styles.headerTitle}>Project Gallery</Text>
        <Pressable
          onPress={() => openTemplate('tpl-empty-bench', false)}
          style={styles.newBtn}
        >
          <Ionicons name="add" size={16} color="#080D18" />
          <Text style={styles.newBtnText}>New</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        <View style={styles.sectionHeader}>
          <Ionicons name="folder-outline" size={17} color={THEME.primary} />
          <Text style={styles.sectionTitle}>
            Your Saved Projects ({savedProjects.length})
          </Text>
        </View>

        {savedProjects.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="cube-outline" size={24} color={THEME.textDim} />
            <Text style={styles.emptyText}>
              No saved projects yet. Build any circuit in the 3D Lab and tap Save to
              store it here locally.
            </Text>
          </View>
        ) : (
          savedProjects.map((proj) => (
            <View key={proj.id} style={styles.card}>
              <Text style={styles.title}>{proj.name}</Text>
              <Text style={styles.desc}>{proj.description}</Text>
              <View style={styles.actionsRow}>
                <Pressable
                  onPress={() => openSaved(proj.id)}
                  style={styles.openBtn}
                >
                  <Ionicons name="open-outline" size={15} color="#080D18" />
                  <Text style={styles.openBtnText}>Open in 3D</Text>
                </Pressable>
                <Pressable
                  onPress={() => duplicateProject(proj.id)}
                  style={styles.secBtn}
                >
                  <Ionicons name="copy-outline" size={14} color={THEME.text} />
                  <Text style={styles.secBtnText}>Duplicate</Text>
                </Pressable>
                <Pressable
                  onPress={() => deleteProject(proj.id)}
                  style={styles.delBtn}
                >
                  <Ionicons name="trash-outline" size={15} color="#FCA5A5" />
                </Pressable>
              </View>
            </View>
          ))
        )}

        <View style={[styles.sectionHeader, { marginTop: 12 }]}>
          <Ionicons name="sparkles-outline" size={17} color={THEME.warning} />
          <Text style={styles.sectionTitle}>Starter Lab Templates</Text>
        </View>

        {STARTER_TEMPLATES.map((tpl) => (
          <View key={tpl.id} style={styles.card}>
            <View style={styles.tagRow}>
              {tpl.tags.map((tag) => (
                <View key={tag} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
            <Text style={styles.title}>{tpl.name}</Text>
            <Text style={styles.desc}>{tpl.description}</Text>
            <Pressable
              onPress={() => openTemplate(tpl.id, tpl.wires.length > 0)}
              style={styles.templateOpenBtn}
            >
              <Ionicons
                name={tpl.wires.length > 0 ? 'play' : 'construct-outline'}
                size={15}
                color="#080D18"
              />
              <Text style={styles.openBtnText}>
                {tpl.wires.length > 0 ? 'Open & Simulate in 3D' : 'Open Blank Bench'}
              </Text>
            </Pressable>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: THEME.bg,
  },
  header: {
    height: 60,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: THEME.surfaceElevated,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  backText: {
    color: THEME.text,
    fontSize: 13,
    fontWeight: '700',
  },
  headerTitle: {
    color: THEME.text,
    fontSize: 17,
    fontWeight: '800',
  },
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: THEME.primary,
  },
  newBtnText: {
    color: '#080D18',
    fontSize: 13,
    fontWeight: '900',
  },
  list: {
    padding: 16,
    gap: 12,
    maxWidth: 920,
    width: '100%',
    alignSelf: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    color: THEME.text,
    fontSize: 16,
    fontWeight: '800',
  },
  emptyCard: {
    backgroundColor: THEME.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: THEME.border,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  emptyText: {
    color: THEME.textMuted,
    fontSize: 13,
    lineHeight: 19,
    flex: 1,
  },
  card: {
    backgroundColor: THEME.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: THEME.border,
    padding: 16,
    gap: 8,
  },
  tagRow: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: THEME.surfaceElevated,
  },
  tagText: {
    color: THEME.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  title: {
    color: THEME.text,
    fontSize: 16,
    fontWeight: '800',
  },
  desc: {
    color: THEME.textMuted,
    fontSize: 12.5,
    lineHeight: 18,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  openBtn: {
    flex: 1,
    height: 42,
    borderRadius: 11,
    backgroundColor: THEME.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 14,
  },
  templateOpenBtn: {
    marginTop: 4,
    height: 42,
    borderRadius: 11,
    backgroundColor: THEME.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 14,
  },
  openBtnText: {
    color: '#080D18',
    fontSize: 13,
    fontWeight: '900',
  },
  secBtn: {
    height: 42,
    paddingHorizontal: 14,
    borderRadius: 11,
    backgroundColor: THEME.surfaceElevated,
    borderWidth: 1,
    borderColor: THEME.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secBtnText: {
    color: THEME.text,
    fontSize: 13,
    fontWeight: '700',
  },
  delBtn: {
    width: 42,
    height: 42,
    borderRadius: 11,
    backgroundColor: THEME.dangerSoft,
    borderWidth: 1,
    borderColor: THEME.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
