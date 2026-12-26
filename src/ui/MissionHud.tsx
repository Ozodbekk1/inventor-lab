import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getMissionById } from '../core/missions/definitions';
import { useLabStore } from '../store/useLabStore';
import { useProgressStore } from '../store/useProgressStore';
import { THEME } from './theme';

export const MissionHud: React.FC = () => {
  const activeMissionId = useLabStore((s) => s.activeMissionId);
  const validation = useLabStore((s) => s.missionValidation);
  const completeMission = useProgressStore((s) => s.completeMission);
  const completedMissionIds = useProgressStore((s) => s.completedMissionIds);

  const [expanded, setExpanded] = useState(true);
  const [hintIndex, setHintIndex] = useState(-1);
  const [justAwarded, setJustAwarded] = useState(false);

  const mission = activeMissionId ? getMissionById(activeMissionId) : undefined;

  useEffect(() => {
    setHintIndex(-1);
    setJustAwarded(false);
    setExpanded(true);
  }, [activeMissionId]);

  useEffect(() => {
    if (mission && validation?.completed) {
      const awarded = completeMission(
        mission.id,
        mission.xpReward,
        mission.achievementId,
      );
      if (awarded) {
        setJustAwarded(true);
      }
    }
  }, [mission, validation?.completed, completeMission]);

  if (!mission || !validation) return null;

  const passedCount = validation.objectives.filter((o) => o.passed).length;
  const totalCount = validation.objectives.length;
  const ratio = totalCount > 0 ? passedCount / totalCount : 0;
  const alreadyCompleted = completedMissionIds.includes(mission.id);

  return (
    <View style={styles.container}>
      <Pressable onPress={() => setExpanded((e) => !e)} style={styles.header}>
        <View style={styles.headerLeft}>
          <View
            style={[
              styles.badgePill,
              validation.completed && styles.badgePillDone,
            ]}
          >
            <Text
              style={[
                styles.badge,
                validation.completed && styles.badgeDone,
              ]}
            >
              {validation.completed ? 'COMPLETE' : `${passedCount}/${totalCount}`}
            </Text>
          </View>
          <Text style={styles.title} numberOfLines={1}>
            {mission.title}
          </Text>
        </View>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={15}
          color={THEME.textMuted}
        />
      </Pressable>

      {/* Live mission progress bar */}
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${Math.round(ratio * 100)}%`,
              backgroundColor: validation.completed ? THEME.success : THEME.primary,
            },
          ]}
        />
      </View>

      {expanded && (
        <View style={styles.body}>
          <Text style={styles.brief}>{mission.brief}</Text>

          <View style={styles.objectives}>
            {validation.objectives.map((obj) => (
              <View key={obj.id} style={styles.objRow}>
                <Ionicons
                  name={obj.passed ? 'checkmark-circle' : 'ellipse-outline'}
                  size={15}
                  color={obj.passed ? THEME.success : THEME.textDim}
                />
                <Text style={[styles.objText, obj.passed && styles.objTextDone]}>
                  {obj.label}
                  {obj.detail ? ` (${obj.detail})` : ''}
                </Text>
              </View>
            ))}
          </View>

          {validation.completed ? (
            <View style={styles.completeBox}>
              <View style={styles.completeHeader}>
                <Ionicons name="trophy" size={15} color="#6EE7B7" />
                <Text style={styles.completeTitle}>
                  {justAwarded
                    ? `Mission Passed! +${mission.xpReward} XP`
                    : alreadyCompleted
                      ? 'Mission Completed!'
                      : 'Mission Passed!'}
                </Text>
              </View>
              <Text style={styles.completeText}>{validation.feedback}</Text>
            </View>
          ) : (
            <View style={styles.hintFooter}>
              {hintIndex >= 0 && mission.hints[hintIndex] && (
                <View style={styles.hintBox}>
                  <Text style={styles.hintText}>
                    Hint {hintIndex + 1}/{mission.hints.length}: {mission.hints[hintIndex]}
                  </Text>
                </View>
              )}
              <Pressable
                onPress={() =>
                  setHintIndex((prev) =>
                    prev + 1 < mission.hints.length ? prev + 1 : 0,
                  )
                }
                style={styles.hintBtn}
              >
                <Ionicons name="bulb-outline" size={14} color={THEME.warning} />
                <Text style={styles.hintBtnText}>
                  {hintIndex < 0 ? 'Need a Hint?' : 'Next Hint'}
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 72,
    top: 10,
    width: 300,
    maxWidth: '52%',
    maxHeight: '78%',
    backgroundColor: THEME.surfaceGlass,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: THEME.borderStrong,
    overflow: 'hidden',
    zIndex: 21,
  },
  header: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(6, 182, 212, 0.1)',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  badgePill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: THEME.primarySoft,
  },
  badgePillDone: {
    backgroundColor: THEME.successSoft,
  },
  badge: {
    color: THEME.primary,
    fontSize: 10,
    fontWeight: '900',
  },
  badgeDone: {
    color: THEME.success,
  },
  title: {
    color: THEME.text,
    fontSize: 13,
    fontWeight: '800',
    flexShrink: 1,
  },
  progressTrack: {
    height: 3,
    backgroundColor: THEME.surfaceElevated,
  },
  progressFill: {
    height: '100%',
  },
  body: {
    padding: 12,
    gap: 9,
  },
  brief: {
    color: THEME.textMuted,
    fontSize: 11.5,
    lineHeight: 16,
  },
  objectives: {
    gap: 6,
  },
  objRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
  },
  objText: {
    color: THEME.text,
    fontSize: 11.5,
    flex: 1,
  },
  objTextDone: {
    color: '#6EE7B7',
  },
  completeBox: {
    backgroundColor: THEME.successSoft,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: THEME.success,
    padding: 10,
    gap: 4,
  },
  completeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  completeTitle: {
    color: '#6EE7B7',
    fontSize: 12,
    fontWeight: '800',
  },
  completeText: {
    color: THEME.text,
    fontSize: 11,
    lineHeight: 15,
  },
  hintFooter: {
    gap: 6,
  },
  hintBox: {
    backgroundColor: THEME.warningSoft,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.45)',
    padding: 8,
  },
  hintText: {
    color: '#FDE68A',
    fontSize: 11,
    lineHeight: 15,
  },
  hintBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    backgroundColor: THEME.surfaceElevated,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  hintBtnText: {
    color: THEME.warning,
    fontSize: 11,
    fontWeight: '700',
  },
});
