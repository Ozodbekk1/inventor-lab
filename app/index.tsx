import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COMPONENT_LIST } from '../src/core/components/catalog';
import { MISSIONS, STARTER_TEMPLATES } from '../src/core/missions/definitions';
import { QUIZ_BANK } from '../src/core/quiz/quizBank';
import {
  ACHIEVEMENTS,
  computeLevelFromXp,
} from '../src/core/persistence/types';
import { useLabStore } from '../src/store/useLabStore';
import { useProgressStore } from '../src/store/useProgressStore';
import { QuizTab } from '../src/ui/QuizTab';
import { SettingsTab } from '../src/ui/SettingsTab';
import { THEME } from '../src/ui/theme';

type HomeTab = 'overview' | 'templates' | 'missions' | 'quiz' | 'badges' | 'settings';

const TABS: Array<{
  id: HomeTab;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}> = [
  { id: 'overview', label: 'Overview', icon: 'grid-outline' },
  { id: 'templates', label: 'Templates', icon: 'layers-outline' },
  { id: 'missions', label: 'Missions', icon: 'school-outline' },
  { id: 'quiz', label: 'Quiz', icon: 'help-circle-outline' },
  { id: 'badges', label: 'Badges', icon: 'ribbon-outline' },
  { id: 'settings', label: 'Settings', icon: 'settings-outline' },
];

const ACHIEVEMENT_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  first_spark: 'flash',
  switch_master: 'toggle',
  prototyper: 'hardware-chip',
  circuit_architect: 'trophy',
  automation_engineer: 'cog',
  greenhouse_botanist: 'leaf',
  robotics_pilot: 'car-sport',
};

const TEMPLATE_ACCENTS: Record<
  string,
  { color: string; icon: keyof typeof Ionicons.glyphMap }
> = {
  'tpl-working-led-demo': { color: '#06B6D4', icon: 'hardware-chip-outline' },
  'tpl-robot-car-arduino': { color: '#F43F5E', icon: 'car-sport-outline' },
  'tpl-motion-alarm': { color: '#F59E0B', icon: 'notifications-outline' },
  'tpl-smart-fan': { color: '#38BDF8', icon: 'aperture-outline' },
  'tpl-smart-greenhouse': { color: '#10B981', icon: 'water-outline' },
  'tpl-robotics-showcase': { color: '#8B5CF6', icon: 'cog-outline' },
  'tpl-9v-classic': { color: '#22C55E', icon: 'battery-charging-outline' },
  'tpl-empty-bench': { color: '#94A3B8', icon: 'construct-outline' },
};

const DIFFICULTY_META: Record<string, { color: string; bg: string }> = {
  beginner: { color: '#34D399', bg: 'rgba(16, 185, 129, 0.16)' },
  intermediate: { color: '#38BDF8', bg: 'rgba(56, 189, 248, 0.16)' },
  advanced: { color: '#FBBF24', bg: 'rgba(245, 158, 11, 0.16)' },
};

export default function HomeScreen() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const isWide = width >= 680;
  const isShort = height < 480;

  const [activeTab, setActiveTab] = useState<HomeTab>('overview');

  const xp = useProgressStore((s) => s.xp);
  const completedMissionIds = useProgressStore((s) => s.completedMissionIds);
  const unlockedAchievementIds = useProgressStore((s) => s.unlockedAchievementIds);
  const savedProjects = useProgressStore((s) => s.savedProjects);

  const loadTemplate = useLabStore((s) => s.loadTemplate);
  const loadMission = useLabStore((s) => s.loadMission);
  const setSimulating = useLabStore((s) => s.setSimulating);

  const levelInfo = computeLevelFromXp(xp);
  const xpPct = Math.max(6, Math.round(levelInfo.progressRatio * 100));

  const openTemplate = (templateId: string, simulate = true) => {
    loadTemplate(templateId);
    if (simulate) setSimulating(true);
    router.push('/lab');
  };

  const openMission = (missionId: string) => {
    loadMission(missionId);
    router.push('/lab');
  };

  const badgeRatio =
    ACHIEVEMENTS.length > 0
      ? Math.round((unlockedAchievementIds.length / ACHIEVEMENTS.length) * 100)
      : 0;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
      {/* Ambient studio light glows */}
      <View style={styles.glowTopLeft} pointerEvents="none" />
      <View style={styles.glowBottomRight} pointerEvents="none" />

      {/* Top Studio Header Bar + Integrated Segmented Tabs */}
      <View
        style={[
          styles.header,
          isShort && styles.headerCompact,
          !isWide && styles.headerStacked,
        ]}
      >
        <View style={styles.brand}>
          <View style={[styles.logoMark, isShort && styles.logoMarkCompact]}>
            <Ionicons
              name="hardware-chip"
              size={isShort ? 18 : 21}
              color="#04111D"
            />
          </View>
          <View>
            <Text style={styles.brandTitle}>Inventor Lab</Text>
            <Text style={styles.brandSub}>3D STUDIO</Text>
          </View>
        </View>

        {/* Sleek Segmented Tab Bar (scrolls cleanly on narrow portrait phones) */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[styles.tabBar, !isWide && styles.tabBarPortrait]}
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <Pressable
                key={tab.id}
                onPress={() => setActiveTab(tab.id)}
                style={({ pressed }) => [
                  styles.tabItem,
                  active && styles.tabItemActive,
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons
                  name={tab.icon}
                  size={14}
                  color={active ? '#04111D' : THEME.textMuted}
                />
                <Text
                  style={[styles.tabLabel, active && styles.tabLabelActive]}
                  numberOfLines={1}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Rank / XP Chip */}
        {isWide && (
          <View style={styles.rankChip}>
            <View style={styles.rankTop}>
              <Ionicons name="star" size={11} color={THEME.warning} />
              <Text style={styles.rankText}>LVL {levelInfo.level}</Text>
              <Text style={styles.rankXp}>{xp} XP</Text>
            </View>
            <View style={styles.rankBarTrack}>
              <View style={[styles.rankBarFill, { width: `${xpPct}%` }]} />
            </View>
          </View>
        )}
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, isShort && styles.scrollCompact]}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── TAB 1: OVERVIEW ───────────────────────────────────────────── */}
        {activeTab === 'overview' && (
          <View style={[styles.bento, !isWide && styles.bentoStacked]}>
            {/* Hero Launch Card */}
            <View style={[styles.heroCard, isShort && styles.heroCardCompact]}>
              <View style={styles.heroAccentBar} />
              <View style={styles.heroTopRow}>
                <View style={styles.liveTag}>
                  <View style={styles.liveDot} />
                  <Text style={styles.liveTagText}>
                    {COMPONENT_LIST.length} 3D PARTS · LIVE PHYSICS
                  </Text>
                </View>
                <View style={styles.miniStats}>
                  <Text style={styles.miniStatText}>
                    {completedMissionIds.length}/{MISSIONS.length} Labs
                  </Text>
                  <Text style={styles.miniStatDot}>·</Text>
                  <Text style={styles.miniStatText}>{savedProjects.length} Saved</Text>
                </View>
              </View>

              <Text style={[styles.heroHeadline, isShort && styles.heroHeadlineCompact]}>
                Build, Wire & Simulate{'\n'}Real 3D Electronics
              </Text>

              <Text style={styles.heroDesc}>
                Arduino UNO, ESP32, Raspberry Pi, sensors, motors, 2WD robot car,
                animated current flow & a live DMM multimeter on an ESD bench.
              </Text>

              <View style={styles.ctaRow}>
                <Pressable
                  onPress={() => openTemplate('tpl-working-led-demo', true)}
                  style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
                >
                  <Ionicons name="play" size={16} color="#04111D" />
                  <Text style={styles.primaryBtnText}>Start 3D Lab</Text>
                </Pressable>

                <Pressable
                  onPress={() => openTemplate('tpl-robot-car-arduino', true)}
                  style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}
                >
                  <Ionicons name="car-sport-outline" size={16} color="#F43F5E" />
                  <Text style={styles.secondaryBtnText}>Robot Car</Text>
                </Pressable>
              </View>

              <View style={styles.featureStrip}>
                <View style={styles.featurePill}>
                  <Ionicons name="pulse-outline" size={12} color={THEME.primary} />
                  <Text style={styles.featurePillText}>Current Flow</Text>
                </View>
                <View style={styles.featurePill}>
                  <Ionicons name="speedometer-outline" size={12} color="#FACC15" />
                  <Text style={styles.featurePillText}>Multimeter</Text>
                </View>
                <View style={styles.featurePill}>
                  <Ionicons name="pricetag-outline" size={12} color={THEME.success} />
                  <Text style={styles.featurePillText}>Pin Labels</Text>
                </View>
              </View>
            </View>

            {/* 2×2 Premium Mode Cards */}
            <View style={styles.modesGrid}>
              <View style={styles.modesRow}>
                <Pressable
                  onPress={() => setActiveTab('missions')}
                  style={({ pressed }) => [
                    styles.modeTile,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={[styles.cardAccentStripe, { backgroundColor: THEME.primary }]} />
                  <View style={styles.modeTop}>
                    <View
                      style={[
                        styles.modeIcon,
                        { backgroundColor: THEME.primarySoft, borderColor: 'rgba(6, 182, 212, 0.45)' },
                      ]}
                    >
                      <Ionicons name="book-outline" size={18} color={THEME.primary} />
                    </View>
                    <View style={[styles.modePill, { backgroundColor: THEME.primarySoft }]}>
                      <Text style={[styles.modePillText, { color: THEME.primary }]}>
                        {MISSIONS.length} LABS
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.modeTitle}>Guided Labs</Text>
                  <Text style={styles.modeDesc} numberOfLines={2}>
                    Interactive wiring lessons with live validation.
                  </Text>
                  <View style={styles.modeFooter}>
                    <Text style={[styles.modeAction, { color: THEME.primary }]}>Explore</Text>
                    <Ionicons name="arrow-forward" size={13} color={THEME.primary} />
                  </View>
                </Pressable>

                <Pressable
                  onPress={() => openTemplate('tpl-empty-bench', false)}
                  style={({ pressed }) => [
                    styles.modeTile,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={[styles.cardAccentStripe, { backgroundColor: THEME.purple }]} />
                  <View style={styles.modeTop}>
                    <View
                      style={[
                        styles.modeIcon,
                        { backgroundColor: THEME.purpleSoft, borderColor: 'rgba(139, 92, 246, 0.45)' },
                      ]}
                    >
                      <Ionicons name="construct-outline" size={18} color={THEME.purple} />
                    </View>
                    <View style={[styles.modePill, { backgroundColor: THEME.purpleSoft }]}>
                      <Text style={[styles.modePillText, { color: THEME.purple }]}>
                        SANDBOX
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.modeTitle}>Blank Bench</Text>
                  <Text style={styles.modeDesc} numberOfLines={2}>
                    Free-build playground with all 26 parts.
                  </Text>
                  <View style={styles.modeFooter}>
                    <Text style={[styles.modeAction, { color: THEME.purple }]}>Build Free</Text>
                    <Ionicons name="arrow-forward" size={13} color={THEME.purple} />
                  </View>
                </Pressable>
              </View>

              <View style={styles.modesRow}>
                <Pressable
                  onPress={() => setActiveTab('templates')}
                  style={({ pressed }) => [
                    styles.modeTile,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={[styles.cardAccentStripe, { backgroundColor: THEME.warning }]} />
                  <View style={styles.modeTop}>
                    <View
                      style={[
                        styles.modeIcon,
                        { backgroundColor: THEME.warningSoft, borderColor: 'rgba(245, 158, 11, 0.45)' },
                      ]}
                    >
                      <Ionicons name="layers-outline" size={18} color={THEME.warning} />
                    </View>
                    <View style={[styles.modePill, { backgroundColor: THEME.warningSoft }]}>
                      <Text style={[styles.modePillText, { color: THEME.warning }]}>
                        {STARTER_TEMPLATES.length} DEMOS
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.modeTitle}>Templates</Text>
                  <Text style={styles.modeDesc} numberOfLines={2}>
                    Robot car, PIR alarm, smart fan & greenhouse.
                  </Text>
                  <View style={styles.modeFooter}>
                    <Text style={[styles.modeAction, { color: THEME.warning }]}>Launch</Text>
                    <Ionicons name="arrow-forward" size={13} color={THEME.warning} />
                  </View>
                </Pressable>

                <Pressable
                  onPress={() => setActiveTab('quiz')}
                  style={({ pressed }) => [
                    styles.modeTile,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={[styles.cardAccentStripe, { backgroundColor: THEME.success }]} />
                  <View style={styles.modeTop}>
                    <View
                      style={[
                        styles.modeIcon,
                        { backgroundColor: THEME.successSoft, borderColor: 'rgba(16, 185, 129, 0.45)' },
                      ]}
                    >
                      <Ionicons name="help-circle-outline" size={18} color={THEME.success} />
                    </View>
                    <View style={[styles.modePill, { backgroundColor: THEME.successSoft }]}>
                      <Text style={[styles.modePillText, { color: THEME.success }]}>
                        {QUIZ_BANK.length} QUIZ
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.modeTitle}>Electronics Quiz</Text>
                  <Text style={styles.modeDesc} numberOfLines={2}>
                    Test Ohm’s Law, sensors, Arduino & robotics.
                  </Text>
                  <View style={styles.modeFooter}>
                    <Text style={[styles.modeAction, { color: THEME.success }]}>Play Quiz</Text>
                    <Ionicons name="arrow-forward" size={13} color={THEME.success} />
                  </View>
                </Pressable>
              </View>
            </View>
          </View>
        )}

        {/* ─── TAB 2: TEMPLATES ──────────────────────────────────────────── */}
        {activeTab === 'templates' && (
          <View style={styles.gridWrap}>
            {STARTER_TEMPLATES.map((tpl) => {
              const meta = TEMPLATE_ACCENTS[tpl.id] ?? {
                color: THEME.primary,
                icon: 'cube-outline' as const,
              };
              const isBlank = tpl.wires.length === 0 && tpl.components.length === 0;
              return (
                <Pressable
                  key={tpl.id}
                  onPress={() => openTemplate(tpl.id, !isBlank)}
                  style={({ pressed }) => [
                    styles.richCard,
                    isWide && styles.richCardHalf,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={[styles.cardAccentStripe, { backgroundColor: meta.color }]} />
                  <View style={styles.richTop}>
                    <View
                      style={[
                        styles.richIconBox,
                        { backgroundColor: `${meta.color}1E`, borderColor: `${meta.color}55` },
                      ]}
                    >
                      <Ionicons name={meta.icon} size={20} color={meta.color} />
                    </View>
                    <View style={styles.countBadges}>
                      <View style={styles.metaChip}>
                        <Text style={styles.metaChipText}>
                          {tpl.components.length} parts
                        </Text>
                      </View>
                      <View style={styles.metaChip}>
                        <Text style={styles.metaChipText}>
                          {tpl.wires.length} wires
                        </Text>
                      </View>
                    </View>
                  </View>

                  <Text style={styles.richTitle} numberOfLines={1}>
                    {tpl.name}
                  </Text>
                  <Text style={styles.richDesc} numberOfLines={2}>
                    {tpl.description}
                  </Text>

                  <View style={styles.richBottom}>
                    <View style={styles.tagsInline}>
                      {tpl.tags.slice(0, 3).map((tag) => (
                        <View key={tag} style={styles.tagChip}>
                          <Text style={[styles.tagChipText, { color: meta.color }]}>
                            {tag}
                          </Text>
                        </View>
                      ))}
                    </View>
                    <View style={[styles.launchBadge, { backgroundColor: meta.color }]}>
                      <Ionicons
                        name={isBlank ? 'add' : 'play'}
                        size={12}
                        color="#04111D"
                      />
                      <Text style={styles.launchBadgeText}>
                        {isBlank ? 'Open' : 'Run'}
                      </Text>
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}

        {/* ─── TAB 3: MISSIONS ───────────────────────────────────────────── */}
        {activeTab === 'missions' && (
          <View style={styles.gridWrap}>
            {MISSIONS.map((m) => {
              const done = completedMissionIds.includes(m.id);
              const diff = DIFFICULTY_META[m.difficulty] ?? DIFFICULTY_META.beginner!;
              const accent = done ? THEME.success : m.mode === 'challenge' ? THEME.warning : THEME.primary;
              return (
                <Pressable
                  key={m.id}
                  onPress={() => openMission(m.id)}
                  style={({ pressed }) => [
                    styles.richCard,
                    isWide && styles.richCardHalf,
                    done && styles.richCardDone,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={[styles.cardAccentStripe, { backgroundColor: accent }]} />
                  <View style={styles.richTop}>
                    <View
                      style={[
                        styles.richIconBox,
                        { backgroundColor: `${accent}1E`, borderColor: `${accent}55` },
                      ]}
                    >
                      <Ionicons
                        name={done ? 'checkmark-circle' : m.mode === 'challenge' ? 'trophy-outline' : 'school-outline'}
                        size={20}
                        color={accent}
                      />
                    </View>
                    <View style={styles.countBadges}>
                      <View style={[styles.diffPill, { backgroundColor: diff.bg }]}>
                        <Text style={[styles.diffPillText, { color: diff.color }]}>
                          {m.difficulty.toUpperCase()}
                        </Text>
                      </View>
                      <View style={styles.xpBadge}>
                        <Ionicons name="star" size={10} color={THEME.warning} />
                        <Text style={styles.xpBadgeText}>+{m.xpReward} XP</Text>
                      </View>
                    </View>
                  </View>

                  <Text style={styles.richTitle} numberOfLines={1}>
                    {m.title}
                  </Text>
                  <Text style={styles.richDesc} numberOfLines={2}>
                    {m.subtitle}
                  </Text>

                  <View style={styles.richBottom}>
                    <Text style={[styles.statusNote, { color: done ? THEME.success : THEME.textDim }]}>
                      {done ? 'COMPLETED' : `${m.mode.toUpperCase()} MODE`}
                    </Text>
                    <View style={[styles.launchBadge, { backgroundColor: accent }]}>
                      <Text style={styles.launchBadgeText}>
                        {done ? 'Replay' : 'Start'}
                      </Text>
                      <Ionicons name="arrow-forward" size={12} color="#04111D" />
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}

        {/* ─── TAB 4: QUIZ ───────────────────────────────────────────────── */}
        {activeTab === 'quiz' && <QuizTab />}

        {/* ─── TAB 5: SETTINGS ───────────────────────────────────────────── */}
        {activeTab === 'settings' && <SettingsTab />}

        {/* ─── TAB 6: BADGES ─────────────────────────────────────────────── */}
        {activeTab === 'badges' && (
          <View style={styles.badgesContainer}>
            <View style={styles.badgesSummary}>
              <View>
                <Text style={styles.badgesSummaryTitle}>Lab Achievements</Text>
                <Text style={styles.badgesSummarySub}>
                  Complete guided labs & challenges to unlock every badge.
                </Text>
              </View>
              <View style={styles.badgesProgressPill}>
                <Text style={styles.badgesProgressText}>
                  {unlockedAchievementIds.length}/{ACHIEVEMENTS.length} · {badgeRatio}%
                </Text>
              </View>
            </View>

            <View style={styles.gridWrap}>
              {ACHIEVEMENTS.map((ach) => {
                const unlocked = unlockedAchievementIds.includes(ach.id);
                const iconName = ACHIEVEMENT_ICONS[ach.id] ?? 'ribbon';
                const accent = unlocked ? THEME.success : '#475569';
                return (
                  <View
                    key={ach.id}
                    style={[
                      styles.badgeCard,
                      isWide && styles.richCardThird,
                      unlocked && styles.badgeCardUnlocked,
                    ]}
                  >
                    <View style={[styles.cardAccentStripe, { backgroundColor: accent }]} />
                    <View style={styles.richTop}>
                      <View
                        style={[
                          styles.richIconBox,
                          {
                            backgroundColor: unlocked ? THEME.successSoft : THEME.surfaceElevated,
                            borderColor: unlocked ? THEME.success : THEME.border,
                          },
                        ]}
                      >
                        <Ionicons
                          name={iconName}
                          size={20}
                          color={unlocked ? THEME.success : THEME.textDim}
                        />
                      </View>
                      <View
                        style={[
                          styles.lockPill,
                          unlocked && { backgroundColor: THEME.successSoft },
                        ]}
                      >
                        <Ionicons
                          name={unlocked ? 'checkmark' : 'lock-closed'}
                          size={10}
                          color={unlocked ? THEME.success : THEME.textDim}
                        />
                        <Text
                          style={[
                            styles.lockPillText,
                            unlocked && { color: THEME.success },
                          ]}
                        >
                          {unlocked ? 'UNLOCKED' : 'LOCKED'}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.richTitle}>{ach.title}</Text>
                    <Text style={styles.richDesc} numberOfLines={2}>
                      {ach.description}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: THEME.bg,
    position: 'relative',
  },
  glowTopLeft: {
    position: 'absolute',
    top: -120,
    left: -90,
    width: 340,
    height: 340,
    borderRadius: 170,
    backgroundColor: 'rgba(56, 189, 248, 0.08)',
  },
  glowBottomRight: {
    position: 'absolute',
    bottom: -140,
    right: -100,
    width: 360,
    height: 360,
    borderRadius: 180,
    backgroundColor: 'rgba(167, 139, 250, 0.07)',
  },
  header: {
    height: 60,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(148, 163, 184, 0.14)',
    backgroundColor: 'rgba(8, 13, 24, 0.78)',
  },
  headerCompact: {
    height: 50,
    paddingHorizontal: 12,
  },
  headerStacked: {
    height: 'auto',
    flexDirection: 'column',
    alignItems: 'stretch',
    paddingVertical: 10,
    gap: 8,
  },
  tabBarPortrait: {
    alignSelf: 'flex-start',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  logoMark: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: THEME.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoMarkCompact: {
    width: 31,
    height: 31,
    borderRadius: 9,
  },
  brandTitle: {
    color: THEME.text,
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  brandSub: {
    color: THEME.primary,
    fontSize: 8.5,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  tabBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.92)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.2)',
    padding: 3,
    gap: 3,
  },
  tabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 9,
  },
  tabItemActive: {
    backgroundColor: THEME.primary,
  },
  tabLabel: {
    color: THEME.textMuted,
    fontSize: 12,
    fontWeight: '800',
  },
  tabLabelActive: {
    color: '#04111D',
  },
  rankChip: {
    backgroundColor: 'rgba(15, 23, 42, 0.92)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.35)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    minWidth: 108,
    gap: 3,
  },
  rankTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rankText: {
    color: THEME.warning,
    fontSize: 10.5,
    fontWeight: '900',
  },
  rankXp: {
    color: THEME.textMuted,
    fontSize: 9.5,
    fontWeight: '700',
    fontFamily: THEME.monoFont,
    marginLeft: 'auto',
  },
  rankBarTrack: {
    height: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(148, 163, 184, 0.18)',
    overflow: 'hidden',
  },
  rankBarFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: THEME.warning,
  },
  scroll: {
    padding: 14,
    gap: 12,
    maxWidth: 1160,
    width: '100%',
    alignSelf: 'center',
  },
  scrollCompact: {
    padding: 10,
    gap: 10,
  },
  bento: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'stretch',
  },
  bentoStacked: {
    flexDirection: 'column',
  },
  heroCard: {
    flex: 1.06,
    backgroundColor: THEME.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.28)',
    padding: 18,
    justifyContent: 'space-between',
    gap: 10,
    overflow: 'hidden',
  },
  heroCardCompact: {
    padding: 14,
    gap: 8,
  },
  heroAccentBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: THEME.primary,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 6,
  },
  liveTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(6, 182, 212, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(6, 182, 212, 0.32)',
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: THEME.success,
  },
  liveTagText: {
    color: '#67E8F9',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  miniStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  miniStatText: {
    color: THEME.textMuted,
    fontSize: 10.5,
    fontWeight: '700',
    fontFamily: THEME.monoFont,
  },
  miniStatDot: {
    color: THEME.textDim,
  },
  heroHeadline: {
    color: '#F8FAFC',
    fontSize: 24,
    fontWeight: '900',
    lineHeight: 29,
    letterSpacing: -0.5,
  },
  heroHeadlineCompact: {
    fontSize: 20,
    lineHeight: 24,
  },
  heroDesc: {
    color: THEME.textMuted,
    fontSize: 12.5,
    lineHeight: 18,
  },
  ctaRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  primaryBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: THEME.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  primaryBtnText: {
    color: '#04111D',
    fontSize: 14,
    fontWeight: '900',
  },
  secondaryBtn: {
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(244, 63, 94, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(244, 63, 94, 0.45)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secondaryBtnText: {
    color: '#FDA4AF',
    fontSize: 13,
    fontWeight: '800',
  },
  featureStrip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: 'rgba(148, 163, 184, 0.12)',
  },
  featurePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(8, 15, 29, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.14)',
  },
  featurePillText: {
    color: THEME.textMuted,
    fontSize: 10.5,
    fontWeight: '700',
  },
  modesGrid: {
    flex: 1,
    gap: 10,
    justifyContent: 'space-between',
  },
  modesRow: {
    flex: 1,
    flexDirection: 'row',
    gap: 10,
  },
  modeTile: {
    flex: 1,
    backgroundColor: THEME.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: THEME.border,
    padding: 13,
    justifyContent: 'space-between',
    gap: 6,
    overflow: 'hidden',
  },
  cardAccentStripe: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  modeTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modeIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modePill: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  modePillText: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  modeTitle: {
    color: THEME.text,
    fontSize: 15,
    fontWeight: '800',
  },
  modeDesc: {
    color: THEME.textMuted,
    fontSize: 11.5,
    lineHeight: 15,
  },
  modeFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  modeAction: {
    fontSize: 11,
    fontWeight: '800',
  },
  gridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  richCard: {
    width: '100%',
    backgroundColor: THEME.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: THEME.border,
    padding: 14,
    gap: 8,
    overflow: 'hidden',
  },
  richCardHalf: {
    width: '49%',
    flexGrow: 1,
  },
  richCardThird: {
    width: '32%',
    flexGrow: 1,
  },
  richCardDone: {
    borderColor: 'rgba(16, 185, 129, 0.45)',
    backgroundColor: 'rgba(6, 78, 59, 0.18)',
  },
  richTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  richIconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaChip: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: 'rgba(8, 15, 29, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.18)',
  },
  metaChipText: {
    color: THEME.textMuted,
    fontSize: 9.5,
    fontWeight: '700',
    fontFamily: THEME.monoFont,
  },
  richTitle: {
    color: THEME.text,
    fontSize: 15,
    fontWeight: '800',
  },
  richDesc: {
    color: THEME.textMuted,
    fontSize: 11.5,
    lineHeight: 16,
  },
  richBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 2,
  },
  tagsInline: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    flex: 1,
  },
  tagChip: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 5,
    backgroundColor: 'rgba(8, 15, 29, 0.82)',
  },
  tagChipText: {
    fontSize: 9.5,
    fontWeight: '800',
  },
  launchBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  launchBadgeText: {
    color: '#04111D',
    fontSize: 11,
    fontWeight: '900',
  },
  diffPill: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  diffPillText: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  xpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: 'rgba(245, 158, 11, 0.16)',
  },
  xpBadgeText: {
    color: '#FCD34D',
    fontSize: 9.5,
    fontWeight: '900',
    fontFamily: THEME.monoFont,
  },
  statusNote: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  badgesContainer: {
    gap: 10,
  },
  badgesSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(15, 23, 42, 0.92)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: THEME.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
  },
  badgesSummaryTitle: {
    color: THEME.text,
    fontSize: 14,
    fontWeight: '800',
  },
  badgesSummarySub: {
    color: THEME.textMuted,
    fontSize: 11,
  },
  badgesProgressPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: THEME.primarySoft,
    borderWidth: 1,
    borderColor: 'rgba(6, 182, 212, 0.35)',
  },
  badgesProgressText: {
    color: THEME.primary,
    fontSize: 11,
    fontWeight: '900',
    fontFamily: THEME.monoFont,
  },
  badgeCard: {
    width: '100%',
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: THEME.border,
    padding: 13,
    gap: 7,
    opacity: 0.68,
    overflow: 'hidden',
  },
  badgeCardUnlocked: {
    opacity: 1,
    borderColor: 'rgba(16, 185, 129, 0.55)',
    backgroundColor: 'rgba(6, 78, 59, 0.24)',
  },
  lockPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: THEME.surfaceElevated,
  },
  lockPillText: {
    color: THEME.textDim,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  pressed: {
    opacity: 0.84,
    transform: [{ scale: 0.985 }],
  },
});
