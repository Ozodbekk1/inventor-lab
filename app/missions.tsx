import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { MISSIONS } from '../src/core/missions/definitions';
import { useLabStore } from '../src/store/useLabStore';
import { useProgressStore } from '../src/store/useProgressStore';
import { THEME } from '../src/ui/theme';

export default function MissionsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ filter?: string }>();
  const initialFilter =
    params.filter === 'learn' || params.filter === 'challenge'
      ? params.filter
      : 'all';

  const [filter, setFilter] = useState<'all' | 'learn' | 'challenge'>(initialFilter);
  const completedMissionIds = useProgressStore((s) => s.completedMissionIds);
  const loadMission = useLabStore((s) => s.loadMission);

  const visibleMissions =
    filter === 'all' ? MISSIONS : MISSIONS.filter((m) => m.mode === filter);

  const handleLaunch = (missionId: string) => {
    loadMission(missionId);
    router.push('/lab');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={17} color={THEME.text} />
          <Text style={styles.backText}>Hub</Text>
        </Pressable>
        <Text style={styles.headerTitle}>Missions & Challenges</Text>
        <View style={{ width: 68 }} />
      </View>

      <View style={styles.tabs}>
        {(['all', 'learn', 'challenge'] as const).map((tab) => (
          <Pressable
            key={tab}
            onPress={() => setFilter(tab)}
            style={[styles.tab, filter === tab && styles.tabActive]}
          >
            <Text style={[styles.tabText, filter === tab && styles.tabTextActive]}>
              {tab === 'all' ? 'All Labs' : tab === 'learn' ? 'Learn Mode' : 'Challenge Mode'}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {visibleMissions.map((mission) => {
          const passed = completedMissionIds.includes(mission.id);
          return (
            <View
              key={mission.id}
              style={[styles.card, passed && styles.cardPassed]}
            >
              <View style={styles.cardTop}>
                <View
                  style={[
                    styles.modePill,
                    {
                      backgroundColor:
                        mission.mode === 'learn' ? THEME.primary : THEME.warning,
                    },
                  ]}
                >
                  <Text style={styles.modePillText}>{mission.mode.toUpperCase()}</Text>
                </View>
                <View style={styles.metaChip}>
                  <Text style={styles.diffText}>{mission.difficulty.toUpperCase()}</Text>
                </View>
                <View style={styles.xpChip}>
                  <Ionicons name="star" size={11} color={THEME.warning} />
                  <Text style={styles.xpText}>+{mission.xpReward} XP</Text>
                </View>
                {passed && (
                  <View style={styles.donePill}>
                    <Ionicons name="checkmark-circle" size={13} color={THEME.success} />
                    <Text style={styles.doneTag}>PASSED</Text>
                  </View>
                )}
              </View>

              <Text style={styles.title}>{mission.title}</Text>
              <Text style={styles.subtitle}>{mission.subtitle}</Text>
              <Text style={styles.brief}>{mission.brief}</Text>

              <Pressable
                onPress={() => handleLaunch(mission.id)}
                style={styles.launchBtn}
              >
                <Ionicons name="play" size={15} color="#080D18" />
                <Text style={styles.launchBtnText}>
                  {passed ? 'Replay Mission in 3D Lab' : 'Launch Mission in 3D Lab'}
                </Text>
              </Pressable>
            </View>
          );
        })}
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
  tabs: {
    flexDirection: 'row',
    padding: 14,
    gap: 8,
    maxWidth: 920,
    width: '100%',
    alignSelf: 'center',
  },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: THEME.surfaceElevated,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  tabActive: {
    backgroundColor: THEME.primary,
    borderColor: THEME.primary,
  },
  tabText: {
    color: THEME.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },
  tabTextActive: {
    color: '#080D18',
  },
  list: {
    padding: 14,
    paddingTop: 0,
    gap: 12,
    maxWidth: 920,
    width: '100%',
    alignSelf: 'center',
  },
  card: {
    backgroundColor: THEME.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: THEME.border,
    padding: 16,
    gap: 8,
  },
  cardPassed: {
    borderColor: THEME.success,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  modePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  modePillText: {
    color: '#080D18',
    fontSize: 10,
    fontWeight: '900',
  },
  metaChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: THEME.surfaceElevated,
  },
  diffText: {
    color: THEME.textMuted,
    fontSize: 10,
    fontWeight: '800',
  },
  xpChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: THEME.warningSoft,
  },
  xpText: {
    color: THEME.warning,
    fontSize: 11,
    fontWeight: '800',
    fontFamily: THEME.monoFont,
  },
  donePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: 'auto',
  },
  doneTag: {
    color: THEME.success,
    fontSize: 11,
    fontWeight: '900',
  },
  title: {
    color: THEME.text,
    fontSize: 18,
    fontWeight: '800',
  },
  subtitle: {
    color: THEME.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  brief: {
    color: THEME.textMuted,
    fontSize: 12.5,
    lineHeight: 18,
  },
  launchBtn: {
    marginTop: 6,
    height: 44,
    borderRadius: 12,
    backgroundColor: THEME.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  launchBtnText: {
    color: '#080D18',
    fontSize: 14,
    fontWeight: '900',
  },
});
