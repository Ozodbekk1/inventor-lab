import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { THEME } from './theme';

const STEPS: Array<{
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  body: string;
  accent: string;
}> = [
  {
    icon: 'git-commit-outline',
    title: '1. Tap Pins to Wire',
    body: 'Select the Wire tool (or tap any pin directly), then tap the destination pin to snap a DuPont jumper wire.',
    accent: THEME.warning,
  },
  {
    icon: 'hand-left-outline',
    title: '2. Navigate Like a Map',
    body: 'Use 2 fingers anywhere on the bench to pinch-zoom, drag to pan, and twist to rotate. Double-tap any part for its Info panel.',
    accent: THEME.primary,
  },
  {
    icon: 'play-circle-outline',
    title: '3. Simulate & Measure',
    body: 'Press Simulate to watch animated current flow, spinning motors, glowing LEDs, and live readings in the DMM Multimeter.',
    accent: THEME.success,
  },
];

interface LabTutorialOverlayProps {
  visible: boolean;
  onDismiss: () => void;
}

export const LabTutorialOverlay: React.FC<LabTutorialOverlayProps> = ({
  visible,
  onDismiss,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  if (!visible) return null;

  const step = STEPS[stepIdx]!;
  const isLast = stepIdx === STEPS.length - 1;

  return (
    <View style={styles.backdrop}>
      <View style={styles.card}>
        <View style={[styles.accentBar, { backgroundColor: step.accent }]} />
        <View style={styles.header}>
          <View
            style={[
              styles.iconBox,
              { backgroundColor: `${step.accent}22`, borderColor: `${step.accent}66` },
            ]}
          >
            <Ionicons name={step.icon} size={22} color={step.accent} />
          </View>
          <View style={styles.dots}>
            {STEPS.map((_, idx) => (
              <View
                key={idx}
                style={[
                  styles.dot,
                  idx === stepIdx && { width: 18, backgroundColor: step.accent },
                ]}
              />
            ))}
          </View>
        </View>

        <Text style={styles.title}>{step.title}</Text>
        <Text style={styles.body}>{step.body}</Text>

        <View style={styles.footer}>
          <Pressable onPress={onDismiss} style={styles.skipBtn}>
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              if (isLast) {
                setStepIdx(0);
                onDismiss();
              } else {
                setStepIdx((i) => i + 1);
              }
            }}
            style={[styles.nextBtn, { backgroundColor: step.accent }]}
          >
            <Text style={styles.nextText}>{isLast ? 'Start Building' : 'Next'}</Text>
            <Ionicons
              name={isLast ? 'checkmark' : 'arrow-forward'}
              size={15}
              color={THEME.onPrimary}
            />
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(6, 10, 18, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    zIndex: 60,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: THEME.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: THEME.borderStrong,
    padding: 18,
    gap: 12,
    overflow: 'hidden',
  },
  accentBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dots: {
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: THEME.surfaceElevated,
  },
  title: {
    color: THEME.text,
    fontSize: 18,
    fontWeight: '900',
  },
  body: {
    color: THEME.textMuted,
    fontSize: 13.5,
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  skipBtn: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: THEME.surfaceElevated,
  },
  skipText: {
    color: THEME.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 11,
  },
  nextText: {
    color: THEME.onPrimary,
    fontSize: 13.5,
    fontWeight: '900',
  },
});
