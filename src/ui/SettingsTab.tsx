import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COMPONENT_LIST } from '../core/components/catalog';
import { MISSIONS, STARTER_TEMPLATES } from '../core/missions/definitions';
import { QUIZ_BANK } from '../core/quiz/quizBank';
import { useLabStore } from '../store/useLabStore';
import { useProgressStore } from '../store/useProgressStore';
import { THEME } from './theme';

export const SettingsTab: React.FC = () => {
  const router = useRouter();
  const showLabels = useLabStore((s) => s.showLabels);
  const snapToGrid = useLabStore((s) => s.snapToGrid);
  const toggleShowLabels = useLabStore((s) => s.toggleShowLabels);
  const toggleSnapToGrid = useLabStore((s) => s.toggleSnapToGrid);

  const savedProjects = useProgressStore((s) => s.savedProjects);
  const xp = useProgressStore((s) => s.xp);
  const completedMissionIds = useProgressStore((s) => s.completedMissionIds);

  return (
    <View style={styles.wrap}>
      {/* Workbench Preferences */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>3D Workbench Preferences</Text>

        <View style={styles.row}>
          <View style={styles.rowLeft}>
            <Ionicons name="pricetag-outline" size={18} color={THEME.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>3D Component & Pin Labels</Text>
              <Text style={styles.rowSub}>
                Show full nameplates and pin badges on the ESD mat
              </Text>
            </View>
          </View>
          <Pressable
            onPress={toggleShowLabels}
            style={[styles.toggle, showLabels && styles.toggleOn]}
          >
            <Text style={[styles.toggleText, showLabels && styles.toggleTextOn]}>
              {showLabels ? 'ON' : 'OFF'}
            </Text>
          </Pressable>
        </View>

        <View style={styles.divider} />

        <View style={styles.row}>
          <View style={styles.rowLeft}>
            <Ionicons name="grid-outline" size={18} color={THEME.purple} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Snap Components to Grid</Text>
              <Text style={styles.rowSub}>
                Align placed parts neatly to 0.5 cm mat intersections
              </Text>
            </View>
          </View>
          <Pressable
            onPress={toggleSnapToGrid}
            style={[styles.toggle, snapToGrid && styles.toggleOn]}
          >
            <Text style={[styles.toggleText, snapToGrid && styles.toggleTextOn]}>
              {snapToGrid ? 'ON' : 'OFF'}
            </Text>
          </Pressable>
        </View>

        <View style={styles.divider} />

        <Pressable onPress={() => router.push('/gallery')} style={styles.linkRow}>
          <View style={styles.rowLeft}>
            <Ionicons name="albums-outline" size={18} color={THEME.success} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Manage Saved Projects</Text>
              <Text style={styles.rowSub}>
                {savedProjects.length} custom build{savedProjects.length === 1 ? '' : 's'} stored locally
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={18} color={THEME.textDim} />
        </Pressable>
      </View>

      {/* Content & Orientation Info Card */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Studio Library</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{COMPONENT_LIST.length}</Text>
            <Text style={styles.statLbl}>3D Parts</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{STARTER_TEMPLATES.length}</Text>
            <Text style={styles.statLbl}>Templates</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{MISSIONS.length}</Text>
            <Text style={styles.statLbl}>Missions</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{QUIZ_BANK.length}</Text>
            <Text style={styles.statLbl}>Quiz Qs</Text>
          </View>
        </View>

        <Text style={styles.infoNote}>
          Home stays in portrait · 3D Lab automatically rotates to landscape ·{' '}
          {completedMissionIds.length} labs completed · {xp} XP earned.
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    gap: 12,
  },
  card: {
    backgroundColor: THEME.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: THEME.border,
    padding: 15,
    gap: 12,
  },
  sectionTitle: {
    color: THEME.text,
    fontSize: 14,
    fontWeight: '800',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    flex: 1,
  },
  rowTitle: {
    color: THEME.text,
    fontSize: 13.5,
    fontWeight: '700',
  },
  rowSub: {
    color: THEME.textMuted,
    fontSize: 11.5,
    marginTop: 1,
  },
  divider: {
    height: 1,
    backgroundColor: THEME.border,
  },
  toggle: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 9,
    backgroundColor: THEME.surfaceElevated,
    borderWidth: 1,
    borderColor: THEME.borderStrong,
    minWidth: 52,
    alignItems: 'center',
  },
  toggleOn: {
    backgroundColor: THEME.primary,
    borderColor: THEME.primary,
  },
  toggleText: {
    color: THEME.textMuted,
    fontSize: 11.5,
    fontWeight: '900',
  },
  toggleTextOn: {
    color: THEME.onPrimary,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  statBox: {
    flex: 1,
    backgroundColor: THEME.bgAccent,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.border,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 2,
  },
  statNum: {
    color: THEME.primary,
    fontSize: 18,
    fontWeight: '900',
    fontFamily: THEME.monoFont,
  },
  statLbl: {
    color: THEME.textDim,
    fontSize: 10.5,
    fontWeight: '700',
  },
  infoNote: {
    color: THEME.textDim,
    fontSize: 11,
    lineHeight: 16,
  },
});
