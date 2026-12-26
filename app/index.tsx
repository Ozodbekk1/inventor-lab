import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  ACHIEVEMENTS,
  computeLevelFromXp,
} from '../src/core/persistence/types';
import { useLabStore } from '../src/store/useLabStore';
import { useProgressStore } from '../src/store/useProgressStore';
import { THEME } from '../src/ui/theme';

const ACHIEVEMENT_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  first_spark: 'flash',
  switch_master: 'toggle',
  prototyper: 'hardware-chip',
  circuit_architect: 'trophy',
};

export default function HomeScreen() {
  const router = useRouter();
  const xp = useProgressStore((s) => s.xp);
  const completedMissionIds = useProgressStore((s) => s.completedMissionIds);
  const unlockedAchievementIds = useProgressStore((s) => s.unlockedAchievementIds);
  const savedProjects = useProgressStore((s) => s.savedProjects);

  const loadTemplate = useLabStore((s) => s.loadTemplate);
  const loadMission = useLabStore((s) => s.loadMission);
  const setSimulating = useLabStore((s) => s.setSimulating);

  const levelInfo = computeLevelFromXp(xp);

  const launchWorkingDemo = () => {
    loadTemplate('tpl-working-led-demo');
    setSimulating(true);
    router.push('/lab');
  };

  const launchInventBlank = () => {
    loadTemplate('tpl-empty-bench');
    router.push('/lab');
  };

  const launchFirstMission = () => {
    loadMission('mission-first-led');
    router.push('/lab');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Flagship Hero Card */}
        <View style={styles.hero}>
          <View style={styles.brandRow}>
            <View style={styles.logoMark}>
              <Ionicons name="hardware-chip-outline" size={26} color="#080D18" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.eyebrow}>3D ELECTRONICS SANDBOX</Text>
              <Text style={styles.brandTitle}>Inventor Lab</Text>
            </View>
            <View style={styles.levelBadge}>
              <View style={styles.levelTopRow}>
                <Ionicons name="star" size={12} color={THEME.warning} />
                <Text style={styles.levelBadgeLabel}>LVL {levelInfo.level}</Text>
              </View>
              <Text style={styles.levelBadgeXp}>{xp} XP</Text>
            </View>
          </View>

          <Text style={styles.heroSubtitle}>
            Design, wire, and simulate real 1:1 3D electronics on an interactive ESD
            workbench — featuring Arduino UNO, MB-102 breadboards, resistors,
            switches, and live DC nodal physics.
          </Text>

          {/* Telemetry Stat Strip */}
          <View style={styles.statStrip}>
            <View style={styles.statCard}>
              <Ionicons name="checkmark-done-circle-outline" size={16} color={THEME.success} />
              <Text style={styles.statValue}>{completedMissionIds.length}</Text>
              <Text style={styles.statLabel}>Missions</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="ribbon-outline" size={16} color={THEME.warning} />
              <Text style={styles.statValue}>
                {unlockedAchievementIds.length}/{ACHIEVEMENTS.length}
              </Text>
              <Text style={styles.statLabel}>Badges</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="folder-open-outline" size={16} color={THEME.primary} />
              <Text style={styles.statValue}>{savedProjects.length}</Text>
              <Text style={styles.statLabel}>Projects</Text>
            </View>
          </View>

          {/* XP Progress Bar */}
          <View style={styles.xpWrap}>
            <View style={styles.xpHeaderRow}>
              <Text style={styles.xpMeta}>Engineer Rank Progress</Text>
              <Text style={styles.xpMetaMono}>
                {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP
              </Text>
            </View>
            <View style={styles.xpTrack}>
              <View
                style={[
                  styles.xpFill,
                  {
                    width: `${Math.max(5, Math.round(levelInfo.progressRatio * 100))}%`,
                  },
                ]}
              />
            </View>
          </View>

          {/* Primary Instant-Play CTAs */}
          <View style={styles.ctaRow}>
            <Pressable
              accessibilityLabel="Launch Live 3D Arduino LED Demo"
              onPress={launchWorkingDemo}
              style={styles.primaryCta}
            >
              <Ionicons name="play" size={17} color="#080D18" />
              <Text style={styles.primaryCtaText}>Open Live 3D Lab Demo</Text>
            </Pressable>
            <Pressable
              accessibilityLabel="Start First Guided Mission"
              onPress={launchFirstMission}
              style={styles.secondaryCta}
            >
              <Ionicons name="school-outline" size={17} color={THEME.primary} />
              <Text style={styles.secondaryCtaText}>Mission 1: First LED</Text>
            </Pressable>
          </View>
        </View>

        {/* Core 4 Game Modes */}
        <View style={styles.sectionHeader}>
          <Ionicons name="compass-outline" size={18} color={THEME.primary} />
          <Text style={styles.sectionTitle}>Lab Modes</Text>
        </View>
        <View style={styles.modeGrid}>
          <Pressable
            onPress={() => router.push('/missions?filter=learn')}
            style={[styles.modeCard, { borderColor: 'rgba(6, 182, 212, 0.38)' }]}
          >
            <View style={styles.modeCardTop}>
              <View style={[styles.modeIconWrap, { backgroundColor: THEME.primarySoft }]}>
                <Ionicons name="book-outline" size={19} color={THEME.primary} />
              </View>
              <View style={[styles.modeTag, { backgroundColor: THEME.primary }]}>
                <Text style={styles.modeTagText}>LEARN</Text>
              </View>
            </View>
            <Text style={styles.modeTitle}>Guided Lab Missions</Text>
            <Text style={styles.modeDesc}>
              Interactive step-by-step electronics labs with live circuit validation,
              hints, and Ohm’s Law telemetry.
            </Text>
            <View style={styles.modeFooter}>
              <Text style={[styles.modeLink, { color: THEME.primary }]}>Browse Lessons</Text>
              <Ionicons name="arrow-forward" size={14} color={THEME.primary} />
            </View>
          </Pressable>

          <Pressable
            onPress={launchInventBlank}
            style={[styles.modeCard, { borderColor: 'rgba(139, 92, 246, 0.38)' }]}
          >
            <View style={styles.modeCardTop}>
              <View style={[styles.modeIconWrap, { backgroundColor: THEME.purpleSoft }]}>
                <Ionicons name="construct-outline" size={19} color={THEME.purple} />
              </View>
              <View style={[styles.modeTag, { backgroundColor: THEME.purple }]}>
                <Text style={styles.modeTagText}>INVENT</Text>
              </View>
            </View>
            <Text style={styles.modeTitle}>Free 3D Workbench</Text>
            <Text style={styles.modeDesc}>
              Open hardware playground with 2-finger pinch zoom & pan, grid snapping,
              DuPont wiring, and real-time multimeter readouts.
            </Text>
            <View style={styles.modeFooter}>
              <Text style={[styles.modeLink, { color: THEME.purple }]}>Start Building</Text>
              <Ionicons name="arrow-forward" size={14} color={THEME.purple} />
            </View>
          </Pressable>

          <Pressable
            onPress={() => router.push('/missions?filter=challenge')}
            style={[styles.modeCard, { borderColor: 'rgba(245, 158, 11, 0.38)' }]}
          >
            <View style={styles.modeCardTop}>
              <View style={[styles.modeIconWrap, { backgroundColor: THEME.warningSoft }]}>
                <Ionicons name="trophy-outline" size={19} color={THEME.warning} />
              </View>
              <View style={[styles.modeTag, { backgroundColor: THEME.warning }]}>
                <Text style={styles.modeTagText}>CHALLENGE</Text>
              </View>
            </View>
            <Text style={styles.modeTitle}>Engineering Puzzles</Text>
            <Text style={styles.modeDesc}>
              Solve constraint-driven circuit design challenges with multiple valid
              series and parallel topologies.
            </Text>
            <View style={styles.modeFooter}>
              <Text style={[styles.modeLink, { color: THEME.warning }]}>Take Challenge</Text>
              <Ionicons name="arrow-forward" size={14} color={THEME.warning} />
            </View>
          </Pressable>

          <Pressable
            onPress={() => router.push('/gallery')}
            style={[styles.modeCard, { borderColor: 'rgba(16, 185, 129, 0.38)' }]}
          >
            <View style={styles.modeCardTop}>
              <View style={[styles.modeIconWrap, { backgroundColor: THEME.successSoft }]}>
                <Ionicons name="albums-outline" size={19} color={THEME.success} />
              </View>
              <View style={[styles.modeTag, { backgroundColor: THEME.success }]}>
                <Text style={styles.modeTagText}>GALLERY</Text>
              </View>
            </View>
            <Text style={styles.modeTitle}>Project Gallery</Text>
            <Text style={styles.modeDesc}>
              Explore ready-to-run Arduino showcase circuits or open, duplicate, and
              manage your saved lab projects.
            </Text>
            <View style={styles.modeFooter}>
              <Text style={[styles.modeLink, { color: THEME.success }]}>Open Gallery</Text>
              <Ionicons name="arrow-forward" size={14} color={THEME.success} />
            </View>
          </Pressable>
        </View>

        {/* Achievements Strip */}
        <View style={styles.sectionHeader}>
          <Ionicons name="medal-outline" size={18} color={THEME.warning} />
          <Text style={styles.sectionTitle}>Lab Achievements</Text>
        </View>
        <View style={styles.badgesRow}>
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = unlockedAchievementIds.includes(ach.id);
            const iconName = ACHIEVEMENT_ICONS[ach.id] ?? 'ribbon';
            return (
              <View
                key={ach.id}
                style={[styles.badgeCard, unlocked && styles.badgeCardUnlocked]}
              >
                <View
                  style={[
                    styles.badgeIconCircle,
                    unlocked && styles.badgeIconCircleUnlocked,
                  ]}
                >
                  <Ionicons
                    name={iconName}
                    size={18}
                    color={unlocked ? THEME.success : THEME.textDim}
                  />
                </View>
                <Text style={styles.badgeTitle}>{ach.title}</Text>
                <Text style={styles.badgeDesc}>{ach.description}</Text>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: THEME.bg,
  },
  scroll: {
    padding: 18,
    gap: 18,
    maxWidth: 980,
    width: '100%',
    alignSelf: 'center',
  },
  hero: {
    backgroundColor: THEME.surface,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: THEME.borderStrong,
    padding: 20,
    gap: 14,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoMark: {
    width: 50,
    height: 50,
    borderRadius: 15,
    backgroundColor: THEME.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: {
    color: THEME.primary,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  brandTitle: {
    color: THEME.text,
    fontSize: 27,
    fontWeight: '900',
  },
  levelBadge: {
    backgroundColor: THEME.surfaceElevated,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: THEME.border,
    paddingHorizontal: 12,
    paddingVertical: 7,
    alignItems: 'flex-end',
  },
  levelTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  levelBadgeLabel: {
    color: THEME.warning,
    fontSize: 12,
    fontWeight: '900',
  },
  levelBadgeXp: {
    color: THEME.textMuted,
    fontSize: 11,
    fontWeight: '700',
    fontFamily: THEME.monoFont,
  },
  heroSubtitle: {
    color: THEME.textMuted,
    fontSize: 14,
    lineHeight: 21,
  },
  statStrip: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: THEME.bgAccent,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: THEME.border,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statValue: {
    color: THEME.text,
    fontSize: 15,
    fontWeight: '900',
    fontFamily: THEME.monoFont,
  },
  statLabel: {
    color: THEME.textDim,
    fontSize: 11,
    fontWeight: '700',
  },
  xpWrap: {
    gap: 6,
  },
  xpHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  xpMeta: {
    color: THEME.textDim,
    fontSize: 11,
    fontWeight: '700',
  },
  xpMetaMono: {
    color: THEME.primary,
    fontSize: 11,
    fontWeight: '800',
    fontFamily: THEME.monoFont,
  },
  xpTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: THEME.surfaceElevated,
    overflow: 'hidden',
  },
  xpFill: {
    height: '100%',
    backgroundColor: THEME.primary,
    borderRadius: 999,
  },
  ctaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 2,
  },
  primaryCta: {
    flex: 1,
    minWidth: 210,
    height: 48,
    borderRadius: 13,
    backgroundColor: THEME.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  primaryCtaText: {
    color: '#080D18',
    fontSize: 15,
    fontWeight: '900',
  },
  secondaryCta: {
    height: 48,
    borderRadius: 13,
    backgroundColor: THEME.surfaceElevated,
    borderWidth: 1,
    borderColor: THEME.borderStrong,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  secondaryCtaText: {
    color: THEME.text,
    fontSize: 14,
    fontWeight: '800',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    color: THEME.text,
    fontSize: 17,
    fontWeight: '800',
  },
  modeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  modeCard: {
    flexBasis: '47%',
    flexGrow: 1,
    minWidth: 250,
    backgroundColor: THEME.surface,
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 9,
  },
  modeCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modeIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  modeTagText: {
    color: '#080D18',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  modeTitle: {
    color: THEME.text,
    fontSize: 16,
    fontWeight: '800',
  },
  modeDesc: {
    color: THEME.textMuted,
    fontSize: 12.5,
    lineHeight: 18,
  },
  modeFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  modeLink: {
    fontSize: 12,
    fontWeight: '800',
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  badgeCard: {
    flexBasis: '46%',
    flexGrow: 1,
    minWidth: 185,
    backgroundColor: THEME.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: THEME.border,
    padding: 13,
    opacity: 0.62,
    gap: 5,
  },
  badgeCardUnlocked: {
    opacity: 1,
    borderColor: THEME.success,
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
  },
  badgeIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: THEME.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  badgeIconCircleUnlocked: {
    backgroundColor: THEME.successSoft,
  },
  badgeTitle: {
    color: THEME.text,
    fontSize: 13,
    fontWeight: '800',
  },
  badgeDesc: {
    color: THEME.textMuted,
    fontSize: 11,
    lineHeight: 15,
  },
});
